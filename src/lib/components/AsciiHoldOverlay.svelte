<script lang="ts">
	import { onDestroy } from 'svelte';

	let {
		progress = 0,
		direction = null,
		targetLabel = '',
		snapping = false
	}: {
		progress: number;
		direction: 'next' | 'prev' | null;
		targetLabel: string;
		snapping: boolean;
	} = $props();

	let rootEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let visible = $derived(direction !== null && (progress > 0.005 || snapping));
	let pct = $derived(Math.round(Math.min(1, Math.max(0, snapping ? 1 : progress)) * 100));
	let filledCells = $derived(Math.round((pct / 100) * 10));
	let meter = $derived('█'.repeat(filledCells) + '░'.repeat(10 - filledCells));

	const DENSE_GLYPHS = '█▓▒';
	const MID_GLYPHS = '▒░#@%*+=-';
	const EDGE_GLYPHS = '.:/\\|_-01';

	let tick = 0;
	let animTimer: ReturnType<typeof setInterval> | undefined;
	let resizeObserver: ResizeObserver | undefined;

	function hash2(c: number, r: number, t: number): number {
		const n = Math.sin(c * 127.1 + r * 311.7 + t * 19.19) * 43758.5453123;
		return n - Math.floor(n);
	}

	function parseCssColorToRgb(value: string, fallback: [number, number, number]): [number, number, number] {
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

	function draw() {
		if (!canvasEl || !rootEl || !direction) return;
		const rect = rootEl.getBoundingClientRect();
		const width = Math.max(1, Math.floor(rect.width));
		const height = Math.max(1, Math.floor(rect.height));
		const dpr = Math.min(2, window.devicePixelRatio || 1);

		if (canvasEl.width !== Math.floor(width * dpr) || canvasEl.height !== Math.floor(height * dpr)) {
			canvasEl.width = Math.floor(width * dpr);
			canvasEl.height = Math.floor(height * dpr);
		}

		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, width, height);

		const styles = getComputedStyle(document.documentElement);
		const bgRgb = parseCssColorToRgb(styles.getPropertyValue('--bg'), [9, 9, 11]);
		const fgRgb = parseCssColorToRgb(styles.getPropertyValue('--fg'), [250, 250, 250]);

		const activeProgress = snapping ? 1 : Math.min(1, Math.max(0, progress));
		const baseReachRatio = snapping ? 0.78 : activeProgress * 0.52;
		const baseReachPx = height * baseReachRatio;

		// Soft monochrome backdrop gradient fading from origin edge toward the creeping frontier.
		const gradHeight = Math.min(height, Math.max(24, baseReachPx * 1.2));
		const gradient =
			direction === 'next'
				? ctx.createLinearGradient(0, height, 0, height - gradHeight)
				: ctx.createLinearGradient(0, 0, 0, gradHeight);
		gradient.addColorStop(0, `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, 0.94)`);
		gradient.addColorStop(0.55, `rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, 0.68)`);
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
			const lowWave = 0.5 + 0.5 * Math.sin(c * 0.16 + tick * 0.25);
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

				if (snapping) alpha = Math.min(0.85, alpha * 1.45);
				ctx.fillStyle = `rgba(${fgRgb[0]}, ${fgRgb[1]}, ${fgRgb[2]}, ${Math.max(0.05, Math.min(0.75, alpha)).toFixed(3)})`;
				ctx.fillText(ch, x, y);
			}
		}
	}

	$effect(() => {
		const _p = progress;
		const _d = direction;
		const _s = snapping;
		if (!visible) return;
		draw();
	});

	$effect(() => {
		if (!visible || !rootEl) {
			if (animTimer) {
				clearInterval(animTimer);
				animTimer = undefined;
			}
			resizeObserver?.disconnect();
			resizeObserver = undefined;
			return;
		}

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		resizeObserver = new ResizeObserver(() => draw());
		resizeObserver.observe(rootEl);

		if (!reduced) {
			animTimer = setInterval(() => {
				tick = (tick + 1) % 64;
				draw();
			}, 75);
		}

		return () => {
			if (animTimer) {
				clearInterval(animTimer);
				animTimer = undefined;
			}
			resizeObserver?.disconnect();
			resizeObserver = undefined;
		};
	});

	onDestroy(() => {
		if (animTimer) clearInterval(animTimer);
		resizeObserver?.disconnect();
	});
</script>

{#if visible && direction}
	<div
		bind:this={rootEl}
		data-ascii-hold
		data-direction={direction}
		data-progress={pct}
		aria-hidden="true"
		class="hidden md:block pointer-events-none absolute inset-0 z-30 overflow-hidden select-none"
	>
		<canvas bind:this={canvasEl} class="block h-full w-full"></canvas>

		<div
			class="absolute left-1/2 -translate-x-1/2 {direction === 'next' ? 'bottom-5' : 'top-5'} border px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors duration-100 {snapping
				? 'border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]'
				: 'border-[var(--border-strong)] bg-[var(--bg)]/95 text-[var(--fg)]'}"
		>
			{#if snapping}
				SNAP -&gt; {targetLabel}
			{:else if direction === 'next'}
				↓ HOLD [{meter}] {pct}% -&gt; {targetLabel}
			{:else}
				↑ HOLD [{meter}] {pct}% -&gt; {targetLabel}
			{/if}
		</div>
	</div>
{/if}
