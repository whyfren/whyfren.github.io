<script lang="ts">
	import { ArrowUpRight } from 'lucide-svelte';
	import { PROJECTS, type ProjectItem } from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import Badge from '$lib/components/ui/badge.svelte';
	import Button from '$lib/components/ui/button.svelte';
	import DiformatPreview from '$lib/components/previews/DiformatPreview.svelte';
	import OskadusiElectionPreview from '$lib/components/previews/OskadusiElectionPreview.svelte';
	import GithubRepoGazetteer from '$lib/components/GithubRepoGazetteer.svelte';

	let revealColor = $state(false);
	let active = $derived(portfolioState.selectedProject);

	function select(project: ProjectItem) {
		portfolioState.selectProject(project.id);
	}
</script>

<section
	class="flex-1 w-full flex flex-col gap-6 lg:gap-7 pb-14 sm:pb-16 md:pb-20"
	aria-labelledby="work-heading"
>
	<!-- Header -->
	<div class="flex flex-wrap items-end justify-between gap-4 shrink-0">
		<div class="flex flex-col gap-2.5">
			<div class="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
				<span class="text-[var(--accent)] text-[8px] leading-none shrink-0" aria-hidden="true">▲</span>
				<span data-matrix class="whitespace-nowrap">02 / SELECTED WORK</span>
				<span data-hairline class="hidden sm:block h-px w-16 bg-[var(--border-strong)] shrink-0"></span>
				<span class="hidden sm:inline whitespace-nowrap">4 HIGH-SIGNAL SYSTEMS</span>
			</div>
			<h2
				id="work-heading"
				data-matrix
				class="font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[var(--fg)]"
			>
				Built for real load, real users.
			</h2>
		</div>

		<button
			type="button"
			data-rise
			onclick={() => (revealColor = !revealColor)}
			class="font-mono text-[10.5px] uppercase tracking-wider border border-[var(--border)] px-3 py-1.5 rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent-border)] transition-colors cursor-pointer"
		>
			preview: {revealColor ? 'color locked' : 'mono → '}{#if !revealColor}<span class="lg:hidden">tap</span><span class="hidden lg:inline">hover</span> color{/if}
		</button>
	</div>

	<!-- Split Index + Live Preview Stage -->
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 min-h-0 items-start pt-1">
		<!-- Left: Curated Index List -->
		<div class="lg:col-span-5 flex flex-col min-h-0">
			<div class="border-t border-[var(--border)]">
				{#each PROJECTS as project (project.id)}
					<div
						role="button"
						tabindex="0"
						data-slice
						onmouseenter={() => select(project)}
						onfocus={() => select(project)}
						onclick={() => portfolioState.openProject(project.id)}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								portfolioState.openProject(project.id);
							}
						}}
						class="group border-b border-[var(--border)] border-l-2 py-4 px-3.5 transition-colors duration-150 cursor-pointer outline-none {active.id === project.id
							? 'bg-[var(--surface)] border-l-[var(--accent)]'
							: 'border-l-transparent hover:bg-[var(--surface)]/60'}"
					>
						<div class="flex items-start justify-between gap-3">
							<div class="flex items-baseline gap-3 min-w-0">
								<span class="font-mono text-[11px] shrink-0 {active.id === project.id ? 'text-[var(--accent)] font-medium' : 'text-[var(--fg-subtle)]'}">
									{project.index}
								</span>
								<div class="min-w-0">
									<div class="flex items-center gap-2 flex-nowrap min-w-0">
										{#if project.logo}
											<span
												class="h-5 w-5 shrink-0 inline-flex items-center justify-center rounded-[2px] overflow-hidden"
												style={project.logo.frameBg ? `background-color: ${project.logo.frameBg}` : undefined}
											>
												<img
													src={portfolioState.theme === 'dark' && project.logo.dark
														? project.logo.dark
														: project.logo.light}
													alt={project.logo.alt}
													loading="lazy"
													decoding="async"
													class="h-full w-full object-contain transition-[filter,opacity] duration-300 {revealColor
														? 'grayscale-0 opacity-100'
														: 'grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100'}"
												/>
											</span>
										{/if}
										<h3 class="font-[var(--font-display)] text-lg font-semibold tracking-tight text-[var(--fg)] truncate">
											{project.title}
										</h3>
										{#if active.id === project.id}
											<span class="text-[var(--accent)] text-[8px] leading-none shrink-0" aria-hidden="true">▲</span>
										{/if}
									</div>
									<p class="text-[12.5px] leading-relaxed text-[var(--fg-muted)] mt-1 line-clamp-2">
										{project.tagline}
									</p>
								</div>
							</div>
							<ArrowUpRight
								class="h-4 w-4 shrink-0 text-[var(--fg-subtle)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform] mt-1"
							/>
						</div>

						<div class="flex items-center justify-between gap-2 mt-2.5 pl-7 font-mono text-[10px] text-[var(--fg-subtle)]">
							<span>{project.status}</span>
							<span>{project.metrics[0]?.value}</span>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Right: Monochrome-to-Color Preview Showcase -->
		<div class="lg:col-span-7 flex flex-col min-h-0 gap-4" data-slice>
			<div
				role="button"
				tabindex="0"
				onclick={() => portfolioState.openProject(active.id)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						portfolioState.openProject(active.id);
					}
				}}
				class="group relative w-full aspect-[16/10] min-h-[260px] max-h-[400px] border border-[var(--border)] hover:border-[var(--accent-border)] rounded-xs overflow-hidden bg-[var(--surface)] cursor-pointer transition-colors"
			>
				{#if active.previewKind === 'diformat'}
					<DiformatPreview alwaysColor={revealColor} />
				{:else if active.previewKind === 'oskadusi'}
					<OskadusiElectionPreview alwaysColor={revealColor} />
				{:else if active.screenshots && active.screenshots[0]}
					<img
						src={active.screenshots[0].src}
						alt={active.screenshots[0].alt}
						loading="lazy"
						decoding="async"
						class="w-full h-full object-contain bg-[#0e1015] transition-[filter] duration-500 {revealColor
							? 'grayscale-0 contrast-100'
							: 'grayscale contrast-[1.08] group-hover:grayscale-0 group-hover:contrast-100'}"
					/>
				{/if}

				<div class="pointer-events-none absolute bottom-3 right-3 border border-[var(--accent-border)] bg-[var(--bg)]/90 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-[var(--fg)] opacity-0 group-hover:opacity-100 transition-opacity">
					open case study ↵
				</div>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-3 pt-1">
				<div class="flex flex-wrap gap-2">
					{#each active.stack.slice(0, 5) as tech}
						<Badge variant="outline">{tech}</Badge>
					{/each}
				</div>
				<Button
					onclick={() => portfolioState.openProject(active.id)}
					variant="outline"
					size="sm"
				>
					<span>Open Case Study</span>
					<ArrowUpRight class="h-3 w-3" />
				</Button>
			</div>
		</div>
	</div>

	<!-- Live-with-fallback GitHub Repository Gazetteer -->
	<GithubRepoGazetteer />
</section>
