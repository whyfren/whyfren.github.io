<script lang="ts">
	import { onMount } from 'svelte';
	import { ChevronDown, ChevronUp } from 'lucide-svelte';
	import { SECTIONS } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import { animateStageEnter } from '$lib/motion/matrix';
	import BootSequence from '$lib/components/BootSequence.svelte';
	import SideTerminal from '$lib/components/SideTerminal.svelte';
	import MobileTerminalBar from '$lib/components/MobileTerminalBar.svelte';
	import ProjectSheet from '$lib/components/ProjectSheet.svelte';
	import ProfileSection from '$lib/components/sections/ProfileSection.svelte';
	import WorkSection from '$lib/components/sections/WorkSection.svelte';
	import HowItWorksSection from '$lib/components/sections/HowItWorksSection.svelte';
	import BeyondSection from '$lib/components/sections/BeyondSection.svelte';
	import ContactSection from '$lib/components/sections/ContactSection.svelte';

	let stageEl: HTMLElement | undefined = $state();
	let cliInputRef: HTMLInputElement | undefined = $state();
	let lastWheelTs = 0;
	let touchStartX = 0;
	let touchStartY = 0;

	// Run GSAP matrix decode + architectural slice animation whenever active section mounts (and after boot completes)
	$effect(() => {
		const _idx = portfolioState.activeIndex;
		const booting = portfolioState.isBooting;
		const el = stageEl;
		if (booting || !el) return;

		let cleanup: (() => void) | undefined;
		const raf = requestAnimationFrame(() => {
			cleanup = animateStageEnter(el);
		});
		return () => {
			cancelAnimationFrame(raf);
			cleanup?.();
		};
	});

	// Also lightly re-animate inside How It Works when switching tab
	$effect(() => {
		const _tab = portfolioState.engineeringTab;
		if (portfolioState.activeIndex !== 2 || portfolioState.isBooting || !stageEl) return;
		const contentEl = stageEl.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
		if (!contentEl) return;
		let cleanup: (() => void) | undefined;
		const raf = requestAnimationFrame(() => {
			cleanup = animateStageEnter(contentEl);
		});
		return () => {
			cancelAnimationFrame(raf);
			cleanup?.();
		};
	});

	function canInnerScroll(target: EventTarget | null, deltaY: number): boolean {
		let node = target instanceof HTMLElement ? target : null;
		while (node && node !== document.body) {
			const style = window.getComputedStyle(node);
			const scrollableY =
				(style.overflowY === 'auto' || style.overflowY === 'scroll') &&
				node.scrollHeight > node.clientHeight + 2;
			if (scrollableY) {
				const atTop = node.scrollTop <= 0;
				const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
				if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
					return true;
				}
			}
			node = node.parentElement;
		}
		return false;
	}

	function handleWheel(e: WheelEvent) {
		if (window.innerWidth < 768) return;
		if (portfolioState.isBooting || portfolioState.sheetOpen) return;
		if (Math.abs(e.deltaY) < 32 && Math.abs(e.deltaX) < 32) return;

		const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
		if (canInnerScroll(e.target, dominant)) return;

		const now = Date.now();
		if (now - lastWheelTs < 650) return;
		lastWheelTs = now;

		portfolioState.step(dominant > 0 ? 1 : -1, 'wheel');
	}

	function handleKeydown(e: KeyboardEvent) {
		if (portfolioState.isBooting) return;

		const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
		const isInput = tag === 'input' || tag === 'textarea' || (e.target as HTMLElement | null)?.isContentEditable;
		if (isInput) return;

		if (e.key === 'Escape') {
			if (portfolioState.sheetOpen) {
				portfolioState.sheetOpen = false;
			}
			return;
		}

		if (portfolioState.sheetOpen) return;

		if (e.key === '/') {
			e.preventDefault();
			portfolioState.terminalCollapsed = false;
			queueMicrotask(() => cliInputRef?.focus());
			return;
		}

		if (e.key === 't' && !e.metaKey && !e.ctrlKey) {
			portfolioState.toggleTheme();
			return;
		}

		if (['1', '2', '3', '4', '5'].includes(e.key)) {
			portfolioState.goTo(Number(e.key) - 1, 'key');
			return;
		}

		if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'j' || e.key === 'PageDown') {
			e.preventDefault();
			portfolioState.step(1, 'key');
		} else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'k' || e.key === 'PageUp') {
			e.preventDefault();
			portfolioState.step(-1, 'key');
		}
	}

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchStartY = e.touches[0].clientY;
	}

	function handleTouchEnd(e: TouchEvent) {
		if (window.innerWidth >= 768) return;
		if (portfolioState.isBooting || portfolioState.sheetOpen || portfolioState.mobileTermOpen) return;
		const dx = e.changedTouches[0].clientX - touchStartX;
		const dy = e.changedTouches[0].clientY - touchStartY;
		if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
			portfolioState.step(dx < 0 ? 1 : -1, 'wheel');
		}
	}

	onMount(() => {
		portfolioState.initTheme();
		portfolioState.startBoot(false);
		window.addEventListener('wheel', handleWheel, { passive: true });
		window.addEventListener('keydown', handleKeydown);
		return () => {
			window.removeEventListener('wheel', handleWheel);
			window.removeEventListener('keydown', handleKeydown);
		};
	});
</script>

<div class="h-dvh w-screen overflow-hidden flex flex-col md:flex-row bg-[var(--bg)] text-[var(--fg)]">
	<!-- Mobile top bar -->
	<MobileTerminalBar part="top" />

	<!-- Desktop docked left terminal rail -->
	<SideTerminal bind:cliInputRef />

	<!-- Single-Viewport Main Stage -->
	<main
		class="relative flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden"
		ontouchstart={handleTouchStart}
		ontouchend={handleTouchEnd}
	>
		<!-- Compact Top Stage Telemetry Bar (desktop) -->
		<header class="hidden md:flex h-11 shrink-0 items-center justify-between border-b border-[var(--border)] px-6 lg:px-10 font-mono text-[10.5px]">
			<div class="flex items-center gap-3 min-w-0">
				<span class="text-[var(--fg)] font-medium">{portfolioState.activeSection.title}</span>
				<span class="text-[var(--fg-subtle)]">/</span>
				<span class="text-[var(--fg-subtle)] truncate">{portfolioState.activeSection.path}</span>
			</div>

			<div class="flex items-center gap-4 shrink-0">
				<div class="flex items-center gap-1.5" aria-hidden="true">
					{#each SECTIONS as s, idx}
						<button
							type="button"
							onclick={() => portfolioState.goTo(idx, 'click')}
							title={s.title}
							class="h-1 transition-all cursor-pointer {portfolioState.activeIndex === idx
								? 'w-7 bg-[var(--fg)]'
								: 'w-2.5 bg-[var(--border-strong)]/60 hover:bg-[var(--fg-muted)]'}"
						></button>
					{/each}
				</div>

				<div class="flex items-center gap-1 border-l border-[var(--border)] pl-3">
					<button
						type="button"
						onclick={() => portfolioState.step(-1, 'key')}
						disabled={portfolioState.activeIndex === 0}
						aria-label="Previous section"
						class="inline-flex h-6 w-6 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
					>
						<ChevronUp class="h-3.5 w-3.5" />
					</button>
					<span class="w-9 text-center text-[var(--fg-muted)]">
						{portfolioState.activeSection.index}/0{SECTIONS.length}
					</span>
					<button
						type="button"
						onclick={() => portfolioState.step(1, 'key')}
						disabled={portfolioState.activeIndex === SECTIONS.length - 1}
						aria-label="Next section"
						class="inline-flex h-6 w-6 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
					>
						<ChevronDown class="h-3.5 w-3.5" />
					</button>
				</div>
			</div>
		</header>

		<!-- Active Section Viewport -->
		<div
			bind:this={stageEl}
			data-allow-scroll="true"
			class="flex-1 min-h-0 overflow-y-auto md:overflow-hidden pane-scroll px-5 py-6 sm:px-7 md:px-10 md:py-7 lg:px-12 lg:py-8"
		>
			{#key portfolioState.activeIndex}
				<div class="min-h-full md:h-full w-full max-w-[1220px] mx-auto flex flex-col">
					{#if portfolioState.activeIndex === 0}
						<ProfileSection />
					{:else if portfolioState.activeIndex === 1}
						<WorkSection />
					{:else if portfolioState.activeIndex === 2}
						<HowItWorksSection />
					{:else if portfolioState.activeIndex === 3}
						<BeyondSection />
					{:else}
						<ContactSection />
					{/if}
				</div>
			{/key}
		</div>
	</main>

	<!-- Mobile bottom section switcher -->
	<MobileTerminalBar part="bottom" />
</div>

<!-- Case study Sheet overlay -->
<ProjectSheet bind:open={portfolioState.sheetOpen} project={portfolioState.selectedProject} />

<!-- Intro Boot Sequence Overlay -->
{#if portfolioState.isBooting}
	{#key portfolioState.bootSeqId}
		<BootSequence onComplete={() => {}} />
	{/key}
{/if}
