<script lang="ts">
	import { ArrowUpRight } from 'lucide-svelte';
	import {
		ADRS,
		ARCHITECTURE_SNIPPET,
		COMP_RS_SNIPPET,
		EXPERIMENTS,
		PHILOSOPHY,
		type EngineeringTab
	} from '$lib/data/portfolio';
	import { portfolioState } from '$lib/state/portfolio.svelte';
	import Tabs from '$lib/components/ui/tabs.svelte';
	import TabsList from '$lib/components/ui/tabs-list.svelte';
	import TabsTrigger from '$lib/components/ui/tabs-trigger.svelte';
	import TabsContent from '$lib/components/ui/tabs-content.svelte';
	import Badge from '$lib/components/ui/badge.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';

	const tabs: { id: EngineeringTab; label: string }[] = [
		{ id: 'architecture', label: 'Architecture' },
		{ id: 'decisions', label: 'Decisions' },
		{ id: 'philosophy', label: 'Philosophy' },
		{ id: 'experiments', label: 'Experiments' }
	];
</script>

<section
	class="h-full w-full flex flex-col gap-5 lg:gap-6 min-h-0"
	aria-labelledby="how-heading"
>
	<div class="flex flex-col gap-2.5 shrink-0">
		<div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--fg-subtle)]">
			<span data-matrix class="whitespace-nowrap">03 / HOW IT WORKS</span>
			<span data-hairline class="hidden sm:block h-px w-16 bg-[var(--border-strong)] shrink-0"></span>
			<span class="hidden sm:inline whitespace-nowrap">ENGINEERING DEPTH</span>
		</div>
		<h2
			id="how-heading"
			data-matrix
			class="font-[var(--font-display)] text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight text-[var(--fg)]"
		>
			The interesting part is how it works.
		</h2>
	</div>

	<Tabs
		bind:value={portfolioState.engineeringTab}
		onValueChange={(v) => portfolioState.setEngineeringTab(v as EngineeringTab)}
		class="flex-1 min-h-0 gap-5"
	>
		<div class="shrink-0">
			<TabsList>
				{#each tabs as t}
					<TabsTrigger value={t.id}>{t.label}</TabsTrigger>
				{/each}
			</TabsList>
		</div>

		<div class="relative flex-1 min-h-0 flex flex-col">
		<!-- TAB 1: ARCHITECTURE -->
		<TabsContent value="architecture" class="overflow-y-auto pane-scroll pr-1.5">
			<div class="flex flex-col gap-4 pb-8" data-allow-scroll="true">
				<div class="border border-[var(--border)] bg-[var(--surface)] rounded-xs p-4 xl:p-5" data-slice>
					<div class="flex flex-wrap items-center justify-between gap-2 mb-3">
						<span class="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg)]">
							Diformat.id // 7-Stage AI Agent + Human-in-the-Loop OOXML Pipeline
						</span>
						<span class="font-mono text-[10px] text-[var(--fg-subtle)]">Cobalt Fold V1.0</span>
					</div>

					<!-- Monochrome Architectural Pipeline Diagram -->
					<div class="overflow-x-auto pane-scroll pb-1">
						<svg
							viewBox="0 0 880 120"
							class="w-full min-w-[680px] h-auto text-[var(--fg)]"
							role="img"
							aria-label="Diformat.id 7-stage pipeline diagram with 4 human approval gates"
						>
							<defs>
								<marker
									id="arr"
									markerWidth="7"
									markerHeight="7"
									refX="6"
									refY="3.5"
									orient="auto"
								>
									<polygon points="0 0, 7 3.5, 0 7" fill="currentColor" opacity="0.6" />
								</marker>
							</defs>

							<!-- Connectors -->
							<line x1="104" y1="60" x2="128" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />
							<line x1="228" y1="60" x2="252" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />
							<line x1="352" y1="60" x2="376" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />
							<line x1="476" y1="60" x2="500" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />
							<line x1="600" y1="60" x2="624" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />
							<line x1="724" y1="60" x2="748" y2="60" stroke="currentColor" stroke-opacity="0.45" marker-end="url(#arr)" />

							<!-- Node 1 -->
							<rect x="4" y="28" width="100" height="64" rx="2" fill="var(--bg)" stroke="var(--border-strong)" />
							<text x="54" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg-subtle)">01 · INTAKE</text>
							<text x="54" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">Raw Notes</text>
							<text x="54" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">+ Guidebook</text>

							<!-- Node 2: Gate 1 -->
							<rect x="128" y="28" width="100" height="64" rx="2" fill="var(--surface-2)" stroke="var(--fg)" stroke-dasharray="3 2" />
							<text x="178" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg)">GATE 1</text>
							<text x="178" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">Rule Extract</text>
							<text x="178" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">Approve Quote</text>

							<!-- Node 3: Gate 2 -->
							<rect x="252" y="28" width="100" height="64" rx="2" fill="var(--surface-2)" stroke="var(--fg)" stroke-dasharray="3 2" />
							<text x="302" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg)">GATE 2</text>
							<text x="302" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">Outline Lock</text>
							<text x="302" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">BAB Structure</text>

							<!-- Node 4 -->
							<rect x="376" y="28" width="100" height="64" rx="2" fill="var(--bg)" stroke="var(--border-strong)" />
							<text x="426" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg-subtle)">04 · RUST</text>
							<text x="426" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">docx_engine</text>
							<text x="426" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">cm → twips XML</text>

							<!-- Node 5: Gate 3 -->
							<rect x="500" y="28" width="100" height="64" rx="2" fill="var(--surface-2)" stroke="var(--fg)" stroke-dasharray="3 2" />
							<text x="550" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg)">GATE 3</text>
							<text x="550" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">QA Audit</text>
							<text x="550" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">Score 0–100</text>

							<!-- Node 6 -->
							<rect x="624" y="28" width="100" height="64" rx="2" fill="var(--bg)" stroke="var(--border-strong)" />
							<text x="674" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--fg-subtle)">06 · DELIVERY</text>
							<text x="674" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--fg)">Client Review</text>
							<text x="674" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--fg-muted)">Non-PII Track</text>

							<!-- Node 7: Gate 4 -->
							<rect x="748" y="28" width="128" height="64" rx="2" fill="var(--fg)" stroke="var(--fg)" />
							<text x="812" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--bg)" opacity="0.75">GATE 4 · FINAL</text>
							<text x="812" y="68" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="600" fill="var(--bg)">Editable .docx</text>
							<text x="812" y="81" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="var(--bg)" opacity="0.8">ACC + Zero Fakery</text>
						</svg>
					</div>
				</div>

				<div class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
					<div class="xl:col-span-8">
						<CodeBlock
							filename={ARCHITECTURE_SNIPPET.filename}
							language={ARCHITECTURE_SNIPPET.language}
							code={ARCHITECTURE_SNIPPET.code}
						/>
					</div>
					<div class="xl:col-span-4 border border-[var(--border)] bg-[var(--surface)] rounded-xs p-4 xl:p-5 flex flex-col gap-3">
						<div class="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
							Why OOXML directly?
						</div>
						<p class="text-[12.5px] leading-relaxed text-[var(--fg-muted)]">
							Most automation exports fragile HTML or PDF. Writing OOXML with <code class="font-mono text-[11px] text-[var(--fg)]">quick-xml</code> + <code class="font-mono text-[11px] text-[var(--fg)]">zip</code> keeps Indonesian paper sizes (F4/FOLIO &amp; A4), exact twip margins, native Heading styles, and editable TOC fields intact.
						</p>
						<div class="font-mono text-[10.5px] text-[var(--fg-subtle)] border-t border-[var(--border)] pt-3">
							dashed box = mandatory human gate before pipeline proceeds
						</div>
					</div>
				</div>
			</div>
		</TabsContent>

		<!-- TAB 2: ENGINEERING DECISIONS (ADRs) -->
		<TabsContent value="decisions" class="overflow-y-auto pane-scroll pr-1.5">
			<div class="flex flex-col gap-4 pb-8" data-allow-scroll="true">
				<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
					{#each ADRS as adr}
						<article class="border border-[var(--border)] bg-[var(--surface)] rounded-xs p-4 xl:p-5 flex flex-col gap-2.5">
							<div class="flex items-center justify-between gap-2">
								<Badge variant="default">{adr.id}</Badge>
								<span class="font-mono text-[10px] text-[var(--fg-subtle)]">{adr.project}</span>
							</div>
							<h3 class="font-[var(--font-display)] text-[15px] font-semibold leading-snug text-[var(--fg)]">
								{adr.title}
							</h3>
							<p class="text-[12.5px] leading-relaxed text-[var(--fg-muted)]">
								<span class="font-mono text-[10px] uppercase text-[var(--fg)] mr-1">Chose:</span>
								{adr.decision}
							</p>
							<p class="text-[12px] leading-relaxed text-[var(--fg-subtle)]">
								<span class="font-mono text-[10px] uppercase mr-1">Rejected:</span>
								{adr.rejected}
							</p>
							<div class="mt-auto border-t border-[var(--border)] pt-2.5 font-mono text-[10.5px] text-[var(--fg)]">
								→ {adr.impact}
							</div>
						</article>
					{/each}
				</div>

				<CodeBlock
					filename={COMP_RS_SNIPPET.filename}
					language={COMP_RS_SNIPPET.language}
					code={COMP_RS_SNIPPET.code}
				/>
			</div>
		</TabsContent>

		<!-- TAB 3: DESIGN PHILOSOPHY -->
		<TabsContent value="philosophy" class="overflow-y-auto pane-scroll pr-1.5">
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8" data-allow-scroll="true">
				{#each PHILOSOPHY as p}
					<article class="border border-[var(--border)] bg-[var(--surface)] rounded-xs p-6 flex flex-col gap-3.5">
						<div class="flex items-center justify-between">
							<span class="font-mono text-xl font-semibold text-[var(--fg-subtle)]">{p.index}</span>
							<span class="h-px flex-1 mx-4 bg-[var(--border)]"></span>
							<span class="font-mono text-[9.5px] uppercase tracking-widest text-[var(--fg-subtle)]">
								principle
							</span>
						</div>
						<h3 class="font-[var(--font-display)] text-lg font-semibold tracking-tight text-[var(--fg)]">
							{p.title}
						</h3>
						<p class="text-[13px] leading-relaxed text-[var(--fg-muted)]">{p.statement}</p>
						<div class="mt-auto border-t border-[var(--border)] pt-3 font-mono text-[10.5px] text-[var(--fg)]">
							In practice: <span class="text-[var(--fg-muted)]">{p.proof}</span>
						</div>
					</article>
				{/each}
			</div>
		</TabsContent>

		<!-- TAB 4: TECHNICAL EXPERIMENTS -->
		<TabsContent value="experiments" class="overflow-y-auto pane-scroll pr-1.5">
			<div class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start pb-8" data-allow-scroll="true">
				<div class="xl:col-span-6 flex flex-col gap-4">
					{#each EXPERIMENTS as exp}
						<article class="border border-[var(--border)] bg-[var(--surface)] rounded-xs p-4 xl:p-5 flex flex-col gap-2.5">
							<div class="flex items-center justify-between gap-2">
								<h3 class="font-[var(--font-display)] text-[15px] font-semibold text-[var(--fg)]">
									{exp.title}
								</h3>
								<a
									href={exp.href}
									target="_blank"
									rel="noreferrer"
									class="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
								>
									<span>repo</span>
									<ArrowUpRight class="h-3 w-3" />
								</a>
							</div>
							<div class="flex flex-wrap gap-1.5">
								{#each exp.stack as tech}
									<Badge variant="outline">{tech}</Badge>
								{/each}
							</div>
							<p class="text-[12.5px] leading-relaxed text-[var(--fg-muted)] mt-1">{exp.summary}</p>
							<p class="font-mono text-[10.5px] text-[var(--fg)] border-t border-[var(--border)] pt-2.5 mt-1">
								{exp.takeaway}
							</p>
						</article>
					{/each}
				</div>

				<div class="xl:col-span-6 flex flex-col gap-2.5">
					{#if EXPERIMENTS[0].code}
						<CodeBlock
							filename={EXPERIMENTS[0].code.filename}
							language={EXPERIMENTS[0].code.language}
							code={EXPERIMENTS[0].code.code}
						/>
						<p class="font-mono text-[10.5px] text-[var(--fg-subtle)] px-0.5">
							Same Rust simulation compiled natively with crossterm and to browser WASM via wasm-bindgen.
						</p>
					{/if}
				</div>
			</div>
		</TabsContent>

			<!-- Subtle monochrome bottom fade scroll cue -->
			<div
				aria-hidden="true"
				class="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/75 to-transparent"
			></div>
		</div>
	</Tabs>
</section>
