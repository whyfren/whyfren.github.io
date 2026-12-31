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

<!-- Color Exception: Live brand & UI showcase matching design.diformat.id (Cobalt Fold V1.0) -->
<div
	class="relative w-full h-full flex flex-col justify-between bg-[#FAF9F6] text-[#0F172A] overflow-hidden select-none transition-[filter] duration-500 {alwaysColor
		? 'grayscale-0'
		: 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'}"
	style="font-family: 'Plus Jakarta Sans', var(--font-sans);"
>
	<!-- Top Brand Header -->
	<div class="flex items-center justify-between gap-2 bg-[#FFFFFF] border-b border-[#E2E8F0] px-3 xl:px-4 py-1.5 xl:py-2 shrink-0">
		<div class="flex items-center gap-1.5 xl:gap-2 min-w-0">
			<img
				src="/images/diformat-logo-mark.svg"
				alt="diformat.id logo"
				decoding="async"
				class="h-4 w-auto shrink-0"
			/>
			<span class="text-[11px] xl:text-[13px] font-extrabold tracking-[-0.03em] leading-none shrink-0">
				<span class="text-[#0F172A]">diformat</span><span class="text-[#2563EB]">.id</span>
			</span>
			<span class="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] font-mono text-[7.5px] xl:text-[8.5px] font-semibold leading-none shrink-0">
				V1.0
			</span>
		</div>

		<!-- Segmented Toggle -->
		<div class="flex items-center gap-0.5 p-0.5 rounded-[6px] bg-[#F1F5F9] border border-[#E2E8F0] font-mono text-[8px] xl:text-[9px] shrink-0">
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					view = 'before';
				}}
				class="px-1.5 xl:px-2 py-0.5 rounded-[4px] cursor-pointer transition-colors {view === 'before'
					? 'bg-[#2563EB] text-white font-semibold'
					: 'text-[#475569] hover:text-[#0F172A]'}"
			>
				raw
			</button>
			<button
				type="button"
				onclick={(e) => {
					e.stopPropagation();
					view = 'after';
				}}
				class="px-1.5 xl:px-2 py-0.5 rounded-[4px] cursor-pointer transition-colors {view === 'after'
					? 'bg-[#2563EB] text-white font-semibold'
					: 'text-[#475569] hover:text-[#0F172A]'}"
			>
				ooxml
			</button>
		</div>
	</div>

	<!-- Middle 12-col Hero + Paper Card -->
	<div class="grid grid-cols-12 gap-2.5 xl:gap-3.5 px-3 xl:px-4 py-2 xl:py-3 my-auto items-center min-h-0">
		<!-- Left Editorial Hero -->
		<div class="col-span-6 relative pl-2.5 xl:pl-3 flex flex-col justify-center gap-1.5 xl:gap-2 min-w-0">
			<span
				aria-hidden="true"
				class="absolute left-0 top-0.5 bottom-0.5 w-[3px] rounded-full bg-[#2563EB]"
			></span>

			<span class="inline-flex w-fit items-center px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] font-mono text-[6.5px] xl:text-[7.5px] font-semibold tracking-wider uppercase truncate max-w-full">
				SISWA SMK · MAHASISWA · ORG
			</span>

			<div class="text-[12.5px] sm:text-[14px] xl:text-[17px] font-extrabold leading-[1.14] tracking-[-0.03em] text-[#0F172A]">
				Dokumenmu udah
				<span class="inline-block bg-[#FEF08A] text-[#0F172A] px-1 rounded-[2px]">diformat?</span>
			</div>

			<!-- Two-segment Cobalt Fold bar -->
			<div class="flex items-center gap-1.5" aria-hidden="true">
				<span class="h-1 w-10 xl:w-12 rounded-full bg-[#FEF08A]"></span>
				<span class="h-1 w-3.5 xl:w-4 rounded-full bg-[#93C5FD]"></span>
			</div>

			<p class="text-[8px] xl:text-[9.5px] leading-snug text-[#475569] line-clamp-2">
				Catatan acak -> laporan .docx presisi, dicek langsung manusia.
			</p>

			<div class="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
				<span class="inline-flex items-center bg-[#2563EB] text-white text-[7.5px] xl:text-[8.5px] font-semibold px-2 py-1 rounded-[6px] leading-none shrink-0">
					Kirim Panduan ->
				</span>
				<span class="hidden sm:inline font-mono text-[7px] xl:text-[7.5px] text-[#475569] whitespace-nowrap">
					✓ Dicek manusia
				</span>
				<span class="hidden xl:inline font-mono text-[7.5px] text-[#475569] whitespace-nowrap">
					✓ Zero fakery
				</span>
			</div>
		</div>

		<!-- Right Archival Paper Card -->
		<div class="col-span-6 min-w-0">
			<div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-2 xl:p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_20px_-10px_rgba(15,23,42,0.1)] flex flex-col gap-1.5 xl:gap-2">
				{#if view === 'after'}
					<div class="flex items-center justify-between gap-1.5 min-w-0">
						<div class="flex items-center gap-1 min-w-0">
							<img
								src="/images/diformat-logo-mark.svg"
								alt=""
								aria-hidden="true"
								class="h-3 w-auto shrink-0"
							/>
							<span class="text-[7.5px] xl:text-[8.5px] font-bold text-[#0F172A] truncate">
								Laporan_PKL_Final.docx
							</span>
						</div>
						<span class="px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] font-mono text-[6.5px] xl:text-[7px] font-semibold shrink-0 whitespace-nowrap">
							SIAP CETAK
						</span>
					</div>

					<div class="bg-[#FAF9F6] border border-[#E2E8F0] rounded-[6px] p-1.5 xl:p-2 font-mono text-[7px] xl:text-[8px] space-y-0.5 xl:space-y-1 text-[#475569]">
						<div class="flex items-center justify-between gap-2">
							<span class="truncate">KATA PENGANTAR</span>
							<span class="text-[#2563EB] font-semibold shrink-0">i</span>
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="truncate">DAFTAR ISI</span>
							<span class="text-[#2563EB] font-semibold shrink-0">ii</span>
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="truncate">BAB I · PENDAHULUAN</span>
							<span class="text-[#2563EB] font-semibold shrink-0">1</span>
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="truncate">BAB II · PROFIL INSTANSI</span>
							<span class="text-[#2563EB] font-semibold shrink-0">5</span>
						</div>
					</div>

					<div class="flex flex-wrap items-center gap-1 font-mono text-[6.5px] xl:text-[7px]">
						<span class="px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] whitespace-nowrap">
							Margin 4-4-3-3 cm ✓
						</span>
						<span class="px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] whitespace-nowrap">
							Romawi / Angka ✓
						</span>
					</div>
				{:else}
					<div class="flex items-center justify-between gap-1.5 min-w-0">
						<span class="text-[7.5px] xl:text-[8.5px] font-bold text-[#0F172A] truncate">
							raw_draft.docx
						</span>
						<span class="px-1.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] font-mono text-[6.5px] xl:text-[7px] font-semibold shrink-0">
							ISSUES
						</span>
					</div>

					<div class="bg-[#FAF9F6] border border-[#E2E8F0] rounded-[6px] p-1.5 xl:p-2 font-mono text-[7px] xl:text-[8px] space-y-1 text-[#475569]">
						<div class="truncate">• Mixed margins (2.5 / 4 cm)</div>
						<div class="truncate">• Manual dotted TOC</div>
						<div class="truncate">• Cover numbered "1"</div>
					</div>

					<div class="px-1.5 py-1 rounded-[4px] bg-[#FEF08A] text-[#0F172A] font-mono text-[6.5px] xl:text-[7px] font-semibold truncate">
						[PERLU KONFIRMASI KLIEN]
					</div>
				{/if}
			</div>
		</div>
	</div>

	{#if !compact}
		<div class="flex items-center justify-between gap-2 bg-[#FFFFFF]/90 border-t border-[#E2E8F0] px-3 xl:px-4 py-1.5 font-mono text-[7.5px] xl:text-[8.5px] text-[#64748B] shrink-0">
			<div class="flex items-center gap-1.5 min-w-0">
				<span class="h-1.5 w-1.5 rounded-full bg-[#059669] shrink-0"></span>
				<span class="truncate">DFM-2026-0412 · Ready</span>
			</div>
			<span class="text-[#2563EB] font-semibold shrink-0 whitespace-nowrap">
				Cobalt Fold V1.0 · 7 Stages
			</span>
		</div>
	{/if}
</div>
