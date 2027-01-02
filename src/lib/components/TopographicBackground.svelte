<script lang="ts">
	import { onDestroy } from 'svelte';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import { isLowEndDevice } from '$lib/motion/matrix';

	let {
		activeIndex = 0
	}: {
		activeIndex?: number;
	} = $props();

	let rootEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();

	interface Peak {
		x: number;
		y: number;
		rx: number;
		ry: number;
		amp: number;
		rot: number;
	}

	function createRng(seedStr: string): () => number {
		let h = 2166136261 >>> 0;
		for (let i = 0; i < seedStr.length; i++) {
			h ^= seedStr.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		return () => {
			h = (h + 0x6d2b79f5) | 0;
			let t = Math.imul(h ^ (h >>> 15), 1 | h);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	// Deterministic summits seeded from "whyfren" (Forkfolio cartographic massif pattern).
	const rng = createRng('whyfren');
	const peaks: Peak[] = [
		{ x: 0.19, y: 0.28, rx: 0.26, ry: 0.22, amp: 0.96, rot: 0.32 },
		{ x: 0.78, y: 0.22, rx: 0.24, ry: 0.25, amp: 0.9, rot: -0.45 },
		{ x: 0.56, y: 0.62, rx: 0.31, ry: 0.23, amp: 0.86, rot: 0.18 },
		{ x: 0.14, y: 0.82, rx: 0.27, ry: 0.22, amp: 0.74, rot: -0.28 },
		{ x: 0.88, y: 0.79, rx: 0.25, ry: 0.26, amp: 0.8, rot: 0.52 }
	].map((p) => ({
		...p,
		x: p.x + (rng() - 0.5) * 0.04,
		y: p.y + (rng() - 0.5) * 0.04,
		rot: p.rot + (rng() - 0.5) * 0.12
	}));

	const LEVELS = Array.from({ length: 14 }, (_, i) => 0.14 + (i / 13) * (0.92 - 0.14));

	let cachedW = 0;
	let cachedH = 0;
	let cachedDpr = 1;
	let fgRgb: [number, number, number] = [250, 250, 250];
	let accentRgb: [number, number, number] = [224, 90, 51];
	let isDark = true;

	let currentShiftX = 0;
	let currentShiftY = 0;
	let startShiftX = 0;
	let startShiftY = 0;
	let targetShiftX = 0;
	let targetShiftY = 0;
	let animStartTs = 0;
	let rafId = 0;
	let resizeObserver: ResizeObserver | undefined;
	let mountedReady = false;

	const ANIM_MS = 550;
	const CROSS_XS = [16.67, 50, 83.33];
	const CROSS_YS = [28, 72];

	function parseCssColorToRgb(
		value: string,
		fallback: [number, number, number]
	): [number, number, number] {
		const trimmed = value.trim();
		if (trimmed.startsWith('#')) {
			const hex = trimmed.slice(1);
			if (hex.length === 3) {
				return [
					parseInt(hex[0] + hex[0], 16),
					parseInt(hex[1] + hex[1], 16),
					parseInt(hex[2] + hex[2], 16)
				];
			}
			if (hex.length >= 6) {
				return [
					parseInt(hex.slice(0, 2), 16),
					parseInt(hex.slice(2, 4), 16),
					parseInt(hex.slice(4, 6), 16)
				];
			}
		}
		const match = trimmed.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
		if (match) {
			return [Number(match[1]), Number(match[2]), Number(match[3])];
		}
		return fallback;
	}

	function refreshThemeColors() {
		if (typeof document === 'undefined') return;
		isDark = document.documentElement.classList.contains('dark');
		const styles = getComputedStyle(document.documentElement);
		fgRgb = parseCssColorToRgb(
			styles.getPropertyValue('--fg'),
			isDark ? [250, 250, 250] : [9, 9, 11]
		);
		accentRgb = parseCssColorToRgb(
			styles.getPropertyValue('--accent'),
			isDark ? [224, 90, 51] : [184, 59, 29]
		);
	}

	function sampleElevation(nx: number, ny: number, sx: number, sy: number): number {
		const wx =
			nx + sx + 0.036 * Math.sin(ny * 6.4 + sx * 3.1) + 0.018 * Math.cos(nx * 10.2 - ny * 4.5);
		const wy =
			ny + sy + 0.034 * Math.cos(nx * 5.8 - sy * 3.0) + 0.017 * Math.sin(ny * 9.6 + nx * 4.2);

		let val = 0;
		for (let i = 0; i < peaks.length; i++) {
			const p = peaks[i];
			const dx = wx - p.x;
			const dy = wy - p.y;
			const c = Math.cos(p.rot);
			const s = Math.sin(p.rot);
			const rx = (dx * c - dy * s) / p.rx;
			const ry = (dx * s + dy * c) / p.ry;
			val += p.amp * Math.exp(-(rx * rx + ry * ry) * 1.65);
		}
		val += 0.055 * Math.sin(wx * 11.2 + wy * 7.1) + 0.035 * Math.cos(wx * 16.5 - wy * 12.8);
		return val;
	}

	function interpEdge(
		v1: number,
		v2: number,
		level: number,
		x1: number,
		y1: number,
		x2: number,
		y2: number
	): [number, number] {
		const denom = v2 - v1;
		const t = Math.abs(denom) < 1e-6 ? 0.5 : Math.max(0, Math.min(1, (level - v1) / denom));
		return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
	}

	function draw() {
		if (!canvasEl || !rootEl) return;
		const width = cachedW || Math.max(1, Math.floor(rootEl.clientWidth));
		const height = cachedH || Math.max(1, Math.floor(rootEl.clientHeight));
		if (width <= 1 || height <= 1) return;

		const dpr = Math.min(1.5, window.devicePixelRatio || 1);
		const targetW = Math.floor(width * dpr);
		const targetH = Math.floor(height * dpr);
		if (canvasEl.width !== targetW || canvasEl.height !== targetH || cachedDpr !== dpr) {
			canvasEl.width = targetW;
			canvasEl.height = targetH;
			cachedDpr = dpr;
		}

		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, width, height);

		const step = width < 768 || isLowEndDevice() ? 20 : 14;
		const cols = Math.ceil(width / step) + 1;
		const rows = Math.ceil(height / step) + 1;
		const field = new Float32Array(cols * rows);

		const invW = 1 / Math.max(1, width);
		const invH = 1 / Math.max(1, height);
		for (let r = 0; r < rows; r++) {
			const ny = r * step * invH;
			const rowOffset = r * cols;
			for (let c = 0; c < cols; c++) {
				field[rowOffset + c] = sampleElevation(c * step * invW, ny, currentShiftX, currentShiftY);
			}
		}

		const regularPath = new Path2D();
		const indexPath = new Path2D();

		for (let li = 0; li < LEVELS.length; li++) {
			const level = LEVELS[li];
			const path = li % 4 === 0 ? indexPath : regularPath;

			for (let r = 0; r < rows - 1; r++) {
				const y0 = r * step;
				const y1 = y0 + step;
				const rowA = r * cols;
				const rowB = rowA + cols;

				for (let c = 0; c < cols - 1; c++) {
					const v0 = field[rowA + c]; // top-left
					const v1 = field[rowA + c + 1]; // top-right
					const v2 = field[rowB + c + 1]; // bottom-right
					const v3 = field[rowB + c]; // bottom-left

					let mask = 0;
					if (v0 >= level) mask |= 8;
					if (v1 >= level) mask |= 4;
					if (v2 >= level) mask |= 2;
					if (v3 >= level) mask |= 1;
					if (mask === 0 || mask === 15) continue;

					const x0 = c * step;
					const x1 = x0 + step;

					const top = () => interpEdge(v0, v1, level, x0, y0, x1, y0);
					const right = () => interpEdge(v1, v2, level, x1, y0, x1, y1);
					const bottom = () => interpEdge(v3, v2, level, x0, y1, x1, y1);
					const left = () => interpEdge(v0, v3, level, x0, y0, x0, y1);

					const seg = (a: [number, number], b: [number, number]) => {
						path.moveTo(a[0], a[1]);
						path.lineTo(b[0], b[1]);
					};

					switch (mask) {
						case 1:
						case 14:
							seg(left(), bottom());
							break;
						case 2:
						case 13:
							seg(bottom(), right());
							break;
						case 3:
						case 12:
							seg(left(), right());
							break;
						case 4:
						case 11:
							seg(top(), right());
							break;
						case 5: {
							const center = (v0 + v1 + v2 + v3) * 0.25;
							if (center >= level) {
								seg(left(), top());
								seg(bottom(), right());
							} else {
								seg(left(), bottom());
								seg(top(), right());
							}
							break;
						}
						case 6:
						case 9:
							seg(top(), bottom());
							break;
						case 7:
						case 8:
							seg(left(), top());
							break;
						case 10: {
							const center = (v0 + v1 + v2 + v3) * 0.25;
							if (center >= level) {
								seg(left(), bottom());
								seg(top(), right());
							} else {
								seg(left(), top());
								seg(bottom(), right());
							}
							break;
						}
					}
				}
			}
		}

		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';

		// Pass 1: regular neutral contour lines
		ctx.lineWidth = 0.85;
		ctx.strokeStyle = `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${isDark ? '0.068' : '0.075'})`;
		ctx.stroke(regularPath);

		// Pass 2: Rust index contour lines (every 4th elevation band)
		ctx.lineWidth = 1.15;
		ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${isDark ? '0.16' : '0.15'})`;
		ctx.stroke(indexPath);
	}

	function stopRaf() {
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = 0;
		}
	}

	function animateShift(nextIdx: number) {
		targetShiftX = (nextIdx - 2) * 0.032;
		targetShiftY = ((nextIdx % 3) - 1) * 0.022;

		const reduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const lowEnd = typeof window !== 'undefined' && isLowEndDevice();

		if (!mountedReady || reduced || lowEnd) {
			stopRaf();
			currentShiftX = targetShiftX;
			currentShiftY = targetShiftY;
			draw();
			return;
		}

		stopRaf();
		startShiftX = currentShiftX;
		startShiftY = currentShiftY;
		animStartTs = performance.now();

		const tick = (now: number) => {
			const raw = Math.min(1, (now - animStartTs) / ANIM_MS);
			const eased = 1 - Math.pow(1 - raw, 3);
			currentShiftX = startShiftX + (targetShiftX - startShiftX) * eased;
			currentShiftY = startShiftY + (targetShiftY - startShiftY) * eased;
			draw();
			if (raw < 1) {
				rafId = requestAnimationFrame(tick);
			} else {
				rafId = 0;
			}
		};
		rafId = requestAnimationFrame(tick);
	}

	$effect(() => {
		const _theme = portfolioState.theme;
		refreshThemeColors();
		if (canvasEl && rootEl) {
			draw();
		}
	});

	$effect(() => {
		const idx = activeIndex;
		if (!rootEl || !canvasEl) return;
		animateShift(idx);
	});

	$effect(() => {
		const el = rootEl;
		if (!el) return;

		refreshThemeColors();
		cachedW = Math.max(1, Math.floor(el.clientWidth));
		cachedH = Math.max(1, Math.floor(el.clientHeight));
		currentShiftX = (activeIndex - 2) * 0.032;
		currentShiftY = ((activeIndex % 3) - 1) * 0.022;
		draw();
		mountedReady = true;

		resizeObserver = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry) {
				cachedW = Math.max(1, Math.floor(entry.contentRect.width));
				cachedH = Math.max(1, Math.floor(entry.contentRect.height));
			}
			draw();
		});
		resizeObserver.observe(el);

		return () => {
			stopRaf();
			resizeObserver?.disconnect();
			resizeObserver = undefined;
		};
	});

	onDestroy(() => {
		stopRaf();
		resizeObserver?.disconnect();
	});
</script>

<div
	bind:this={rootEl}
	data-topo-bg
	aria-hidden="true"
	class="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
>
	<canvas bind:this={canvasEl} class="block h-full w-full"></canvas>

	<!-- Sparse desktop cartographic registration crosshairs -->
	<div class="hidden md:block absolute inset-0">
		{#each CROSS_YS as y}
			{#each CROSS_XS as x}
				<span
					class="absolute h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 opacity-[0.22]"
					style={`left: ${x}%; top: ${y}%;`}
				>
					<span class="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[var(--border-strong)]"></span>
					<span class="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-[var(--border-strong)]"></span>
				</span>
			{/each}
		{/each}
	</div>
</div>
