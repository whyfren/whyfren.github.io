<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { ArrowUpRight, RefreshCw, Star } from 'lucide-svelte';
	import {
		GITHUB_USERNAME,
		fetchGithubRepos,
		formatRepoDate,
		getInitialGithubRepos,
		type GithubRepoItem,
		type GithubRepoSource
	} from '$lib/utils/github';
	import { portfolioState } from '$lib/state/portfolio.svelte';

	const DEFAULT_VISIBLE = 5;

	let initial = getInitialGithubRepos();
	let repos = $state<GithubRepoItem[]>(initial.repos);
	let source = $state<GithubRepoSource>(initial.source);
	let loading = $state(false);
	let expanded = $state(false);
	let abortController: AbortController | undefined;

	let visibleRepos = $derived(expanded ? repos : repos.slice(0, DEFAULT_VISIBLE));
	let hasMore = $derived(repos.length > DEFAULT_VISIBLE);

	async function syncRepos(force = false) {
		abortController?.abort();
		const ctrl = new AbortController();
		abortController = ctrl;
		loading = true;

		const result = await fetchGithubRepos({ signal: ctrl.signal, force });
		if (ctrl.signal.aborted) return;

		repos = result.repos;
		source = result.source;
		loading = false;

		if (force || !sessionLogged) {
			sessionLogged = true;
			const label =
				result.source === 'live'
					? 'live'
					: result.source === 'cached'
						? 'cache'
						: 'snapshot';
			portfolioState.pushLog(
				'out',
				`gh-repos: ${result.repos.length} public [${label}]`
			);
		}
	}

	onMount(() => {
		void syncRepos(false);
	});

	onDestroy(() => {
		abortController?.abort();
	});
</script>

<script lang="ts" module>
	let sessionLogged = false;
</script>

<div data-slice class="pt-4 lg:pt-6 shrink-0">
	<!-- Gazetteer Header -->
	<div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
		<div class="flex items-center gap-2.5 min-w-0 font-mono text-[10.5px] uppercase tracking-[0.14em]">
			<span class="text-[var(--accent)] text-[8px] leading-none shrink-0" aria-hidden="true">▲</span>
			<span class="text-[var(--fg)] whitespace-nowrap">More Repositories</span>
			<span class="hidden sm:inline text-[var(--fg-subtle)] truncate">github.com/{GITHUB_USERNAME}</span>
		</div>

		<div class="flex items-center gap-3 font-mono text-[10px] text-[var(--fg-subtle)] shrink-0">
			<span class="inline-flex items-center gap-1.5 uppercase tracking-wider">
				<span
					class="h-1.5 w-1.5 rounded-full {source === 'live'
						? 'bg-[var(--accent)]'
						: source === 'cached'
							? 'bg-[var(--fg)]'
							: 'bg-[var(--border-strong)]'}"
					aria-hidden="true"
				></span>
				<span>{loading ? 'syncing' : source}</span>
			</span>
			<span class="tabular-nums">{repos.length}</span>
			<button
				type="button"
				onclick={() => syncRepos(true)}
				disabled={loading}
				aria-label="Refresh GitHub repositories"
				class="inline-flex items-center gap-1 border border-[var(--border)] px-2 py-0.5 rounded-xs text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent-border)] transition-colors cursor-pointer disabled:opacity-50"
			>
				<RefreshCw class="h-2.5 w-2.5 {loading ? 'animate-spin' : ''}" />
				<span>sync</span>
			</button>
			<a
				href={`https://github.com/${GITHUB_USERNAME}?tab=repositories`}
				target="_blank"
				rel="noreferrer"
				class="hidden sm:inline-flex items-center gap-0.5 hover:text-[var(--accent)] transition-colors"
			>
				<span>all repos</span>
				<ArrowUpRight class="h-3 w-3" />
			</a>
		</div>
	</div>

	<!-- Compact Tabular Gazetteer Rows -->
	<div class="divide-y divide-[var(--border)] border-b border-[var(--border)]">
		{#each visibleRepos as repo, i (repo.fullName)}
			<div class="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 py-2.5 px-2 hover:bg-[var(--surface)]/65 transition-colors">
				<div class="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
					<span class="font-mono text-[10px] tabular-nums text-[var(--fg-subtle)] w-5 shrink-0 pt-0.5 sm:pt-0">
						{String(i + 5).padStart(2, '0')}
					</span>
					<span
						class="text-[7px] leading-none shrink-0 pt-1.5 sm:pt-0 transition-colors {repo.stars > 0
							? 'text-[var(--accent)]/85 group-hover:text-[var(--accent)]'
							: 'text-[var(--fg-subtle)]/70 group-hover:text-[var(--accent)]'}"
						aria-hidden="true"
					>
						▲
					</span>
					<div class="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
						<a
							href={repo.url}
							target="_blank"
							rel="noreferrer"
							class="font-mono text-[12px] font-medium text-[var(--fg)] underline decoration-transparent group-hover:decoration-[var(--accent)] underline-offset-4 transition-colors truncate shrink-0 max-w-full sm:max-w-[220px]"
						>
							{repo.name}
						</a>
						<p class="text-[11.5px] text-[var(--fg-muted)] truncate min-w-0">
							{repo.description}
						</p>
					</div>
				</div>

				<div class="flex items-center justify-between sm:justify-end gap-3 pl-7 sm:pl-0 font-mono text-[10px] text-[var(--fg-subtle)] shrink-0">
					<div class="flex items-center gap-2.5">
						{#if repo.language}
							<span class="text-[var(--fg-muted)]">{repo.language}</span>
						{/if}
						{#if repo.stars > 0}
							<span class="inline-flex items-center gap-0.5 text-[var(--fg)] tabular-nums">
								<Star class="h-2.5 w-2.5 text-[var(--accent)]" />
								{repo.stars}
							</span>
						{/if}
						{#if repo.homepage}
							<a
								href={repo.homepage}
								target="_blank"
								rel="noreferrer"
								class="border border-[var(--border)] px-1.5 py-0.5 rounded-xs text-[9px] uppercase tracking-wider text-[var(--fg-muted)] hover:text-[var(--accent)] hover:border-[var(--accent-border)] transition-colors"
							>
								live
							</a>
						{/if}
					</div>
					<div class="flex items-center gap-2">
						<span class="tabular-nums whitespace-nowrap">{formatRepoDate(repo.updatedAt)}</span>
						<a
							href={repo.url}
							target="_blank"
							rel="noreferrer"
							aria-label={`Open ${repo.name} on GitHub`}
							class="text-[var(--fg-subtle)] group-hover:text-[var(--accent)] transition-colors"
						>
							<ArrowUpRight class="h-3.5 w-3.5" />
						</a>
					</div>
				</div>
			</div>
		{/each}
	</div>

	{#if hasMore}
		<div class="flex items-center justify-between pt-2.5 font-mono text-[10px] text-[var(--fg-subtle)]">
			<span>Showing {visibleRepos.length} of {repos.length} public repos (featured case studies excluded)</span>
			<button
				type="button"
				onclick={() => (expanded = !expanded)}
				class="text-[var(--fg-muted)] hover:text-[var(--accent)] underline decoration-[var(--border-strong)] hover:decoration-[var(--accent)] underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
			>
				{expanded ? 'show less' : `show all ${repos.length} repos`}
			</button>
		</div>
	{/if}
</div>
