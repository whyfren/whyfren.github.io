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
	class="relative w-full h-full flex flex-col justify-between bg-[#0c1210] text-[#e7f0eb] p-4 sm:p-5 overflow-hidden select-none transition-all duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
>
	<!-- Header -->
	<div class="flex items-center justify-between gap-2 border-b border-emerald-900/60 pb-2.5">
		<div class="flex items-center gap-2">
			<span class="inline-flex h-5 w-5 items-center justify-center rounded-xs bg-emerald-400 text-[#052e16] font-mono text-[10px] font-bold">
				OE
			</span>
			<span class="font-mono text-xs font-semibold tracking-tight text-white">oskadusi.election</span>
		</div>
		<span class="font-mono text-[9.5px] px-1.5 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-xs">
			rust · axum · bun
		</span>
	</div>

	<!-- Decoupled Blind Voting Diagram -->
	<div class="my-auto py-3 flex flex-col gap-2.5 font-mono text-[10px]">
		<div class="grid grid-cols-11 items-center gap-1.5">
			<div class="col-span-3 rounded-xs border border-sky-400/35 bg-sky-500/10 p-2">
				<div class="text-[8.5px] uppercase text-sky-300/80">Phase A</div>
				<div class="font-semibold text-sky-200 mt-0.5">Verify Voter</div>
				<div class="text-[8.5px] text-slate-400 mt-0.5">Eligibility only</div>
			</div>

			<div class="col-span-1 text-center text-amber-300 font-bold">→</div>

			<div class="col-span-3 rounded-xs border border-amber-400/35 bg-amber-500/10 p-2">
				<div class="text-[8.5px] uppercase text-amber-300/80">Boundary</div>
				<div class="font-semibold text-amber-200 mt-0.5">Blind Token</div>
				<div class="text-[8.5px] text-slate-400 mt-0.5">ID stripped</div>
			</div>

			<div class="col-span-1 text-center text-emerald-300 font-bold">→</div>

			<div class="col-span-3 rounded-xs border border-emerald-400/35 bg-emerald-500/10 p-2">
				<div class="text-[8.5px] uppercase text-emerald-300/80">Phase B</div>
				<div class="font-semibold text-emerald-200 mt-0.5">Cast Ballot</div>
				<div class="text-[8.5px] text-slate-400 mt-0.5">No voter_id join</div>
			</div>
		</div>

		<!-- Capacity Bar -->
		<div class="rounded-xs border border-emerald-900/70 bg-black/35 p-2.5">
			<div class="flex items-center justify-between text-[9.5px] mb-1.5">
				<span class="text-slate-300">Peak Load Envelope</span>
				<span class="text-emerald-300 font-semibold">~2,500 real students</span>
			</div>
			<div class="h-2 w-full bg-slate-800/80 rounded-xs overflow-hidden flex">
				<div class="h-full bg-emerald-400 w-[68%]"></div>
				<div class="h-full bg-sky-400 w-[22%]"></div>
				<div class="h-full bg-amber-400 w-[10%]"></div>
			</div>
			<div class="flex items-center justify-between text-[8.5px] text-slate-400 mt-1.5">
				<span>axum async workers</span>
				<span>bun toolchain</span>
				<span>zero vote mapping</span>
			</div>
		</div>
	</div>

	{#if !compact}
		<div class="flex items-center justify-between border-t border-emerald-900/60 pt-2 font-mono text-[9.5px] text-slate-400">
			<span>SMKN 2 Kota Bekasi · OSKADUSI</span>
			<span class="text-emerald-300">backend cannot trace ballot</span>
		</div>
	{/if}
</div>
