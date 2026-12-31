<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils';

	let { class: className, ...rest }: TabsPrimitive.TriggerProps = $props();
</script>

<TabsPrimitive.Trigger
	class={cn(
		'inline-flex items-center justify-center gap-2 whitespace-nowrap px-1.5 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-medium tracking-tight rounded-xs transition-colors cursor-pointer select-none',
		'text-[var(--fg-muted)] hover:text-[var(--fg)]',
		'data-[state=active]:bg-[var(--fg)] data-[state=active]:text-[var(--bg)]',
		className
	)}
	{...rest}
/>
