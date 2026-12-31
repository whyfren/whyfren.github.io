<script lang="ts">
	let {
		alwaysColor = false,
		compact = false
	}: {
		alwaysColor?: boolean;
		compact?: boolean;
	} = $props();
</script>

<!-- Color Exception: Live system UI preview for Oskadusi Election -->
<div
	class="relative w-full h-full flex flex-col justify-between bg-[#0c1210] text-[#e7f0eb] p-3 xl:p-5 overflow-hidden select-none transition-[filter] duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
>
	<!-- Header -->
	<div class="flex items-center justify-between gap-2 border-b border-emerald-900/60 pb-2 shrink-0">
		<div class="flex items-center gap-1.5 xl:gap-2 min-w-0">
			<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-xs bg-emerald-400 text-[#052e16] font-mono text-[10px] font-bold">
				OE
			</span>
			<span class="font-mono text-[11px] xl:text-xs font-semibold tracking-tight text-white truncate">
				oskadusi.election
			</span>
		</div>
		<span class="font-mono text-[8.5px] xl:text-[9.5px] px-1.5 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-xs shrink-0 whitespace-nowrap">
			rust · axum · bun
		</span>
	</div>

	<!-- Decoupled Blind Voting Diagram -->
	<div class="my-auto py-2 xl:py-3 flex flex-col gap-2 xl:gap-2.5 font-mono text-[9px] xl:text-[10px]">
		<div class="grid grid-cols-11 items-center gap-1 xl:gap-1.5">
			<div class="col-span-3 min-w-0 rounded-xs border border-sky-400/35 bg-sky-500/10 p-1.5 xl:p-2">
				<div class="text-[7.5px] xl:text-[8.5px] uppercase text-sky-300/80">Phase A</div>
				<div class="font-semibold text-sky-200 mt-0.5 truncate">Verify Voter</div>
				<div class="text-[7.5px] xl:text-[8.5px] text-slate-400 mt-0.5 truncate">Eligibility</div>
			</div>

			<div class="col-span-1 text-center text-amber-300 font-bold">→</div>

			<div class="col-span-3 min-w-0 rounded-xs border border-amber-400/35 bg-amber-500/10 p-1.5 xl:p-2">
				<div class="text-[7.5px] xl:text-[8.5px] uppercase text-amber-300/80">Boundary</div>
				<div class="font-semibold text-amber-200 mt-0.5 truncate">Blind Token</div>
				<div class="text-[7.5px] xl:text-[8.5px] text-slate-400 mt-0.5 truncate">ID stripped</div>
			</div>

			<div class="col-span-1 text-center text-emerald-300 font-bold">→</div>

			<div class="col-span-3 min-w-0 rounded-xs border border-emerald-400/35 bg-emerald-500/10 p-1.5 xl:p-2">
				<div class="text-[7.5px] xl:text-[8.5px] uppercase text-emerald-300/80">Phase B</div>
				<div class="font-semibold text-emerald-200 mt-0.5 truncate">Cast Ballot</div>
				<div class="text-[7.5px] xl:text-[8.5px] text-slate-400 mt-0.5 truncate">No join</div>
			</div>
		</div>

		<!-- Capacity Bar -->
		<div class="rounded-xs border border-emerald-900/70 bg-black/35 p-2 xl:p-2.5">
			<div class="flex items-center justify-between gap-2 text-[8.5px] xl:text-[9.5px] mb-1.5">
				<span class="text-slate-300 truncate">Peak Load Envelope</span>
				<span class="text-emerald-300 font-semibold shrink-0 whitespace-nowrap">~2,500 students</span>
			</div>
			<div class="h-1.5 xl:h-2 w-full bg-slate-800/80 rounded-xs overflow-hidden flex">
				<div class="h-full bg-emerald-400 w-[68%]"></div>
				<div class="h-full bg-sky-400 w-[22%]"></div>
				<div class="h-full bg-amber-400 w-[10%]"></div>
			</div>
			<div class="flex items-center justify-between gap-2 text-[7.5px] xl:text-[8.5px] text-slate-400 mt-1.5">
				<span class="truncate">axum workers</span>
				<span class="truncate">bun toolchain</span>
				<span class="truncate">zero vote map</span>
			</div>
		</div>
	</div>

	{#if !compact}
		<div class="flex items-center justify-between gap-2 border-t border-emerald-900/60 pt-1.5 xl:pt-2 font-mono text-[8.5px] xl:text-[9.5px] text-slate-400 shrink-0">
			<span class="truncate">SMKN 2 Kota Bekasi · OSKADUSI</span>
			<span class="text-emerald-300 shrink-0 whitespace-nowrap">blind ballot</span>
		</div>
	{/if}
</div>
