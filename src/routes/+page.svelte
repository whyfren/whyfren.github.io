<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { ChevronDown, ChevronUp } from 'lucide-svelte';
	import { SECTIONS } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import { animateStageEnter, animateStageExit, prefersReducedMotion } from '$lib/motion/matrix';
	import BootSequence from '$lib/components/BootSequence.svelte';
	import AsciiHoldOverlay from '$lib/components/AsciiHoldOverlay.svelte';
	import TopographicBackground from '$lib/components/TopographicBackground.svelte';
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
	let renderedIndex = $state(portfolioState.activeIndex);
	let renderKey = $state(0);
	let isExiting = $state(false);
	let holdProgress = $state(0);
	let holdDirection = $state<'next' | 'prev' | null>(null);
	let holdSnapping = $state(false);
	let holdRetracting = $state(false);
	let holdTargetLabel = $state('');

	let hasMountedStage = false;
	let enterCleanup: (() => void) | undefined;
	let exitCleanup: (() => void) | undefined;
	let tabCleanup: (() => void) | undefined;
	let touchBlockedHorizontal = false;

	let lastHoldInputTs = 0;
	let lastStageScrollTs = 0;
	let snapCooldownUntil = 0;
	let decayRaf = 0;
	let decayLastTs = 0;
	let snapTimer: ReturnType<typeof setTimeout> | undefined;
	let lastAnimatedTab = portfolioState.engineeringTab;
	let touchStartX = 0;
	let touchStartY = 0;

	function getSectionLabel(idx: number): string {
		const sec = SECTIONS[idx];
		return sec ? sec.title.toUpperCase() : '';
	}

	function lockScrollCooldown(ms: number) {
		const target = Date.now() + ms;
		if (target > snapCooldownUntil) {
			snapCooldownUntil = target;
		}
	}

	function stopDecayLoop() {
		if (decayRaf) {
			cancelAnimationFrame(decayRaf);
			decayRaf = 0;
		}
		decayLastTs = 0;
	}

	function clearSnapTimer() {
		if (snapTimer) {
			clearTimeout(snapTimer);
			snapTimer = undefined;
		}
	}

	function resetHold() {
		clearSnapTimer();
		stopDecayLoop();
		holdProgress = 0;
		holdDirection = null;
		holdSnapping = false;
		holdRetracting = false;
		holdTargetLabel = '';
	}

	function retractHold() {
		clearSnapTimer();
		if (holdDirection === null && holdProgress <= 0.001) {
			resetHold();
			return;
		}
		holdSnapping = false;
		holdRetracting = true;
		lastHoldInputTs = 0;
		startDecayLoop(true);
	}

	function cancelEnter() {
		enterCleanup?.();
		enterCleanup = undefined;
	}

	function cancelExit() {
		exitCleanup?.();
		exitCleanup = undefined;
		isExiting = false;
	}

	function cancelTabAnim() {
		tabCleanup?.();
		tabCleanup = undefined;
	}

	function cancelTransitions() {
		cancelEnter();
		cancelExit();
		cancelTabAnim();
	}

	function startEnter(el: HTMLElement) {
		cancelEnter();
		if (renderedIndex === 2) {
			lastAnimatedTab = portfolioState.engineeringTab;
		}
		el.scrollTop = 0;
		enterCleanup = animateStageEnter(el);
	}

	async function startExitAndSwap(el: HTMLElement) {
		cancelEnter();
		cancelTabAnim();
		// Prevent wheel accumulation during the exit animation and for a beat after the new page mounts.
		lockScrollCooldown(2200);
		if (!holdSnapping && !holdRetracting && holdProgress > 0) {
			retractHold();
		}

		if (prefersReducedMotion()) {
			try {
				el.style.visibility = 'hidden';
				renderedIndex = portfolioState.activeIndex;
				renderKey += 1;
				el.scrollTop = 0;
				await tick();
				if (stageEl && !portfolioState.isBooting) {
					stageEl.scrollTop = 0;
					lockScrollCooldown(900);
					if (renderedIndex === 2) {
						lastAnimatedTab = portfolioState.engineeringTab;
					}
				}
			} finally {
				el.style.visibility = '';
			}
			return;
		}

		isExiting = true;
		exitCleanup = animateStageExit(el, {
			onComplete: async () => {
				exitCleanup = undefined;
				isExiting = false;
				if (portfolioState.isBooting) return;

				const targetEl = stageEl;
				if (!targetEl) return;

				try {
					// Keep hidden while Svelte mounts incoming DOM so frame 0 never flashes at opacity 1.
					targetEl.style.visibility = 'hidden';
					const nextIdx = portfolioState.activeIndex;
					renderedIndex = nextIdx;
					renderKey += 1;
					await tick();

					if (stageEl && !portfolioState.isBooting && !isExiting) {
						stageEl.scrollTop = 0;
						lockScrollCooldown(1200);
						startEnter(stageEl);
					}
				} finally {
					targetEl.style.visibility = '';
					if (stageEl && stageEl !== targetEl) {
						stageEl.style.visibility = '';
					}
				}
			}
		});
	}

	function startDecayLoop(immediate = false) {
		if (decayRaf) {
			if (immediate) {
				lastHoldInputTs = 0;
			}
			return;
		}
		decayLastTs = performance.now();
		const step = (now: number) => {
			decayRaf = 0;
			if (holdSnapping) return;

			const dtSec = Math.min(0.05, Math.max(0.008, (now - decayLastTs) / 1000));
			decayLastTs = now;

			if (immediate || Date.now() - lastHoldInputTs > 150) {
				const rate = holdRetracting ? 1.15 : 1.35;
				const nextVal = Math.max(0, holdProgress - rate * dtSec);
				holdProgress = nextVal;
				if (nextVal <= 0.001) {
					holdProgress = 0;
					holdDirection = null;
					holdRetracting = false;
					holdTargetLabel = '';
					decayLastTs = 0;
					return;
				}
			}

			decayRaf = requestAnimationFrame(step);
		};
		decayRaf = requestAnimationFrame(step);
	}

	// Coordinate shake-and-collapse exit on outgoing section before mounting and decoding incoming section.
	$effect(() => {
		const targetIdx = portfolioState.activeIndex;
		const booting = portfolioState.isBooting;
		const el = stageEl;

		if (booting) {
			cancelTransitions();
			resetHold();
			hasMountedStage = false;
			renderedIndex = targetIdx;
			return;
		}

		if (!el) return;

		if (targetIdx === renderedIndex) {
			if (!hasMountedStage) {
				hasMountedStage = true;
				el.scrollTop = 0;
				startEnter(el);
			}
			return;
		}

		if (isExiting) return;

		void startExitAndSwap(el);
	});

	// Re-animate active tabpanel inside How It Works synchronously when switching tabs.
	$effect(() => {
		const tab = portfolioState.engineeringTab;
		if (
			renderedIndex !== 2 ||
			portfolioState.activeIndex !== 2 ||
			isExiting ||
			portfolioState.isBooting ||
			!stageEl
		) {
			return;
		}
		if (tab === lastAnimatedTab) return;
		lastAnimatedTab = tab;

		cancelTabAnim();
		if (stageEl.scrollTop > 0) {
			stageEl.scrollTop = 0;
		}
		const contentEl = stageEl.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
		if (!contentEl) return;
		tabCleanup = animateStageEnter(contentEl, { compact: true });
		return () => {
			cancelTabAnim();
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
		if (e.target instanceof Element && e.target.closest('[data-side-terminal]')) return;

		const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
		const normalized = e.deltaMode === 1 ? raw * 32 : e.deltaMode === 2 ? raw * 300 : raw;
		if (Math.abs(normalized) < 4) return;

		if (Date.now() < snapCooldownUntil || holdSnapping || holdRetracting || isExiting) return;

		if (canInnerScroll(e.target, normalized)) {
			if (holdProgress > 0 || holdDirection !== null) {
				resetHold();
			}
			return;
		}

		const dir: 'next' | 'prev' = normalized > 0 ? 'next' : 'prev';
		if (
			(dir === 'next' && portfolioState.activeIndex >= SECTIONS.length - 1) ||
			(dir === 'prev' && portfolioState.activeIndex <= 0)
		) {
			if (holdProgress > 0 || holdDirection !== null) {
				resetHold();
			}
			return;
		}

		// Grace window so scroll inertia reaching the edge of a long page does not immediately trigger hold.
		if (
			holdProgress === 0 &&
			stageEl &&
			stageEl.scrollHeight > stageEl.clientHeight + 2 &&
			Date.now() - lastStageScrollTs < 140
		) {
			return;
		}

		if (holdDirection && holdDirection !== dir) {
			const reduced = Math.max(0, holdProgress - 0.16);
			holdProgress = reduced;
			lastHoldInputTs = Date.now();
			if (reduced === 0) {
				holdDirection = null;
				holdTargetLabel = '';
				stopDecayLoop();
			}
			return;
		}

		const targetIdx = dir === 'next' ? renderedIndex + 1 : renderedIndex - 1;
		const clamped = Math.min(80, Math.abs(normalized));
		const increment = Math.min(0.154, clamped / 555);
		holdDirection = dir;
		holdTargetLabel = getSectionLabel(targetIdx);
		holdRetracting = false;
		lastHoldInputTs = Date.now();
		holdProgress = Math.min(1, holdProgress + increment);

		if (holdProgress >= 1) {
			stopDecayLoop();
			holdSnapping = true;
			holdRetracting = false;
			lockScrollCooldown(2200);
			portfolioState.step(dir === 'next' ? 1 : -1, 'wheel');
			clearSnapTimer();
			snapTimer = setTimeout(() => {
				snapTimer = undefined;
				retractHold();
			}, 200);
		} else {
			startDecayLoop();
		}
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

	function hasHorizontalScrollableAncestor(target: EventTarget | null): boolean {
		let node = target instanceof HTMLElement ? target : null;
		while (node && node !== stageEl && node !== document.body) {
			const style = window.getComputedStyle(node);
			if (
				(style.overflowX === 'auto' || style.overflowX === 'scroll') &&
				node.scrollWidth > node.clientWidth + 2
			) {
				return true;
			}
			node = node.parentElement;
		}
		return false;
	}

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchStartY = e.touches[0].clientY;
		touchBlockedHorizontal = hasHorizontalScrollableAncestor(e.target);
	}

	function handleTouchEnd(e: TouchEvent) {
		if (window.innerWidth >= 768) return;
		if (touchBlockedHorizontal) {
			touchBlockedHorizontal = false;
			return;
		}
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
			stopDecayLoop();
			cancelTransitions();
			if (snapTimer) clearTimeout(snapTimer);
		};
	});
</script>

<div
	data-stage-shell
	class="h-dvh w-screen overflow-hidden flex flex-col md:flex-row bg-[var(--bg)] text-[var(--fg)]"
>
	<!-- Mobile top collapsible terminal bar -->
	<MobileTerminalBar part="top" />

	<!-- Desktop docked left terminal rail -->
	<SideTerminal bind:cliInputRef />

	<!-- Single-Viewport Main Stage (blank while booting) -->
	<main
		class="relative flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden touch-pan-y"
		ontouchstart={handleTouchStart}
		ontouchend={handleTouchEnd}
	>
		<!-- Active Section Viewport + Topographic Canvas + Desktop ASCII Scroll-Hold Overlay -->
		<div class="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[var(--bg)]">
			<TopographicBackground activeIndex={renderedIndex} />

			<div
				bind:this={stageEl}
				data-allow-scroll="true"
				data-exiting={isExiting ? 'true' : undefined}
				onscroll={() => (lastStageScrollTs = Date.now())}
				class="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden pane-scroll px-6 py-6 sm:px-8 md:px-10 md:pt-7 md:pb-5 lg:px-14 lg:pt-8 lg:pb-5 xl:px-16 xl:pt-11 xl:pb-7"
			>
				{#if !portfolioState.isBooting}
					{#key `${renderedIndex}:${renderKey}`}
						<div
							class="min-h-full w-full max-w-[1160px] mx-auto flex flex-col {isExiting
								? 'pointer-events-none'
								: ''}"
						>
							{#if renderedIndex === 0}
								<ProfileSection />
							{:else if renderedIndex === 1}
								<WorkSection />
							{:else if renderedIndex === 2}
								<HowItWorksSection />
							{:else if renderedIndex === 3}
								<BeyondSection />
							{:else}
								<ContactSection />
							{/if}
						</div>
					{/key}
				{/if}
			</div>

			<AsciiHoldOverlay
				progress={holdProgress}
				direction={holdDirection}
				targetLabel={holdTargetLabel}
				snapping={holdSnapping}
				retracting={holdRetracting}
			/>
		</div>

		<!-- Bottom Stage Telemetry Dock (desktop, moved from top) -->
		<footer class="hidden md:flex h-12 shrink-0 items-center justify-between border-t border-[var(--border)] bg-[var(--bg)] px-6 md:px-10 lg:px-14 xl:px-16 font-mono text-[10.5px]">
			<div class="flex items-center gap-3 min-w-0">
				<span class="text-[var(--fg)] font-medium">{portfolioState.activeSection.title}</span>
				<span class="text-[var(--accent)]/80">/</span>
				<span class="text-[var(--fg-subtle)] truncate">{portfolioState.activeSection.path}</span>
			</div>

			<div class="flex items-center gap-4 shrink-0">
				<div class="flex items-center gap-1.5" aria-label="Section progress">
					{#each SECTIONS as s, idx}
						<button
							type="button"
							onclick={() => portfolioState.goTo(idx, 'click')}
							title={s.title}
							aria-label={`Go to ${s.title}`}
							class="h-1 transition-[width,background-color] cursor-pointer {portfolioState.activeIndex === idx
								? 'w-7 bg-[var(--accent)]'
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
					<span class="w-9 text-center tabular-nums text-[var(--fg-muted)]">
						<span class="text-[var(--accent)] font-medium">{portfolioState.activeSection.index}</span>/0{SECTIONS.length}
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
		</footer>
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
