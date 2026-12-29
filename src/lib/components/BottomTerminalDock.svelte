<script lang="ts">
	import {
		ChevronDown,
		ChevronUp,
		Moon,
		RotateCcw,
		ScrollText,
		Sun,
		Terminal,
		X
	} from 'lucide-svelte';
	import { SECTIONS } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import Tooltip from '$lib/components/ui/tooltip.svelte';

	let {
		cliInputRef = $bindable<HTMLInputElement | undefined>(undefined)
	}: {
		cliInputRef?: HTMLInputElement | undefined;
	} = $props();

	let cliValue = $state('');
	let history = $state<string[]>([]);
	let historyIdx = $state(-1);
	let logContainer: HTMLDivElement | undefined = $state();

	$effect(() => {
		const _len = portfolioState.logs.length;
		const open = portfolioState.dockLogsOpen;
		if (open && logContainer) {
			queueMicrotask(() => {
				if (logContainer) logContainer.scrollTop = logContainer.scrollHeight;
			});
		}
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		const trimmed = cliValue.trim();
		if (!trimmed) return;
		history = [trimmed, ...history].slice(0, 20);
		historyIdx = -1;
		portfolioState.runCommand(trimmed);
		cliValue = '';
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (history.length > 0) {
				historyIdx = Math.min(history.length - 1, historyIdx + 1);
				cliValue = history[historyIdx];
			}
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (historyIdx > 0) {
				historyIdx -= 1;
				cliValue = history[historyIdx];
			} else {
				historyIdx = -1;
				cliValue = '';
			}
		} else if (e.key === 'Escape') {
			cliInputRef?.blur();
			portfolioState.dockLogsOpen = false;
		}
	}

	function dockLabel(shortLabel: string): string {
		return shortLabel === 'how-it-works' ? 'how' : shortLabel;
	}
</script>

<div
	aria-label="Docked bottom terminal navigation"
	class="hidden md:flex flex-col shrink-0 z-30 relative"
>
	<!-- Expandable stdout drawer above bottom bar -->
	{#if portfolioState.dockLogsOpen}
		<div
			class="border-t border-[var(--border)] bg-[var(--bg)]/96 backdrop-blur-xs px-5 lg:px-8 py-2.5 flex flex-col gap-2"
		>
			<div class="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-1.5">
				<div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
					<ScrollText class="h-3 w-3" />
					<span>stdout · {portfolioState.activeSection.path}</span>
				</div>
				<div class="flex items-center gap-3 font-mono text-[10px]">
					<button
						type="button"
						onclick={() => portfolioState.clearLogs()}
						class="text-[var(--fg-subtle)] hover:text-[var(--fg)] cursor-pointer"
					>
						clear
					</button>
					<button
						type="button"
						onclick={() => (portfolioState.dockLogsOpen = false)}
						aria-label="Close terminal logs"
						class="inline-flex h-5 w-5 items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
					>
						<X class="h-3 w-3" />
					</button>
				</div>
			</div>
			<div
				bind:this={logContainer}
				data-allow-scroll="true"
				class="max-h-[172px] overflow-y-auto pane-scroll font-mono text-[11px] leading-[1.6] flex flex-col gap-0.5"
			>
				{#each portfolioState.logs as entry (entry.id)}
					<div class="break-words">
						{#if entry.kind === 'cmd'}
							<span class="text-[var(--fg-subtle)] mr-1.5">$</span><span class="text-[var(--fg)]">{entry.text}</span>
						{:else if entry.kind === 'sys'}
							<span class="text-[var(--fg-subtle)]">[{entry.time}] {entry.text}</span>
						{:else if entry.kind === 'err'}
							<span class="text-[var(--fg)] underline decoration-dotted">! {entry.text}</span>
						{:else}
							<span class="text-[var(--fg-muted)]">{entry.text}</span>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- Main Horizontal Bottom Dock Bar -->
	<footer
		data-bottom-terminal
		class="h-[54px] border-t border-[var(--border)] bg-[var(--surface)] px-4 lg:px-8 flex items-center justify-between gap-3 lg:gap-6"
	>
		<!-- Left: Interactive CLI Prompt -->
		<form
			onsubmit={handleSubmit}
			class="flex items-center gap-2 min-w-0 flex-1 max-w-[300px] lg:max-w-[340px]"
		>
			<Terminal class="h-3.5 w-3.5 text-[var(--fg)] shrink-0" />
			<span class="hidden lg:inline font-mono text-[10.5px] text-[var(--fg-subtle)] shrink-0">
				whyfren@sys:~$
			</span>
			<span class="lg:hidden font-mono text-[10.5px] text-[var(--fg-subtle)] shrink-0">$</span>
			<input
				bind:this={cliInputRef}
				bind:value={cliValue}
				onkeydown={handleKeydown}
				type="text"
				spellcheck="false"
				autocomplete="off"
				placeholder="help · open comp.rs"
				aria-label="Terminal command input"
				class="w-full min-w-0 bg-transparent font-mono text-[11px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]/75 focus:outline-none"
			/>
		</form>

		<!-- Center: Horizontal Section Navigation -->
		<nav aria-label="Portfolio sections" class="flex items-center gap-1 shrink-0">
			{#each SECTIONS as section, idx}
				<button
					type="button"
					onclick={() => portfolioState.goTo(idx, 'click')}
					aria-current={portfolioState.activeIndex === idx ? 'page' : undefined}
					class="inline-flex items-center gap-1.5 h-8 px-2 lg:px-3 font-mono text-[10.5px] lg:text-[11px] rounded-xs border transition-colors cursor-pointer whitespace-nowrap {portfolioState.activeIndex === idx
						? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)] font-medium'
						: 'bg-transparent text-[var(--fg-muted)] border-transparent hover:bg-[var(--surface-2)] hover:text-[var(--fg)]'}"
				>
					<span class={portfolioState.activeIndex === idx ? 'opacity-75' : 'text-[var(--fg-subtle)]'}>
						{section.index}
					</span>
					<span class="hidden lg:inline">{dockLabel(section.shortLabel)}</span>
				</button>
			{/each}
		</nav>

		<!-- Right: Logs toggle, Step counter, Theme & Replay -->
		<div class="flex items-center gap-1.5 shrink-0">
			<Tooltip content="Toggle terminal stdout" side="top">
				<button
					type="button"
					onclick={() => (portfolioState.dockLogsOpen = !portfolioState.dockLogsOpen)}
					aria-expanded={portfolioState.dockLogsOpen}
					aria-label="Toggle terminal logs"
					class="inline-flex h-7 items-center gap-1.5 px-2 rounded-xs border font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer {portfolioState.dockLogsOpen
						? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)]'
						: 'text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]'}"
				>
					<ScrollText class="h-3 w-3" />
					<span class="hidden xl:inline">logs</span>
				</button>
			</Tooltip>

			<div class="hidden sm:flex items-center gap-0.5 border-l border-[var(--border)] pl-1.5">
				<button
					type="button"
					onclick={() => portfolioState.step(-1, 'key')}
					disabled={portfolioState.activeIndex === 0}
					aria-label="Previous section"
					class="inline-flex h-7 w-6 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
				>
					<ChevronUp class="h-3.5 w-3.5" />
				</button>
				<span class="font-mono text-[10.5px] w-9 text-center text-[var(--fg-muted)] select-none">
					{portfolioState.activeSection.index}/0{SECTIONS.length}
				</span>
				<button
					type="button"
					onclick={() => portfolioState.step(1, 'key')}
					disabled={portfolioState.activeIndex === SECTIONS.length - 1}
					aria-label="Next section"
					class="inline-flex h-7 w-6 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
				>
					<ChevronDown class="h-3.5 w-3.5" />
				</button>
			</div>

			<div class="flex items-center gap-0.5 border-l border-[var(--border)] pl-1.5">
				<Tooltip content="Toggle light/dark (t)" side="top">
					<button
						type="button"
						onclick={() => portfolioState.toggleTheme()}
						aria-label="Toggle monochrome theme"
						class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
					>
						{#if portfolioState.theme === 'dark'}
							<Sun class="h-3.5 w-3.5" />
						{:else}
							<Moon class="h-3.5 w-3.5" />
						{/if}
					</button>
				</Tooltip>
				<Tooltip content="Replay boot sequence" side="top">
					<button
						type="button"
						onclick={() => portfolioState.startBoot(true)}
						aria-label="Replay boot sequence"
						class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
					>
						<RotateCcw class="h-3 w-3" />
					</button>
				</Tooltip>
			</div>
		</div>
	</footer>
</div>
