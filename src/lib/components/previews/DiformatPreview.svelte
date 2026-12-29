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
	class="relative w-full h-full flex flex-col justify-between bg-[#0f172a] text-[#e2e8f0] p-4 sm:p-5 overflow-hidden select-none transition-all duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
>
	<!-- Subtle brand header -->
	<div class="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-2.5">
		<div class="flex items-center gap-2">
			<span class="inline-flex h-5 w-5 items-center justify-center rounded-xs bg-sky-500 text-[#0f172a] font-mono text-[10px] font-bold">
				DF
			</span>
			<span class="font-mono text-xs font-semibold tracking-tight text-white">diformat.id</span>
			<span class="font-mono text-[9.5px] px-1.5 py-0.5 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-xs">
				Cobalt Fold V1.0
			</span>
		</div>
		<div class="flex items-center gap-1 font-mono text-[9.5px]">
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
	<div class="grid grid-cols-12 gap-3 my-auto py-3">
		<div class="col-span-7 rounded-xs border border-slate-700/90 bg-slate-900/90 p-3 font-mono text-[10px] leading-relaxed">
			{#if view === 'after'}
				<div class="flex items-center justify-between mb-2">
					<span class="text-emerald-300 font-semibold">BAB I · PENDAHULUAN</span>
					<span class="px-1.5 py-0.5 bg-emerald-500/15 text-emerald-300 rounded-xs text-[9px]">QA 98/100</span>
				</div>
				<div class="space-y-1.5 text-slate-300">
					<div class="flex justify-between">
						<span class="text-slate-400">Margins</span>
						<span class="text-sky-300">4-4-3-3 cm (twips)</span>
					</div>
					<div class="flex justify-between">
						<span class="text-slate-400">Pagination</span>
						<span class="text-sky-300">i, ii → 1, 2, 3</span>
					</div>
					<div class="flex justify-between">
						<span class="text-slate-400">TOC Field</span>
						<span class="text-emerald-300">Native Auto-Update</span>
					</div>
					<div class="mt-2 border-t border-slate-800 pt-2 text-[9px] text-amber-200 bg-amber-500/10 px-2 py-1 rounded-xs">
						[PERLU KONFIRMASI KLIEN] · zero fabrication
					</div>
				</div>
			{:else}
				<div class="flex items-center justify-between mb-2">
					<span class="text-rose-300 font-semibold">raw_draft.docx</span>
					<span class="px-1.5 py-0.5 bg-rose-500/15 text-rose-300 rounded-xs text-[9px]">ISSUES</span>
				</div>
				<div class="space-y-1.5 text-slate-400">
					<div>• Mixed margins (2.5 / 4 / 3.1 cm)</div>
					<div>• Manual dotted TOC: 1.2........??</div>
					<div>• Cover page numbered "1"</div>
					<div>• Missing citation date flagged</div>
				</div>
			{/if}
		</div>

		<div class="col-span-5 flex flex-col justify-between gap-1.5 font-mono text-[9.5px]">
			<div class="rounded-xs border border-sky-400/30 bg-sky-500/10 px-2 py-1.5 flex items-center justify-between">
				<span class="text-sky-200">01 Intake</span>
				<span class="text-emerald-300">OK</span>
			</div>
			<div class="rounded-xs border border-amber-400/30 bg-amber-500/10 px-2 py-1.5 flex items-center justify-between">
				<span class="text-amber-200">G2 Outline Lock</span>
				<span class="text-amber-300">ACC</span>
			</div>
			<div class="rounded-xs border border-sky-400/30 bg-sky-500/10 px-2 py-1.5 flex items-center justify-between">
				<span class="text-sky-200">04 docx_engine.rs</span>
				<span class="text-emerald-300">OK</span>
			</div>
			<div class="rounded-xs border border-emerald-400/30 bg-emerald-500/10 px-2 py-1.5 flex items-center justify-between">
				<span class="text-emerald-200">G3 QA Audit</span>
				<span class="text-emerald-300">98</span>
			</div>
		</div>
	</div>

	{#if !compact}
		<div class="flex items-center justify-between border-t border-slate-700/80 pt-2 font-mono text-[9.5px] text-slate-400">
			<span>Order: DF-261227-DEMO (non-PII)</span>
			<span class="text-sky-300">7 Stages · 4 Human Gates</span>
		</div>
	{/if}
</div>
