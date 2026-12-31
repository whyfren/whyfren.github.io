<script lang="ts">
	import { ArrowUpRight, Code2, Globe, Package } from 'lucide-svelte';
	import type { ProjectItem } from '$lib/data/portfolio';
	import Sheet from '$lib/components/ui/sheet.svelte';
	import Badge from '$lib/components/ui/badge.svelte';
	import Button from '$lib/components/ui/button.svelte';
	import Separator from '$lib/components/ui/separator.svelte';
	import DiformatPreview from '$lib/components/previews/DiformatPreview.svelte';
	import OskadusiElectionPreview from '$lib/components/previews/OskadusiElectionPreview.svelte';

	let {
		open = $bindable(false),
		project
	}: {
		open?: boolean;
		project: ProjectItem;
	} = $props();

	let activeShot = $state(0);

	$effect(() => {
		const _id = project.id;
		activeShot = 0;
	});
</script>

<Sheet
	bind:open
	title={`${project.index} / ${project.title}`}
	description={`${project.role} · ${project.status}`}
>
	<div class="p-5 sm:p-6 flex flex-col gap-6">
		<!-- Full-color showcase header -->
		<div class="flex flex-col gap-2.5">
			<div class="border border-[var(--border)] rounded-xs overflow-hidden bg-[var(--surface)] aspect-[16/10] flex items-center justify-center">
				{#if project.previewKind === 'diformat'}
					<DiformatPreview alwaysColor={true} />
				{:else if project.previewKind === 'oskadusi'}
					<OskadusiElectionPreview alwaysColor={true} />
				{:else if project.screenshots && project.screenshots.length > 0}
					<img
						src={(project.screenshots[activeShot] ?? project.screenshots[0]).src}
						alt={(project.screenshots[activeShot] ?? project.screenshots[0]).alt}
						loading="lazy"
						decoding="async"
						class="w-full h-full object-contain bg-[#0b0b0e]"
					/>
				{/if}
			</div>

			{#if project.screenshots && project.screenshots.length > 1}
				<div class="flex items-center justify-between gap-2 flex-wrap">
					<span class="font-mono text-[10.5px] text-[var(--fg-muted)]">
						{project.screenshots[activeShot]?.caption ?? ''}
					</span>
					<div class="flex items-center gap-1">
						{#each project.screenshots as s, idx}
							<button
								type="button"
								onclick={() => (activeShot = idx)}
								class="px-2 py-0.5 font-mono text-[10px] border rounded-xs cursor-pointer transition-colors {activeShot === idx
									? 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)]'
									: 'bg-transparent text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--border-strong)]'}"
							>
								0{idx + 1}
							</button>
						{/each}
					</div>
				</div>
			{/if}
		</div>

		<!-- Headline & Metrics -->
		<div class="flex flex-col gap-3">
			<h2 class="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fg)] leading-tight">
				{project.title}
			</h2>
			<p class="text-sm leading-relaxed text-[var(--fg-muted)]">{project.tagline}</p>

			<div class="grid grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)] rounded-xs overflow-hidden mt-1">
				{#each project.metrics as m}
					<div class="bg-[var(--surface)] px-3 py-2.5">
						<div class="font-mono text-[9.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
							{m.label}
						</div>
						<div class="font-mono text-xs font-medium text-[var(--fg)] mt-1">{m.value}</div>
					</div>
				{/each}
			</div>
		</div>

		<Separator />

		<!-- Problem -->
		<div class="flex flex-col gap-2">
			<div class="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
				01 // Problem
			</div>
			<p class="text-[13.5px] leading-relaxed text-[var(--fg-muted)]">{project.problem}</p>
		</div>

		<!-- System Architecture -->
		<div class="flex flex-col gap-2.5">
			<div class="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
				02 // System Architecture &amp; Decisions
			</div>
			<ul class="flex flex-col gap-2">
				{#each project.systemDesign as item, i}
					<li class="flex gap-3 text-[13px] leading-relaxed text-[var(--fg)]">
						<span class="font-mono text-[10.5px] text-[var(--fg-subtle)] shrink-0 mt-0.5">
							0{i + 1}
						</span>
						<span class="text-[var(--fg-muted)]">{item}</span>
					</li>
				{/each}
			</ul>
		</div>

		<Separator />

		<!-- Stack & External Links -->
		<div class="flex flex-col gap-4">
			<div class="flex flex-wrap gap-1.5">
				{#each project.stack as tech}
					<Badge variant="subtle">{tech}</Badge>
				{/each}
			</div>

			<div class="flex flex-wrap gap-2">
				{#each project.links as link}
					<Button
						href={link.href}
						target="_blank"
						rel="noreferrer"
						variant={link.kind === 'live' ? 'default' : 'outline'}
						size="sm"
					>
						{#if link.kind === 'live'}
							<Globe class="h-3 w-3" />
						{:else if link.kind === 'crate'}
							<Package class="h-3 w-3" />
						{:else}
							<Code2 class="h-3 w-3" />
						{/if}
						<span>{link.label}</span>
						<ArrowUpRight class="h-3 w-3 opacity-70" />
					</Button>
				{/each}
			</div>
		</div>
	</div>
</Sheet>
