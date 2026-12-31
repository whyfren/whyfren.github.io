<script lang="ts">
	let {
		alwaysColor = false,
		compact = false
	}: {
		alwaysColor?: boolean;
		compact?: boolean;
	} = $props();

	let tab = $state<'ballot' | 'blind'>('ballot');
</script>

<!-- Color Exception: Live system UI showcase matching design.oskadusi.web.id (OSIS Solar) -->
<div
	class="relative w-full h-full flex flex-col justify-between bg-[#FCF9F2] text-[#1C170F] overflow-hidden select-none transition-[filter] duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
	style="font-family: 'Plus Jakarta Sans', var(--font-sans);"
>
	<!-- Top Navbar -->
	<div class="flex items-center justify-between gap-2 bg-[#FFFFFF] border-b border-[#DFD2B5] px-3 xl:px-4 py-1.5 xl:py-2 shrink-0">
		<div class="flex items-center gap-1.5 xl:gap-2 min-w-0">
			<img
				src="/images/logo-osis-smkn2.svg"
				alt="OSIS SMKN 2 Kota Bekasi logo"
				decoding="async"
				class="h-5 w-auto shrink-0"
			/>
			<span class="text-[11px] xl:text-[12.5px] font-extrabold tracking-[-0.02em] text-[#1C170F] leading-none shrink-0">
				OSKADUSI
			</span>
			<span class="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#FCECE9] text-[#B43C30] border border-[#B43C30]/25 font-mono text-[7px] xl:text-[8px] font-semibold leading-none shrink-0">
				ELECTION
			</span>
		</div>

		<div class="flex items-center gap-0.5 p-0.5 rounded-[6px] bg-[#F5EFE0] border border-[#DFD2B5] font-mono text-[7.5px] xl:text-[8.5px] shrink-0">
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					tab = 'ballot';
				}}
				class="px-1.5 xl:px-2 py-0.5 rounded-[4px] cursor-pointer transition-colors {tab === 'ballot'
					? 'bg-[#EB960A] text-[#1A1308] font-semibold'
					: 'text-[#5C4E38] hover:text-[#1C170F]'}"
			>
				ballot
			</button>
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					tab = 'blind';
				}}
				class="px-1.5 xl:px-2 py-0.5 rounded-[4px] cursor-pointer transition-colors {tab === 'blind'
					? 'bg-[#EB960A] text-[#1A1308] font-semibold'
					: 'text-[#5C4E38] hover:text-[#1C170F]'}"
			>
				blind flow
			</button>
		</div>
	</div>

	<!-- Main Content -->
	<div class="px-3 xl:px-4 py-2 xl:py-3 my-auto flex flex-col gap-1.5 xl:gap-2 min-h-0">
		{#if tab === 'ballot'}
			<div class="flex flex-col gap-0.5">
				<span class="font-mono text-[6.5px] xl:text-[7.5px] font-semibold tracking-wider uppercase text-[#9A5600] truncate">
					OSIS SMKN 2 KOTA BEKASI · 2026/2027
				</span>
				<div class="text-[12px] sm:text-[13.5px] xl:text-[15.5px] font-extrabold tracking-[-0.025em] leading-tight text-[#1C170F]">
					Pemilihan Ketua OSIS Digital.
				</div>
			</div>

			<div class="grid grid-cols-12 gap-2 xl:gap-2.5 items-stretch min-h-0">
				<!-- Voter Verification Card -->
				<div class="col-span-5 bg-[#FFFFFF] border border-[#DFD2B5] rounded-[8px] p-2 xl:p-2.5 flex flex-col justify-between gap-1.5 min-w-0">
					<span class="text-[8.5px] xl:text-[9.5px] font-bold text-[#1C170F] truncate">
						Verifikasi Pemilih
					</span>
					<div class="space-y-1 font-mono text-[7px] xl:text-[8px]">
						<div class="bg-[#FCF9F2] border border-[#DFD2B5] rounded-[4px] px-1.5 py-1 text-[#5C4E38] truncate">
							NIS: <span class="text-[#1C170F] font-semibold">25260677</span>
						</div>
						<div class="bg-[#FCF9F2] border border-[#DFD2B5] rounded-[4px] px-1.5 py-1 text-[#1B7548] font-semibold truncate">
							Tgl Lahir: Verified ✓
						</div>
					</div>
					<div class="bg-[#EB960A] text-[#1A1308] font-bold text-[7.5px] xl:text-[8.5px] py-1 px-1.5 rounded-[5px] text-center leading-none truncate">
						Ambil Blind Token
					</div>
				</div>

				<!-- Paslon Selection + Blind Notice -->
				<div class="col-span-7 flex flex-col justify-between gap-1.5 min-w-0">
					<div class="bg-[#FFFFFF] border border-[#EB960A] rounded-[8px] px-2 py-1.5 flex items-center justify-between gap-1.5 min-w-0">
						<div class="flex items-center gap-1.5 min-w-0">
							<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#FEF2D2] text-[#9A5600] border border-[#EB960A]/40 font-mono text-[8px] font-bold">
								01
							</span>
							<div class="min-w-0">
								<div class="text-[8px] xl:text-[9px] font-bold text-[#1C170F] truncate">Paslon 01</div>
								<div class="text-[6.5px] xl:text-[7.5px] text-[#5C4E38] truncate">Visi &amp; Misi</div>
							</div>
						</div>
						<span class="px-1.5 py-0.5 rounded-[4px] bg-[#EB960A] text-[#1A1308] font-mono text-[6.5px] xl:text-[7.5px] font-semibold shrink-0">
							Terpilih
						</span>
					</div>

					<div class="bg-[#FFFFFF] border border-[#DFD2B5] rounded-[8px] px-2 py-1.5 flex items-center justify-between gap-1.5 min-w-0">
						<div class="flex items-center gap-1.5 min-w-0">
							<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#F5EFE0] text-[#5C4E38] font-mono text-[8px] font-bold">
								02
							</span>
							<div class="min-w-0">
								<div class="text-[8px] xl:text-[9px] font-bold text-[#1C170F] truncate">Paslon 02</div>
								<div class="text-[6.5px] xl:text-[7.5px] text-[#5C4E38] truncate">Visi &amp; Misi</div>
							</div>
						</div>
						<span class="px-1.5 py-0.5 rounded-[4px] border border-[#DFD2B5] text-[#5C4E38] font-mono text-[6.5px] xl:text-[7.5px] shrink-0">
							Pilih
						</span>
					</div>

					<div class="bg-[#ECFDF5] border border-[#1B7548]/25 text-[#1B7548] rounded-[6px] px-2 py-1 font-mono text-[6.5px] xl:text-[7.5px] font-medium truncate">
						✓ Identitas dilepas · backend tidak tahu pilihanmu
					</div>
				</div>
			</div>
		{:else}
			<!-- Decoupled Blind Voting Architecture View in OSIS Solar -->
			<div class="grid grid-cols-11 items-center gap-1 xl:gap-1.5 font-mono text-[8px] xl:text-[9px]">
				<div class="col-span-3 min-w-0 rounded-[8px] border border-[#DFD2B5] bg-[#FFFFFF] p-1.5 xl:p-2">
					<span class="inline-block px-1 py-0.5 rounded-[3px] bg-[#FEF2D2] text-[#9A5600] text-[6.5px] xl:text-[7px] font-semibold uppercase">
						Phase A
					</span>
					<div class="font-bold text-[#1C170F] mt-1 truncate">Verify Voter</div>
					<div class="text-[6.5px] xl:text-[7.5px] text-[#5C4E38] mt-0.5 truncate">Eligibility</div>
				</div>

				<div class="col-span-1 text-center text-[#EB960A] font-bold">-></div>

				<div class="col-span-3 min-w-0 rounded-[8px] border border-[#B43C30]/35 bg-[#FCECE9] p-1.5 xl:p-2">
					<span class="inline-block px-1 py-0.5 rounded-[3px] bg-[#B43C30] text-white text-[6.5px] xl:text-[7px] font-semibold uppercase">
						Boundary
					</span>
					<div class="font-bold text-[#1C170F] mt-1 truncate">Blind Token</div>
					<div class="text-[6.5px] xl:text-[7.5px] text-[#5C4E38] mt-0.5 truncate">ID stripped</div>
				</div>

				<div class="col-span-1 text-center text-[#1B7548] font-bold">-></div>

				<div class="col-span-3 min-w-0 rounded-[8px] border border-[#1B7548]/30 bg-[#FFFFFF] p-1.5 xl:p-2">
					<span class="inline-block px-1 py-0.5 rounded-[3px] bg-[#ECFDF5] text-[#1B7548] text-[6.5px] xl:text-[7px] font-semibold uppercase">
						Phase B
					</span>
					<div class="font-bold text-[#1C170F] mt-1 truncate">Cast Ballot</div>
					<div class="text-[6.5px] xl:text-[7.5px] text-[#5C4E38] mt-0.5 truncate">No join</div>
				</div>
			</div>

			<div class="rounded-[8px] border border-[#DFD2B5] bg-[#F5EFE0] p-2 xl:p-2.5 font-mono">
				<div class="flex items-center justify-between gap-2 text-[8px] xl:text-[9px] mb-1.5">
					<span class="text-[#1C170F] font-semibold truncate">Peak Load Envelope</span>
					<span class="text-[#9A5600] font-bold shrink-0 whitespace-nowrap">~2,500 students</span>
				</div>
				<div class="h-1.5 xl:h-2 w-full bg-[#EAE0C8] rounded-full overflow-hidden flex">
					<div class="h-full bg-[#EB960A] w-[68%]"></div>
					<div class="h-full bg-[#E0B010] w-[22%]"></div>
					<div class="h-full bg-[#B43C30] w-[10%]"></div>
				</div>
				<div class="flex items-center justify-between gap-2 text-[6.5px] xl:text-[7.5px] text-[#5C4E38] mt-1.5">
					<span class="truncate">rust axum</span>
					<span class="truncate">bun</span>
					<span class="truncate">zero vote map</span>
				</div>
			</div>
		{/if}
	</div>

	{#if !compact}
		<div class="flex items-center justify-between gap-2 bg-[#F5EFE0] border-t border-[#DFD2B5] px-3 xl:px-4 py-1.5 font-mono text-[7.5px] xl:text-[8.5px] text-[#5C4E38] shrink-0">
			<span class="truncate">OSIS Solar · ~2,500 Voters</span>
			<span class="text-[#9A5600] font-semibold shrink-0 whitespace-nowrap">Rust Axum · Blind Ballot</span>
		</div>
	{/if}
</div>
