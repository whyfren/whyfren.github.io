<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ArrowRight, Check, Copy } from 'lucide-svelte';
	import { PROFILE } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import Button from '$lib/components/ui/button.svelte';
	import Badge from '$lib/components/ui/badge.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function handleCopyEmail() {
		const ok = await portfolioState.copyEmail();
		if (!ok) return;
		copied = true;
		if (copyTimer) clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copied = false;
			copyTimer = undefined;
		}, 1600);
	}

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});
</script>

<section
	class="flex-1 w-full flex flex-col justify-center gap-6 xl:gap-10 pb-8 md:pb-6"
	aria-labelledby="profile-heading"
>
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-start lg:items-center md:pt-2 lg:pt-0">
		<!-- Left: Editorial Identity -->
		<div class="lg:col-span-6 xl:col-span-7 flex flex-col gap-5.5 min-w-0">
			<div class="flex items-center gap-2.5 sm:gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
				<div
					data-rise
					data-seq-step="0.06"
					class="h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-xs border border-[var(--border-strong)] hover:border-[var(--accent-border)] bg-[var(--surface)] transition-colors"
				>
					<img
						src="/images/profile-avatar.jpg"
						alt="Frentis Radytia Pratama"
						width="40"
						height="40"
						decoding="async"
						class="h-full w-full object-cover grayscale contrast-[1.15] hover:grayscale-0 hover:contrast-100 transition-[filter] duration-300"
					/>
				</div>
				<span class="text-[var(--accent)] text-[8px] leading-none shrink-0" aria-hidden="true">▲</span>
				<span data-matrix class="whitespace-nowrap">01 / PROFILE</span>
				<span data-hairline class="hidden sm:block h-px flex-1 max-w-20 bg-[var(--border-strong)]"></span>
				<span data-rise data-seq-step="0.08" class="whitespace-nowrap">{PROFILE.handle}</span>
			</div>

			<h1
				id="profile-heading"
				data-matrix
				class="font-[var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] xl:text-[52px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--fg)]"
			>
				{PROFILE.headline}
			</h1>

			<p
				data-rise
				class="max-w-[54ch] text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[var(--fg-muted)]"
			>
				{PROFILE.bio}
			</p>

			<div data-rise class="flex flex-wrap items-center gap-3 pt-1.5">
				<Button onclick={() => portfolioState.goTo(1, 'click')} size="lg">
					<span>Explore Selected Work</span>
					<ArrowRight class="h-3.5 w-3.5" />
				</Button>
				<Button
					onclick={() => portfolioState.goTo(2, 'click')}
					variant="outline"
					size="lg"
				>
					<span>How It Works</span>
				</Button>
				<Button onclick={handleCopyEmail} variant="ghost" size="lg">
					{#if copied}
						<Check class="h-3.5 w-3.5 text-[var(--accent)]" />
						<span>Copied Email</span>
					{:else}
						<Copy class="h-3.5 w-3.5" />
						<span>Copy Email</span>
					{/if}
				</Button>
			</div>

			<!-- Core Stack Strip (monochrome tags) -->
			<div data-rise class="flex flex-wrap gap-2 pt-2">
				{#each PROFILE.coreStack as item}
					<Badge variant="outline">{item}</Badge>
				{/each}
			</div>
		</div>

		<!-- Right: Syntax-highlighted color exception code block -->
		<div class="lg:col-span-6 xl:col-span-5 min-w-0 flex flex-col gap-3" data-slice>
			<CodeBlock
				filename="whyfren.rs"
				language="rust"
				code={PROFILE.manifestCode}
			/>
			<div class="flex items-center justify-between font-mono text-[10px] text-[var(--fg-subtle)] px-0.5">
				<span class="inline-flex items-center gap-1.5">
					<span class="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true"></span>
					<span>color exception // syntax tokens</span>
				</span>
				<span>monochrome ui chrome</span>
			</div>
		</div>
	</div>

</section>
