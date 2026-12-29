<script lang="ts">
	import { ChevronDown, ChevronUp, Moon, RotateCcw, Sun, Terminal } from 'lucide-svelte';
	import { SECTIONS } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';

	let { part = 'top' }: { part?: 'top' | 'bottom' } = $props();
	let cliValue = $state('');

	function handleSubmit(e: Event) {
		e.preventDefault();
		if (!cliValue.trim()) return;
		portfolioState.runCommand(cliValue);
		cliValue = '';
		portfolioState.mobileTermOpen = false;
	}
</script>

{#if part === 'top'}
	<!-- Mobile Top Terminal Bar -->
	<header
		data-mobile-terminal
		class="md:hidden shrink-0 border-b border-[var(--border)] bg-[var(--surface)] z-30 relative"
	>
		<div class="flex h-12 items-center justify-between px-3 gap-2">
			<button
				type="button"
				onclick={() => (portfolioState.mobileTermOpen = !portfolioState.mobileTermOpen)}
				class="flex items-center gap-2 font-mono text-[11px] text-[var(--fg)] min-w-0 cursor-pointer"
				aria-expanded={portfolioState.mobileTermOpen}
			>
				<Terminal class="h-3.5 w-3.5 shrink-0" />
				<span class="truncate">{portfolioState.activeSection.path}</span>
				{#if portfolioState.mobileTermOpen}
					<ChevronUp class="h-3.5 w-3.5 text-[var(--fg-muted)] shrink-0" />
				{:else}
					<ChevronDown class="h-3.5 w-3.5 text-[var(--fg-muted)] shrink-0" />
				{/if}
			</button>

			<div class="flex items-center gap-1 shrink-0">
				<button
					type="button"
					onclick={() => portfolioState.toggleTheme()}
					aria-label="Toggle monochrome theme"
					class="inline-flex h-8 w-8 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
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
					class="inline-flex h-8 w-8 items-center justify-center rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
				>
					<RotateCcw class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>

		{#if portfolioState.mobileTermOpen}
			<div class="border-t border-[var(--border)] bg-[var(--bg)] p-3 flex flex-col gap-2.5">
				<div class="max-h-28 overflow-y-auto pane-scroll font-mono text-[10.5px] leading-relaxed flex flex-col gap-0.5" data-allow-scroll="true">
					{#each portfolioState.logs.slice(-6) as entry (entry.id)}
						<div class="truncate">
							{#if entry.kind === 'cmd'}
								<span class="text-[var(--fg-subtle)]">$ </span><span class="text-[var(--fg)]">{entry.text}</span>
							{:else}
								<span class="text-[var(--fg-muted)]">{entry.text}</span>
							{/if}
						</div>
					{/each}
				</div>
				<form onsubmit={handleSubmit} class="flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 rounded-xs">
					<span class="font-mono text-[11px] text-[var(--fg-subtle)]">$</span>
					<input
						bind:value={cliValue}
						type="text"
						placeholder="help · cd 03 · open comp.rs"
						aria-label="Mobile terminal command input"
						class="w-full bg-transparent font-mono text-[11px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
					/>
				</form>
			</div>
		{/if}
	</header>
{:else}
	<!-- Mobile Bottom Section Switcher -->
	<nav
		aria-label="Mobile section navigation"
		class="md:hidden shrink-0 border-t border-[var(--border)] bg-[var(--surface)] grid grid-cols-5 z-30"
	>
		{#each SECTIONS as section, idx}
			<button
				type="button"
				onclick={() => portfolioState.goTo(idx, 'click')}
				class="flex flex-col items-center justify-center py-2.5 px-1 font-mono transition-colors cursor-pointer {portfolioState.activeIndex === idx
					? 'bg-[var(--fg)] text-[var(--bg)] font-semibold'
					: 'text-[var(--fg-muted)]'}"
				aria-current={portfolioState.activeIndex === idx ? 'page' : undefined}
			>
				<span class="text-[11px] leading-none">{section.index}</span>
				<span class="text-[9px] uppercase tracking-wider mt-1 truncate max-w-full">
					{section.shortLabel === 'how-it-works' ? 'how' : section.shortLabel}
				</span>
			</button>
		{/each}
	</nav>
{/if}
