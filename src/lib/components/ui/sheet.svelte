<script lang="ts">
	import { Dialog as SheetPrimitive } from 'bits-ui';
	import { X } from 'lucide-svelte';
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		open = $bindable(false),
		title,
		description,
		class: className,
		children,
		onOpenChange
	}: {
		open?: boolean;
		title?: string;
		description?: string;
		class?: string;
		children?: Snippet;
		onOpenChange?: (open: boolean) => void;
	} = $props();
</script>

<SheetPrimitive.Root bind:open {onOpenChange}>
	<SheetPrimitive.Portal>
		<SheetPrimitive.Overlay
			data-sheet-overlay
			class="fixed inset-0 z-50 bg-black/75 md:bg-black/65 md:backdrop-blur-[2px]"
		/>
		<SheetPrimitive.Content
			data-sheet-content
			class={cn(
				'fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] shadow-2xl outline-none',
				className
			)}
		>
			<div class="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-3.5 shrink-0">
				<div class="min-w-0">
					{#if title}
						<SheetPrimitive.Title class="font-mono text-xs font-medium uppercase tracking-wider text-[var(--fg)] truncate">
							{title}
						</SheetPrimitive.Title>
					{/if}
					{#if description}
						<SheetPrimitive.Description class="font-mono text-[11px] text-[var(--fg-muted)] truncate mt-0.5">
							{description}
						</SheetPrimitive.Description>
					{/if}
				</div>
				<SheetPrimitive.Close
					class="inline-flex h-7 w-7 items-center justify-center rounded-xs border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--border-strong)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
					aria-label="Close panel"
				>
					<X class="h-3.5 w-3.5" />
				</SheetPrimitive.Close>
			</div>
			<div class="flex-1 overflow-y-auto pane-scroll" data-allow-scroll="true">
				{@render children?.()}
			</div>
		</SheetPrimitive.Content>
	</SheetPrimitive.Portal>
</SheetPrimitive.Root>
