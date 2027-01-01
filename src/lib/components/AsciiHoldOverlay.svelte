<script lang="ts">
	import { onDestroy } from 'svelte';
	import { portfolioState } from '$lib/state/portfolio.svelte';

	let {
		progress = 0,
		direction = null,
		targetLabel = '',
		snapping = false,
		retracting = false
	}: {
		progress: number;
		direction: 'next' | 'prev' | null;
		targetLabel: string;
		snapping: boolean;
		retracting?: boolean;
	} = $props();

	let rootEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let visible = $derived(direction !== null && (progress > 0.005 || snapping));
	let clampedProgress = $derived(Math.min(1, Math.max(0, snapping ? 1 : progress)));
	let pct = $derived(Math.round(clampedProgress * 100));
	let badgeOpacity = $derived(snapping ? 1 : Math.min(1, clampedProgress / 0.14));

	const DENSE_GLYPHS = '█▓▒';
	const MID_GLYPHS = '▒░#@%*+=-';
	const EDGE_GLYPHS = '.:/\\|_-01';

	let tick = 0;
	let rafId = 0;
	let lastTickTs = 0;
	let resizeObserver: ResizeObserver | undefined;
	let bgRgb: [number, number, number] = [9, 9, 11];
	let fgRgb: [number, number, number] = [250, 250, 250];
	let cachedW = 0;
	let cachedH = 0;
	let cachedDpr = 1;

	function hash2(c: number, r: number, t: number): number {
		const n = Math.sin(c * 127.1 + r * 311.7 + t * 19.19) * 43758.5453123;
		return n - Math.floor(n);
	}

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

	function refreshColors() {
		if (typeof document === 'undefined') return;
		const styles = getComputedStyle(document.documentElement);
		bgRgb = parseCssColorToRgb(styles.getPropertyValue('--bg'), [9, 9, 11]);
		fgRgb = parseCssColorToRgb(styles.getPropertyValue('--fg'), [250, 250, 250]);
	}

	function stopLoop() {
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = 0;
		}
		lastTickTs = 0;
	}

	function draw() {
		if (!canvasEl || !rootEl || !direction) return;
		const width = cachedW || Math.max(1, Math.floor(rootEl.clientWidth));
		const height = cachedH || Math.max(1, Math.floor(rootEl.clientHeight));
		if (width <= 1 || height <= 1) return;

		const dpr = Math.min(2, window.devicePixelRatio || 1);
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

		const activeProgress = snapping ? 1 : Math.min(1, Math.max(0, progress));
		// Continuous reach curve so peak snapping transitions smoothly into retract without jumping.
		const baseReachRatio = activeProgress * 0.56;
		const baseReachPx = height * baseReachRatio;
		if (baseReachPx < 1) return;

		// Soft monochrome backdrop gradient fading from origin edge toward the creeping frontier.
		const gradHeight = Math.min(height, Math.max(24, baseReachPx * 1.18));
		const fadeAlpha = Math.min(1, activeProgress / 0.22);
		const gradient =
			direction === 'next'
				? ctx.createLinearGradient(0, height, 0, height - gradHeight)
				: ctx.createLinearGradient(0, 0, 0, gradHeight);
		gradient.addColorStop(0, `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${(0.92 * fadeAlpha).toFixed(3)})`);
		gradient.addColorStop(0.55, `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${(0.64 * fadeAlpha).toFixed(3)})`);
		gradient.addColorStop(1, `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, 0)`);
		ctx.fillStyle = gradient;
		if (direction === 'next') {
			ctx.fillRect(0, height - gradHeight, width, gradHeight);
		} else {
			ctx.fillRect(0, 0, width, gradHeight);
		}

		const cellW = 9;
		const cellH = 14;
		const cols = Math.ceil(width / cellW);
		const rows = Math.ceil(height / cellH);

		ctx.font = '11px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
		ctx.textBaseline = 'top';

		for (let c = 0; c < cols; c++) {
			const lowWave = 0.5 + 0.5 * Math.sin(c * 0.16 + tick * 0.22);
			const colNoise = hash2(c, 3, 1);
			const wave = lowWave * 0.55 + colNoise * 0.45;
			const colReach = baseReachPx * (0.72 + 0.28 * wave);
			if (colReach < 2) continue;

			const maxRows = Math.min(rows, Math.ceil(colReach / cellH));
			for (let depth = 0; depth < maxRows; depth++) {
				const dist = (depth + 0.5) * cellH;
				const rel = dist / colReach;
				if (rel > 1.02) continue;

				const rowIdx = direction === 'next' ? rows - 1 - depth : depth;
				const y = direction === 'next' ? height - (depth + 1) * cellH : depth * cellH;
				const x = c * cellW;

				const h = hash2(c, rowIdx, tick);
				let ch = '';
				let alpha = 0;

				if (rel < 0.34) {
					ch = DENSE_GLYPHS[Math.floor(h * DENSE_GLYPHS.length)];
					alpha = (0.34 - rel * 0.3) * (0.55 + activeProgress * 0.45);
				} else if (rel < 0.72) {
					ch = MID_GLYPHS[Math.floor(h * MID_GLYPHS.length)];
					alpha = (0.48 - rel * 0.28) * (0.45 + activeProgress * 0.55);
				} else {
					if (h < 0.28) continue;
					ch = EDGE_GLYPHS[Math.floor(h * EDGE_GLYPHS.length)];
					alpha = (1.04 - rel) * 0.9 * (0.4 + activeProgress * 0.6);
				}

				alpha *= fadeAlpha;
				if (alpha < 0.03) continue;
				ctx.fillStyle = `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${Math.min(0.72, alpha).toFixed(3)})`;
				ctx.fillText(ch, x, y);
			}
		}
	}

	function startLoop() {
		if (rafId) return;
		lastTickTs = performance.now();
		const step = (now: number) => {
			rafId = 0;
			if (!visible || !canvasEl || !rootEl) return;
			if (now - lastTickTs >= 72) {
				tick = (tick + 1) % 64;
				lastTickTs = now;
				draw();
			}
			rafId = requestAnimationFrame(step);
		};
		rafId = requestAnimationFrame(step);
	}

	$effect(() => {
		const _theme = portfolioState.theme;
		refreshColors();
		if (visible && canvasEl && rootEl) {
			draw();
		}
	});

	$effect(() => {
		const _p = progress;
		const _d = direction;
		const _s = snapping;
		const _c = canvasEl;
		const _r = rootEl;
		if (!visible || !_c || !_r) return;
		cachedW = Math.max(1, Math.floor(_r.clientWidth));
		cachedH = Math.max(1, Math.floor(_r.clientHeight));
		draw();
	});

	$effect(() => {
		const el = rootEl;
		if (!visible || !el) {
			stopLoop();
			resizeObserver?.disconnect();
			resizeObserver = undefined;
			return;
		}

		refreshColors();
		cachedW = Math.max(1, Math.floor(el.clientWidth));
		cachedH = Math.max(1, Math.floor(el.clientHeight));
		draw();

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		resizeObserver = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry) {
				cachedW = Math.max(1, Math.floor(entry.contentRect.width));
				cachedH = Math.max(1, Math.floor(entry.contentRect.height));
			}
			draw();
		});
		resizeObserver.observe(el);

		if (!reduced) {
			startLoop();
		}

		return () => {
			stopLoop();
			resizeObserver?.disconnect();
			resizeObserver = undefined;
		};
	});

	onDestroy(() => {
		stopLoop();
		resizeObserver?.disconnect();
	});
</script>

{#if visible && direction}
	<div
		bind:this={rootEl}
		data-ascii-hold
		data-direction={direction}
		data-progress={pct}
		data-state={snapping ? 'snapping' : retracting ? 'retracting' : 'holding'}
		aria-hidden="true"
		class="hidden md:block pointer-events-none absolute inset-0 z-30 overflow-hidden select-none"
	>
		<canvas bind:this={canvasEl} class="block h-full w-full"></canvas>

		<div
			style={`opacity: ${badgeOpacity.toFixed(3)};`}
			class="absolute left-1/2 -translate-x-1/2 {direction === 'next' ? 'bottom-5' : 'top-5'} inline-flex items-center gap-2.5 border px-3.5 py-1.5 font-mono text-[10.5px] leading-none uppercase whitespace-nowrap transition-colors duration-150 {snapping || retracting
				? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]'
				: 'border-[var(--border-strong)] bg-[var(--bg)]/95 text-[var(--fg)]'}"
		>
			<span class="tracking-[0.14em]">{direction === 'next' ? '↓' : '↑'} {snapping || retracting ? 'RELEASE' : 'HOLD'}</span>
			<span
				class="relative inline-block h-[6px] w-[84px] overflow-hidden border transition-colors duration-150 {snapping || retracting
					? 'border-[var(--bg)]/45 bg-[var(--bg)]/20'
					: 'border-[var(--border-strong)]/60 bg-[var(--surface-2)]'}"
			>
				<span
					class="block h-full w-full origin-left transition-colors duration-150 {snapping || retracting
						? 'bg-[var(--bg)]'
						: 'bg-[var(--fg)]'}"
					style={`transform: scaleX(${clampedProgress.toFixed(4)});`}
				></span>
			</span>
			<span class="w-[3ch] text-right tabular-nums tracking-[0.06em]">{pct}%</span>
			<span class={snapping || retracting ? 'text-[var(--bg)]/70' : 'text-[var(--fg-subtle)]'}>-&gt;</span>
			<span class="tracking-[0.12em]">{targetLabel}</span>
		</div>
	</div>
{/if}
