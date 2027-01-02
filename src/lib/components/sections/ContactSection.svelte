<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ArrowUpRight, Check, Copy } from 'lucide-svelte';
	import { CONTACTS } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import ContactBrandIcon from '$lib/components/ContactBrandIcon.svelte';

	let copiedId = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function handleCopy(id: string, value: string) {
		try {
			await navigator.clipboard.writeText(value);
			copiedId = id;
			portfolioState.pushLog('out', `copied ${value}`);
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				if (copiedId === id) copiedId = null;
				copyTimer = undefined;
			}, 1600);
		} catch (_) {
			portfolioState.pushLog('err', 'clipboard unavailable in this context');
		}
	}

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});
</script>

<section
	class="flex-1 w-full flex flex-col justify-between gap-8 pb-14 sm:pb-16 md:pb-20"
	aria-labelledby="contact-heading"
>
	<div class="pt-2 md:pt-5 lg:pt-8 flex flex-col gap-8 max-w-4xl">
		<div class="flex flex-col gap-3">
			<div class="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
				<span class="text-[var(--accent)] text-[8px] leading-none shrink-0" aria-hidden="true">▲</span>
				<span data-matrix class="whitespace-nowrap">05 / CONTACT</span>
				<span data-hairline class="hidden sm:block h-px w-16 bg-[var(--border-strong)] shrink-0"></span>
				<span class="hidden sm:inline whitespace-nowrap">NO LONG FORMS</span>
			</div>

			<h2
				id="contact-heading"
				data-matrix
				class="font-[var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.06] text-[var(--fg)]"
			>
				Have something interesting in mind?
			</h2>

			<p data-rise class="text-[14.5px] sm:text-[15.5px] leading-relaxed text-[var(--fg-muted)] max-w-[54ch]">
				Open to engineering collaborations, systems tooling, and ambitious builds. Reach out directly through any channel below.
			</p>
		</div>

		<!-- Hairline Direct Contact Rows with Brand Logos -->
		<div class="border-t border-[var(--border)]">
			{#each CONTACTS as contact (contact.id)}
				<div
					data-slice
					class="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 py-4 px-2 sm:px-3 border-b border-[var(--border)] hover:bg-[var(--surface)]/70 transition-colors"
				>
					<div class="flex items-center gap-3.5 sm:gap-4 min-w-0">
						<span
							class="h-9 w-9 shrink-0 rounded-xs border border-[var(--border)] bg-[var(--surface)] inline-flex items-center justify-center text-[var(--fg-muted)] group-hover:border-[var(--accent-border)] group-hover:text-[var(--accent)] transition-colors"
						>
							<ContactBrandIcon id={contact.id} class="h-4 w-4" />
						</span>

						<div class="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 min-w-0">
							<span class="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)] sm:w-20 shrink-0">
								{contact.label}
							</span>
							<div class="min-w-0">
								<div class="font-[var(--font-display)] text-[15px] sm:text-lg font-medium text-[var(--fg)] break-all sm:break-normal sm:truncate">
									{contact.handle}
								</div>
								<div class="font-mono text-[10.5px] text-[var(--fg-subtle)] mt-0.5">
									{contact.note}
								</div>
							</div>
						</div>
					</div>

					<div class="flex items-center gap-2 shrink-0 pl-[50px] sm:pl-4">
						{#if contact.copyValue}
							<button
								type="button"
								onclick={() => handleCopy(contact.id, contact.copyValue!)}
								class="inline-flex h-8 items-center gap-1.5 border border-[var(--border)] px-3 font-mono text-[10.5px] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent-border)] rounded-xs transition-colors cursor-pointer"
							>
								{#if copiedId === contact.id}
									<Check class="h-3 w-3 text-[var(--accent)]" />
									<span>copied</span>
								{:else}
									<Copy class="h-3 w-3" />
									<span>copy</span>
								{/if}
							</button>
						{/if}

						<a
							href={contact.href}
							target={contact.href.startsWith('mailto:') ? undefined : '_blank'}
							rel={contact.href.startsWith('mailto:') ? undefined : 'noreferrer'}
							class="inline-flex h-8 items-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)] px-3.5 font-mono text-[10.5px] font-medium hover:opacity-88 rounded-xs transition-opacity"
						>
							<span>open</span>
							<ArrowUpRight class="h-3 w-3" />
						</a>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Footer hint -->
	<div class="shrink-0 pt-4">
		<div data-hairline class="h-px w-full bg-[var(--border)] mb-3.5"></div>
		<div data-rise class="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--fg-subtle)]">
			<span>Tip: type <code class="text-[var(--fg)]">copy email</code>, <code class="text-[var(--fg)]">theme</code>, or <code class="text-[var(--fg)]">replay</code> in the terminal.</span>
			<span>whyfren.github.io · Svelte 5 · Bun · GSAP</span>
		</div>
	</div>
</section>
