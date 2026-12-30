<script lang="ts">
	import { ArrowUpRight } from 'lucide-svelte';
	import { BEYOND_ITEMS, type BeyondCategory } from '$lib/data/portfolio';
	import Badge from '$lib/components/ui/badge.svelte';

	let filter = $state<BeyondCategory>('ALL');
	const categories: BeyondCategory[] = ['ALL', 'COMPETITION', 'LEADERSHIP', 'COMMUNITY'];

	let filtered = $derived(
		filter === 'ALL' ? BEYOND_ITEMS : BEYOND_ITEMS.filter((item) => item.category === filter)
	);
</script>

<section
	class="h-full w-full flex flex-col gap-6 min-h-0"
	aria-labelledby="beyond-heading"
>
	<!-- Header & Filters -->
	<div class="flex flex-wrap items-end justify-between gap-4 shrink-0">
		<div class="flex flex-col gap-2.5">
			<div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
				<span data-matrix class="whitespace-nowrap">04 / BEYOND THE SCREEN</span>
				<span data-hairline class="hidden sm:block h-px w-16 bg-[var(--border-strong)] shrink-0"></span>
				<span class="hidden sm:inline whitespace-nowrap">THINGS I’VE BEEN PART OF</span>
			</div>
			<h2
				id="beyond-heading"
				data-matrix
				class="font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[var(--fg)]"
			>
				Competitions, leadership, and early builds.
			</h2>
		</div>

		<div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter activities">
			{#each categories as cat}
				<button
					type="button"
					role="tab"
					aria-selected={filter === cat}
					onclick={() => (filter = cat)}
					class="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider border rounded-xs cursor-pointer transition-colors {filter === cat
						? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)]'
						: 'bg-transparent text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'}"
				>
					{cat}
				</button>
			{/each}
		</div>
	</div>

	<!-- High-readability Scannable Editorial Ledger -->
	<div class="relative flex-1 min-h-0 flex flex-col">
		<div class="flex-1 min-h-0 overflow-y-auto pane-scroll pr-1.5 pb-8" data-allow-scroll="true">
			<div class="border-t border-[var(--border)]">
				{#each filtered as item (item.id)}
					<article
						data-slice
						class="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-7 py-5 px-3 border-b border-[var(--border)] hover:bg-[var(--surface)]/70 transition-colors"
					>
						<!-- Left: Category + Period -->
						<div class="md:col-span-3 flex md:flex-col items-center md:items-start justify-between gap-2">
							<Badge variant={item.highlight === '1st Place' ? 'default' : 'outline'}>
								{item.highlight}
							</Badge>
							<div class="font-mono text-[10.5px] text-[var(--fg-subtle)]">
								{item.category} · {item.period}
							</div>
						</div>

						<!-- Center: Title + Summary + Credentials -->
						<div class="md:col-span-8 flex flex-col gap-2">
							<div class="flex items-baseline gap-2.5 flex-wrap">
								<h3 class="font-[var(--font-display)] text-[16px] sm:text-[17px] font-semibold tracking-tight text-[var(--fg)]">
									{item.title}
								</h3>
								<span class="font-mono text-[10.5px] text-[var(--fg-subtle)]">{item.org}</span>
							</div>
							<p class="text-[13px] leading-relaxed text-[var(--fg-muted)] max-w-[70ch]">
								{item.summary}
							</p>
							{#if item.credentials && item.credentials.length > 0}
								<div class="flex flex-wrap gap-2 pt-1">
									{#each item.credentials as cred}
										<span class="font-mono text-[10px] text-[var(--fg)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 rounded-xs">
											{cred}
										</span>
									{/each}
								</div>
							{/if}
						</div>

						<!-- Right: Optional link -->
						<div class="md:col-span-1 flex items-start md:justify-end">
							{#if item.href}
								<a
									href={item.href}
									target="_blank"
									rel="noreferrer"
									aria-label={`Open ${item.title}`}
									class="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--border-strong)] transition-colors"
								>
									<ArrowUpRight class="h-3.5 w-3.5" />
								</a>
							{/if}
						</div>
					</article>
				{/each}
			</div>
		</div>
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/75 to-transparent"
		></div>
	</div>
</section>
