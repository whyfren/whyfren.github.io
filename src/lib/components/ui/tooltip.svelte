<script lang="ts">
	import { Tooltip as TooltipPrimitive } from 'bits-ui';
	import type { Snippet } from 'svelte';

	let {
		content,
		side = 'right',
		triggerClass = 'inline-flex',
		children
	}: {
		content: string;
		side?: 'top' | 'right' | 'bottom' | 'left';
		triggerClass?: string;
		children: Snippet;
	} = $props();
</script>

<TooltipPrimitive.Provider delayDuration={180}>
	<TooltipPrimitive.Root>
		<TooltipPrimitive.Trigger>
			{#snippet child({ props })}
				<span {...props} class={triggerClass}>
					{@render children()}
				</span>
			{/snippet}
		</TooltipPrimitive.Trigger>
		<TooltipPrimitive.Portal>
			<TooltipPrimitive.Content
				{side}
				sideOffset={8}
				class="z-50 border border-[var(--border-strong)] bg-[var(--bg-inverse)] px-2.5 py-1 font-mono text-[10px] tracking-tight text-[var(--fg-inverse)] rounded-xs shadow-sm"
			>
				{content}
			</TooltipPrimitive.Content>
		</TooltipPrimitive.Portal>
	</TooltipPrimitive.Root>
</TooltipPrimitive.Provider>
