<script lang="ts">
	let {
		alwaysColor = false,
		compact = false
	}: {
		alwaysColor?: boolean;
		compact?: boolean;
	} = $props();

	let view = $state<'after' | 'before'>('after');
</script>

<!-- Color Exception: Live product UI preview for Diformat.id -->
<div
	class="relative w-full h-full flex flex-col justify-between bg-[#0f172a] text-[#e2e8f0] p-3 xl:p-5 overflow-hidden select-none transition-[filter] duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
>
	<!-- Subtle brand header -->
	<div class="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-2 shrink-0">
		<div class="flex items-center gap-1.5 xl:gap-2 min-w-0">
			<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-xs bg-sky-500 text-[#0f172a] font-mono text-[10px] font-bold">
				DF
			</span>
			<span class="font-mono text-[11px] xl:text-xs font-semibold tracking-tight text-white shrink-0">
				diformat.id
			</span>
			<span class="font-mono text-[9px] xl:text-[9.5px] px-1.5 py-0.5 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-xs truncate hidden sm:inline">
				Cobalt Fold V1.0
			</span>
		</div>
		<div class="flex items-center gap-1 font-mono text-[9px] xl:text-[9.5px] shrink-0">
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					view = 'before';
				}}
				class="px-1.5 py-0.5 rounded-xs border cursor-pointer transition-colors {view === 'before'
					? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
					: 'text-slate-400 border-slate-700 hover:text-slate-200'}"
			>
				raw
			</button>
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					view = 'after';
				}}
				class="px-1.5 py-0.5 rounded-xs border cursor-pointer transition-colors {view === 'after'
					? 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40'
					: 'text-slate-400 border-slate-700 hover:text-slate-200'}"
			>
				ooxml
			</button>
		</div>
	</div>

	<!-- Middle document & pipeline panel -->
	<div class="grid grid-cols-12 gap-2 xl:gap-3 my-auto py-2 xl:py-3 min-h-0">
		<div class="col-span-7 min-w-0 rounded-xs border border-slate-700/90 bg-slate-900/90 p-2.5 xl:p-3 font-mono text-[9px] xl:text-[10px] leading-snug xl:leading-relaxed flex flex-col justify-between">
			{#if view === 'after'}
				<div class="flex items-center justify-between gap-1.5 mb-1.5 xl:mb-2">
					<span class="text-emerald-300 font-semibold truncate">BAB I · PENDAHULUAN</span>
					<span class="px-1.5 py-0.5 bg-emerald-500/15 text-emerald-300 rounded-xs text-[8.5px] xl:text-[9px] shrink-0 whitespace-nowrap">QA 98/100</span>
				</div>
				<div class="space-y-1 xl:space-y-1.5 text-slate-300">
					<div class="flex justify-between gap-2">
						<span class="text-slate-400 shrink-0">Margins</span>
						<span class="text-sky-300 truncate">4-4-3-3 cm</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-slate-400 shrink-0">Pages</span>
						<span class="text-sky-300 truncate">i, ii → 1, 2, 3</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-slate-400 shrink-0">TOC</span>
						<span class="text-emerald-300 truncate">Auto Field</span>
					</div>
					<div class="mt-1.5 xl:mt-2 border-t border-slate-800 pt-1.5 xl:pt-2 text-[8px] xl:text-[9px] text-amber-200 bg-amber-500/10 px-1.5 xl:px-2 py-1 rounded-xs truncate">
						[PERLU KONFIRMASI KLIEN]
					</div>
				</div>
			{:else}
				<div class="flex items-center justify-between gap-1.5 mb-1.5 xl:mb-2">
					<span class="text-rose-300 font-semibold truncate">raw_draft.docx</span>
					<span class="px-1.5 py-0.5 bg-rose-500/15 text-rose-300 rounded-xs text-[8.5px] xl:text-[9px] shrink-0">ISSUES</span>
				</div>
				<div class="space-y-1 xl:space-y-1.5 text-slate-400">
					<div class="truncate">• Mixed margins (2.5 / 4 cm)</div>
					<div class="truncate">• Manual dotted TOC: 1.2...</div>
					<div class="truncate">• Cover page numbered "1"</div>
					<div class="truncate">• Missing citation date</div>
				</div>
			{/if}
		</div>

		<div class="col-span-5 min-w-0 flex flex-col justify-between gap-1.5 font-mono text-[8.5px] xl:text-[9.5px]">
			<div class="rounded-xs border border-sky-400/30 bg-sky-500/10 px-2 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 min-w-0">
				<span class="text-sky-200 truncate">01 Intake</span>
				<span class="text-emerald-300 shrink-0">OK</span>
			</div>
			<div class="rounded-xs border border-amber-400/30 bg-amber-500/10 px-2 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 min-w-0">
				<span class="text-amber-200 truncate">G2 Outline Lock</span>
				<span class="text-amber-300 shrink-0">ACC</span>
			</div>
			<div class="rounded-xs border border-sky-400/30 bg-sky-500/10 px-2 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 min-w-0">
				<span class="text-sky-200 truncate">04 docx_engine</span>
				<span class="text-emerald-300 shrink-0">OK</span>
			</div>
			<div class="rounded-xs border border-emerald-400/30 bg-emerald-500/10 px-2 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 min-w-0">
				<span class="text-emerald-200 truncate">G3 QA Audit</span>
				<span class="text-emerald-300 shrink-0">98</span>
			</div>
		</div>
	</div>

	{#if !compact}
		<div class="flex items-center justify-between gap-2 border-t border-slate-700/80 pt-1.5 xl:pt-2 font-mono text-[8.5px] xl:text-[9.5px] text-slate-400 shrink-0">
			<span class="truncate">Order: DF-261227-DEMO (non-PII)</span>
			<span class="text-sky-300 shrink-0 whitespace-nowrap">7 Stages · 4 Gates</span>
		</div>
	{/if}
</div>
