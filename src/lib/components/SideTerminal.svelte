<script lang="ts">
	import {
		ChevronLeft,
		ChevronRight,
		Moon,
		RotateCcw,
		Sun,
		Terminal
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
		if (logContainer) {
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
		}
	}
</script>

<aside
	data-side-terminal
	aria-label="Docked terminal navigation"
	class="hidden md:flex h-dvh shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-[width] duration-250 ease-out overflow-hidden {portfolioState.terminalCollapsed
		? 'w-[58px]'
		: 'w-[264px]'}"
>
	<!-- Header -->
	<div class="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border)] px-3.5">
		{#if !portfolioState.terminalCollapsed}
			<div class="flex items-center gap-2 min-w-0">
				<Terminal class="h-3.5 w-3.5 text-[var(--fg)] shrink-0" />
				<span class="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true"></span>
				<span class="font-mono text-[11px] font-medium tracking-tight text-[var(--fg)] truncate">
					whyfren@sys:~
				</span>
			</div>
			<div class="flex items-center gap-0.5 shrink-0">
				<Tooltip content="Toggle light/dark (t)" side="bottom">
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
				<Tooltip content="Replay boot sequence" side="bottom">
					<button
						type="button"
						onclick={() => portfolioState.startBoot(true)}
						aria-label="Replay boot sequence"
						class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
					>
						<RotateCcw class="h-3 w-3" />
					</button>
				</Tooltip>
				<Tooltip content="Collapse rail" side="bottom">
					<button
						type="button"
						onclick={() => (portfolioState.terminalCollapsed = true)}
						aria-label="Collapse sidebar"
						class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
					>
						<ChevronLeft class="h-3.5 w-3.5" />
					</button>
				</Tooltip>
			</div>
		{:else}
			<Tooltip content="Expand terminal" side="right" triggerClass="flex w-full justify-center">
				<button
					type="button"
					onclick={() => (portfolioState.terminalCollapsed = false)}
					aria-label="Expand sidebar"
					class="mx-auto inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
				>
					<ChevronRight class="h-3.5 w-3.5" />
				</button>
			</Tooltip>
		{/if}
	</div>

	<!-- Section Index Nav -->
	<nav class="shrink-0 border-b border-[var(--border)] py-3" aria-label="Portfolio sections">
		{#if !portfolioState.terminalCollapsed}
			<div class="px-3.5 pb-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
				index [1-5]
			</div>
		{/if}
		<ul class="flex flex-col gap-1 px-2">
			{#each SECTIONS as section, idx}
				<li>
					{#if portfolioState.terminalCollapsed}
						<Tooltip content={section.title} side="right" triggerClass="flex w-full">
							<button
								type="button"
								onclick={() => portfolioState.goTo(idx, 'click')}
								class="flex h-9 w-full items-center justify-center font-mono text-[11px] rounded-xs transition-colors cursor-pointer border {portfolioState.activeIndex === idx
									? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)] font-semibold'
									: 'text-[var(--fg-muted)] border-transparent hover:bg-[var(--surface-2)] hover:text-[var(--fg)]'}"
								aria-current={portfolioState.activeIndex === idx ? 'page' : undefined}
							>
								{section.index}
							</button>
						</Tooltip>
					{:else}
						<button
							type="button"
							onclick={() => portfolioState.goTo(idx, 'click')}
							class="group flex w-full items-center justify-between px-2.5 py-2 font-mono text-[11.5px] rounded-xs transition-colors cursor-pointer border {portfolioState.activeIndex === idx
								? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)] font-medium'
								: 'text-[var(--fg-muted)] border-transparent hover:bg-[var(--surface-2)] hover:text-[var(--fg)]'}"
							aria-current={portfolioState.activeIndex === idx ? 'page' : undefined}
						>
							<span class="flex items-center gap-2.5 min-w-0">
								<span class={portfolioState.activeIndex === idx ? 'text-[var(--accent)] font-semibold' : 'text-[var(--fg-subtle)]'}>
									{section.index}
								</span>
								<span class="truncate">{section.shortLabel}</span>
							</span>
							<span
								class="text-[10px] {portfolioState.activeIndex === idx
									? 'text-[var(--accent)]'
									: 'text-[var(--accent)] opacity-0 group-hover:opacity-100'}"
							>
								↵
							</span>
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>

	{#if portfolioState.terminalCollapsed}
		<div class="mt-auto flex flex-col items-center gap-1.5 py-3 border-t border-[var(--border)]">
			<button
				type="button"
				onclick={() => portfolioState.toggleTheme()}
				aria-label="Toggle monochrome theme"
				class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] cursor-pointer"
			>
				{#if portfolioState.theme === 'dark'}
					<Sun class="h-3.5 w-3.5" />
				{:else}
					<Moon class="h-3.5 w-3.5" />
				{/if}
			</button>
			<button
				type="button"
				onclick={() => portfolioState.startBoot(true)}
				aria-label="Replay boot sequence"
				class="inline-flex h-7 w-7 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-2)] cursor-pointer"
			>
				<RotateCcw class="h-3 w-3" />
			</button>
		</div>
	{:else}
		<!-- Live Terminal Log Tail -->
		<div class="flex items-center justify-between px-3.5 pt-3 pb-1.5 shrink-0">
			<span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
				stdout
			</span>
			<button
				type="button"
				onclick={() => portfolioState.clearLogs()}
				class="font-mono text-[9.5px] text-[var(--fg-subtle)] hover:text-[var(--fg)] cursor-pointer"
			>
				clear
			</button>
		</div>

		<div
			bind:this={logContainer}
			data-allow-scroll="true"
			class="flex-1 min-h-0 overflow-y-auto pane-scroll px-3.5 pb-3 font-mono text-[10.5px] leading-[1.6] flex flex-col gap-1"
		>
			{#each portfolioState.logs as entry (entry.id)}
				<div class="break-words">
					{#if entry.kind === 'cmd'}
						<span class="text-[var(--accent)] mr-1">$</span>
						<span class="text-[var(--fg)]">{entry.text}</span>
					{:else if entry.kind === 'sys'}
						<span class="text-[var(--fg-subtle)]">[{entry.time}] {entry.text}</span>
					{:else if entry.kind === 'err'}
						<span class="text-[var(--accent)]">!</span>
						<span class="text-[var(--fg)] underline decoration-dotted">{entry.text}</span>
					{:else}
						<span class="text-[var(--fg-muted)]">{entry.text}</span>
					{/if}
				</div>
			{/each}
		</div>

		<!-- Interactive CLI Prompt -->
		<div class="shrink-0 border-t border-[var(--border)] focus-within:border-t-[var(--accent-border)] bg-[var(--bg)] p-3 transition-colors">
			<form onsubmit={handleSubmit} class="flex items-center gap-1.5">
				<span class="font-mono text-[11px] text-[var(--accent)] select-none">$</span>
				<input
					bind:this={cliInputRef}
					bind:value={cliValue}
					onkeydown={handleKeydown}
					type="text"
					spellcheck="false"
					autocomplete="off"
					placeholder="type 'help' or 'open comp.rs'"
					aria-label="Terminal command input"
					class="w-full bg-transparent font-mono text-[11px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]/70 focus:outline-none"
				/>
			</form>
			<div class="mt-2 flex items-center justify-between font-mono text-[9.5px] text-[var(--fg-muted)]/80">
				<span>wheel / ↑↓ / 1-5</span>
				<span>press / for cli</span>
			</div>
		</div>
	{/if}
</aside>
