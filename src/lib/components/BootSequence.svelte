<script lang="ts">
	import { onMount } from 'svelte';
	import gsap from 'gsap';
	import { portfolioState } from '$lib/state/portfolio.svelte';

	let {
		onComplete
	}: {
		onComplete: () => void;
	} = $props();

	let overlayEl: HTMLDivElement | undefined = $state();
	let boxEl: HTMLDivElement | undefined = $state();
	let showTerminal = $state(false);
	let showSkip = $state(false);
	let typed = $state('');
	let showLines = $state<string[]>([]);
	let docking = $state(false);
	let aborted = false;
	let tl: gsap.core.Timeline | undefined;
	let timers: ReturnType<typeof setTimeout>[] = [];

	const commandText = 'bun run dev';
	const bootLines = [
		'$ vite dev --port 5173',
		'VITE v6.4 ready in 84 ms',
		'➜ target: whyfren.github.io [svelte 5 · gsap]',
		'➜ mounting 5 modules... done.'
	];

	function clearAll() {
		for (const t of timers) clearTimeout(t);
		timers = [];
		tl?.kill();
	}

	function skip() {
		if (aborted) return;
		aborted = true;
		clearAll();
		portfolioState.finishBoot();
		onComplete();
	}

	function startDockAnimation() {
		if (aborted || !boxEl || !overlayEl) return;
		docking = true;

		const isDesktop = window.innerWidth >= 768;
		const targetEl = document.querySelector<HTMLElement>(
			isDesktop ? '[data-side-terminal]' : '[data-mobile-terminal]'
		);
		const targetRect = targetEl?.getBoundingClientRect() ?? {
			left: 0,
			top: 0,
			width: isDesktop ? 264 : window.innerWidth,
			height: isDesktop ? window.innerHeight : 48
		};

		const currentRect = boxEl.getBoundingClientRect();
		gsap.set(boxEl, {
			position: 'fixed',
			left: currentRect.left,
			top: currentRect.top,
			width: currentRect.width,
			height: currentRect.height,
			margin: 0
		});

		tl = gsap.timeline({
			onComplete: () => {
				if (!aborted) {
					portfolioState.finishBoot();
					onComplete();
				}
			}
		});

		// Keep overlay 100% solid opaque while terminal shrinks & travels to its final home.
		tl.to(
			boxEl,
			{
				left: targetRect.left,
				top: targetRect.top,
				width: targetRect.width,
				height: targetRect.height,
				borderRadius: 0,
				duration: 1.05,
				ease: 'power3.inOut'
			},
			0
		);

		// Fade terminal box text cleanly right as it arrives so live dock takes over seamlessly.
		tl.to(
			boxEl,
			{
				opacity: 0,
				duration: 0.16,
				ease: 'power1.out'
			},
			1.02
		);
	}

	onMount(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				skip();
			}
		};
		window.addEventListener('keydown', handleKey);

		// 140ms: reveal minimal terminal frame centered on blank canvas.
		timers.push(
			setTimeout(() => {
				if (aborted) return;
				showTerminal = true;
				requestAnimationFrame(() => {
					if (boxEl && !aborted) {
						gsap.fromTo(
							boxEl,
							{ opacity: 0, scale: 0.985 },
							{ opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' }
						);
					}
				});
			}, 140)
		);

		// 260ms: show skip button and deliberately type "bun run dev" (~1.06s total typing + Enter).
		const charDelays = [88, 76, 94, 145, 86, 78, 92, 150, 90, 80, 85];
		// Realistic non-uniform gaps after Enter: echo, Vite cold start, stdout flush, module mount.
		const lineOffsets = [45, 275, 325, 520];
		let charIdx = 0;

		timers.push(
			setTimeout(() => {
				if (aborted) return;
				showSkip = true;
				const typeNext = () => {
					if (aborted) return;
					if (charIdx < commandText.length) {
						typed += commandText[charIdx];
						const delay = charDelays[charIdx] ?? 90;
						charIdx += 1;
						timers.push(setTimeout(typeNext, delay));
					} else {
						// Stream boot lines fast with noticeable varied delays, hold 160ms, then dock.
						bootLines.forEach((line, i) => {
							timers.push(
								setTimeout(() => {
									if (aborted) return;
									showLines = [...showLines, line];
									if (i === bootLines.length - 1) {
										timers.push(setTimeout(startDockAnimation, 160));
									}
								}, lineOffsets[i] ?? 200)
							);
						});
					}
				};
				typeNext();
			}, 260)
		);

		return () => {
			window.removeEventListener('keydown', handleKey);
			clearAll();
		};
	});
</script>

<div
	bind:this={overlayEl}
	class="fixed inset-0 z-50 flex items-center justify-center bg-[#09090b] text-[#fafafa]"
	role="dialog"
	aria-label="Terminal boot sequence"
	tabindex="-1"
>
	{#if showTerminal}
		<div
			bind:this={boxEl}
			class="w-[90vw] max-w-[540px] border border-[#27272a] bg-[#0d0d10] shadow-2xl overflow-hidden opacity-0"
		>
			<div class="flex items-center justify-between border-b border-[#27272a] bg-[#111113] px-3.5 py-2">
				<div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#a1a1aa]">
					<span class="inline-block h-1.5 w-1.5 bg-[#fafafa]"></span>
					<span>whyfren@sys // boot</span>
				</div>
				<span class="font-mono text-[10px] text-[#71717a]">zsh · bun</span>
			</div>

			<div class="p-5 sm:p-6 font-mono text-sm min-h-[188px] flex flex-col justify-start gap-2">
				<div class="flex items-center gap-2 text-[#fafafa]">
					<span class="text-[#71717a] select-none">~$</span>
					<span>{typed}</span>
					<span class="inline-block h-[1.1em] w-[0.55em] bg-[#fafafa] cursor-blink align-middle"></span>
				</div>

				{#if showLines.length > 0}
					<div class="mt-2 flex flex-col gap-1 text-[11.5px] leading-relaxed text-[#a1a1aa]">
						{#each showLines as line, idx}
							<div class={idx === showLines.length - 1 ? 'text-[#fafafa]' : ''}>{line}</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}

	{#if showSkip && !docking}
		<button
			type="button"
			onclick={skip}
			class="fixed bottom-6 right-6 border border-[#27272a] bg-[#111113] px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#a1a1aa] hover:text-[#fafafa] hover:border-[#52525b] transition-colors cursor-pointer"
		>
			skip [esc]
		</button>
	{/if}
</div>
