<script lang="ts">
	import { Separator as SeparatorPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils';

	let {
		class: className,
		orientation = 'horizontal',
		...rest
	}: SeparatorPrimitive.RootProps = $props();
</script>

<SeparatorPrimitive.Root
	{orientation}
	class={cn(
		'shrink-0 bg-[var(--border)]',
		orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
		className
	)}
	{...rest}
/>
