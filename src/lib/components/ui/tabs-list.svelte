<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils';

	let { class: className, ...rest }: TabsPrimitive.ListProps = $props();
</script>

<TabsPrimitive.List
	class={cn(
		'inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] p-1 rounded-xs',
		className
	)}
	{...rest}
/>
