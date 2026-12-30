<script lang="ts">
	import { ArrowRight, Check, Copy } from 'lucide-svelte';
	import { PROFILE } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import Button from '$lib/components/ui/button.svelte';
	import Badge from '$lib/components/ui/badge.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';

	let copied = $state(false);

	async function handleCopyEmail() {
		await portfolioState.copyEmail();
		copied = true;
		setTimeout(() => (copied = false), 1600);
	}
</script>

<section
	class="h-full w-full flex flex-col justify-between gap-6 xl:gap-10"
	aria-labelledby="profile-heading"
>
	<div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-start lg:items-center md:pt-2 lg:pt-0">
		<!-- Left: Editorial Identity -->
		<div class="lg:col-span-6 xl:col-span-7 flex flex-col gap-5.5 min-w-0">
			<div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
				<span data-matrix class="whitespace-nowrap">01 / PROFILE</span>
				<span data-hairline class="hidden sm:block h-px flex-1 max-w-20 bg-[var(--border-strong)]"></span>
				<span class="whitespace-nowrap">{PROFILE.handle}</span>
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
						<Check class="h-3.5 w-3.5" />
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
				<span>color exception // syntax tokens</span>
				<span>monochrome ui chrome</span>
			</div>
		</div>
	</div>

	<!-- Bottom Telemetry Hairline Footer -->
	<div class="shrink-0 pt-4">
		<div data-hairline class="h-px w-full bg-[var(--border)] mb-3.5"></div>
		<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 font-mono text-[10.5px] text-[var(--fg-subtle)]">
			<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
				<span class="text-[var(--fg)]">{PROFILE.name}</span>
				<span>{PROFILE.school}</span>
				<span>{PROFILE.location} · {PROFILE.timezone}</span>
			</div>
			<span>{PROFILE.status}</span>
		</div>
	</div>
</section>
