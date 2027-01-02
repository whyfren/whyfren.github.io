export interface GithubRepoItem {
	name: string;
	fullName: string;
	description: string;
	language: string | null;
	stars: number;
	forks: number;
	updatedAt: string;
	url: string;
	homepage: string | null;
}

export type GithubRepoSource = 'live' | 'cached' | 'snapshot';

export interface GithubRepoResult {
	repos: GithubRepoItem[];
	source: GithubRepoSource;
	fetchedAt: number;
}

export const GITHUB_USERNAME = 'whyfren';
const CACHE_KEY = 'whyfren:gh-repos:v1';
const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6000;

// Exclude profile README and repos already presented as hardcoded case studies.
export const EXCLUDED_REPOS = new Set(['whyfren', 'comp.rs', 'rustyman']);

// Verified public repos from github.com/whyfren, newest pushed first.
export const FALLBACK_GITHUB_REPOS: GithubRepoItem[] = [
	{
		name: 'whyfren.github.io',
		fullName: 'whyfren/whyfren.github.io',
		description: 'Portfolio website',
		language: 'Svelte',
		stars: 0,
		forks: 0,
		updatedAt: '2027-01-01T17:24:18Z',
		url: 'https://github.com/whyfren/whyfren.github.io',
		homepage: 'https://whyfren.github.io'
	},
	{
		name: 'dashboard',
		fullName: 'whyfren/dashboard',
		description: 'Dashboard for mostly agents automation. and API for every agent workflow',
		language: null,
		stars: 0,
		forks: 0,
		updatedAt: '2026-12-24T16:47:02Z',
		url: 'https://github.com/whyfren/dashboard',
		homepage: null
	},
	{
		name: 'HavenJakarta',
		fullName: 'whyfren/HavenJakarta',
		description: 'Haven Jakarta Game Jam 1st place Godot project',
		language: 'GDScript',
		stars: 0,
		forks: 0,
		updatedAt: '2026-11-18T14:31:04Z',
		url: 'https://github.com/whyfren/HavenJakarta',
		homepage: null
	},
	{
		name: 'HavenJakartaPrepare',
		fullName: 'whyfren/HavenJakartaPrepare',
		description: 'Game jam preparation repository for team chemistry and prototyping',
		language: 'GDScript',
		stars: 1,
		forks: 0,
		updatedAt: '2026-11-13T01:55:33Z',
		url: 'https://github.com/whyfren/HavenJakartaPrepare',
		homepage: null
	},
	{
		name: 'git_example',
		fullName: 'whyfren/git_example',
		description: 'Python Git workflow example repository',
		language: 'Python',
		stars: 0,
		forks: 0,
		updatedAt: '2026-11-09T13:42:28Z',
		url: 'https://github.com/whyfren/git_example',
		homepage: null
	},
	{
		name: 'oskadusi',
		fullName: 'whyfren/oskadusi',
		description: 'For working together OSIS web development',
		language: 'TypeScript',
		stars: 1,
		forks: 0,
		updatedAt: '2026-11-06T10:52:15Z',
		url: 'https://github.com/whyfren/oskadusi',
		homepage: 'https://oskadusi.vercel.app'
	},
	{
		name: 'docs-scanner',
		fullName: 'whyfren/docs-scanner',
		description: 'A fully client side document scanner',
		language: null,
		stars: 1,
		forks: 0,
		updatedAt: '2026-11-05T09:20:29Z',
		url: 'https://github.com/whyfren/docs-scanner',
		homepage: null
	},
	{
		name: 'docx-template-editor',
		fullName: 'whyfren/docx-template-editor',
		description:
			'Professional Microsoft Word (.docx) template editor with intelligent placeholder detection, run-merging, formatting preservation, and real-time preview.',
		language: 'TypeScript',
		stars: 0,
		forks: 0,
		updatedAt: '2026-11-04T10:43:30Z',
		url: 'https://github.com/whyfren/docx-template-editor',
		homepage: 'https://docx-template-editor-six.vercel.app'
	},
	{
		name: 'portfolio',
		fullName: 'whyfren/portfolio',
		description: 'my porto',
		language: 'TypeScript',
		stars: 0,
		forks: 0,
		updatedAt: '2026-09-19T02:44:35Z',
		url: 'https://github.com/whyfren/portfolio',
		homepage: 'https://portfolio-whyfrens-projects.vercel.app'
	}
];

interface RawGithubRepo {
	name?: string;
	full_name?: string;
	description?: string | null;
	language?: string | null;
	stargazers_count?: number;
	forks_count?: number;
	pushed_at?: string;
	html_url?: string;
	homepage?: string | null;
	fork?: boolean;
	archived?: boolean;
}

interface CachedPayload {
	repos: GithubRepoItem[];
	fetchedAt: number;
}

function sanitizeHomepage(raw: string | null | undefined): string | null {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (!/^https?:\/\//i.test(trimmed)) return null;
	return trimmed;
}

function readCache(): CachedPayload | null {
	if (typeof window === 'undefined') return null;
	try {
		const raw = sessionStorage.getItem(CACHE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Partial<CachedPayload>;
		if (!Array.isArray(parsed.repos) || typeof parsed.fetchedAt !== 'number') return null;
		if (parsed.repos.length === 0) return null;
		return { repos: parsed.repos, fetchedAt: parsed.fetchedAt };
	} catch (_) {
		return null;
	}
}

function writeCache(payload: CachedPayload) {
	if (typeof window === 'undefined') return;
	try {
		sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
	} catch (_) {}
}

export function formatRepoDate(iso: string): string {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '';
	return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function getInitialGithubRepos(): GithubRepoResult {
	const cached = readCache();
	if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
		return { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt };
	}
	return { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
}

export async function fetchGithubRepos(opts: {
	signal?: AbortSignal;
	force?: boolean;
} = {}): Promise<GithubRepoResult> {
	const cached = readCache();
	if (!opts.force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
		return { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt };
	}

	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	const onOuterAbort = () => controller.abort();
	if (opts.signal) {
		if (opts.signal.aborted) {
			clearTimeout(timeout);
			return cached
				? { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt }
				: { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
		}
		opts.signal.addEventListener('abort', onOuterAbort, { once: true });
	}

	try {
		const res = await fetch(
			`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=30&type=owner`,
			{
				headers: { Accept: 'application/vnd.github+json' },
				signal: controller.signal
			}
		);
		if (!res.ok) {
			return cached
				? { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt }
				: { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
		}

		const data = (await res.json()) as unknown;
		if (!Array.isArray(data)) {
			return cached
				? { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt }
				: { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
		}

		const repos: GithubRepoItem[] = (data as RawGithubRepo[])
			.filter(
				(r) =>
					r &&
					typeof r.name === 'string' &&
					typeof r.html_url === 'string' &&
					!r.fork &&
					!r.archived &&
					!EXCLUDED_REPOS.has(r.name.toLowerCase())
			)
			.map((r) => ({
				name: r.name!,
				fullName: r.full_name ?? `${GITHUB_USERNAME}/${r.name}`,
				description: r.description?.trim() || 'No description provided.',
				language: r.language ?? null,
				stars: Number(r.stargazers_count ?? 0),
				forks: Number(r.forks_count ?? 0),
				updatedAt: r.pushed_at ?? '',
				url: r.html_url!,
				homepage: sanitizeHomepage(r.homepage)
			}));

		if (repos.length === 0) {
			return cached
				? { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt }
				: { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
		}

		const fetchedAt = Date.now();
		writeCache({ repos, fetchedAt });
		return { repos, source: 'live', fetchedAt };
	} catch (_) {
		return cached
			? { repos: cached.repos, source: 'cached', fetchedAt: cached.fetchedAt }
			: { repos: FALLBACK_GITHUB_REPOS, source: 'snapshot', fetchedAt: 0 };
	} finally {
		clearTimeout(timeout);
		opts.signal?.removeEventListener('abort', onOuterAbort);
	}
}
