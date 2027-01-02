<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Check, Copy } from 'lucide-svelte';
	import { tokenizeCode } from '$lib/utils/syntax';
	import { cn } from '$lib/utils';

	let {
		code,
		filename,
		language = 'rust',
		class: className,
		showLineNumbers = true
	}: {
		code: string;
		filename: string;
		language?: 'rust' | 'ts' | 'bash';
		class?: string;
		showLineNumbers?: boolean;
	} = $props();

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	let lines = $derived(code.trimEnd().split('\n'));

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(code.trimEnd());
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copied = false;
				copyTimer = undefined;
			}, 1600);
		} catch (_) {}
	}

	onDestroy(() => {
		if (copyTimer) clearTimeout(copyTimer);
	});
</script>

<div
	class={cn(
		'border border-[var(--border)] bg-[var(--syn-bg)] rounded-xs overflow-hidden flex flex-col',
		className
	)}
>
	<div
		class="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 shrink-0"
	>
		<div class="flex items-center gap-2 min-w-0">
			<span class="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] shrink-0">
				{language}
			</span>
			<span class="h-3 w-px bg-[var(--border)] shrink-0"></span>
			<span class="font-mono text-[11px] text-[var(--fg-muted)] truncate">{filename}</span>
		</div>
		<button
			type="button"
			onclick={copyCode}
			class="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer shrink-0"
			aria-label="Copy code snippet"
		>
			{#if copied}
				<Check class="h-3 w-3" />
				<span>copied</span>
			{:else}
				<Copy class="h-3 w-3" />
				<span>copy</span>
			{/if}
		</button>
	</div>

	<div class="overflow-x-auto overflow-y-auto pane-scroll p-2.5 sm:p-3 xl:p-3.5 text-[10.5px] xl:text-[11.5px] leading-[1.58] font-mono" data-allow-scroll="true">
		<pre class="m-0 font-mono"><code>{#each lines as line, idx}<div class="flex">{#if showLineNumbers}<span class="select-none w-6 pr-2.5 text-right text-[var(--fg-subtle)]/65 shrink-0">{idx + 1}</span>{/if}<span class="whitespace-pre">{#each tokenizeCode(line, language) as tok}<span class={`tok-${tok.kind}`}>{tok.value}</span>{/each}{line === '' ? ' ' : ''}</span></div>{/each}</code></pre>
	</div>
</div>
