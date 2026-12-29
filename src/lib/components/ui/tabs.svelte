<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils';

	let {
		value = $bindable(),
		class: className,
		...rest
	}: TabsPrimitive.RootProps = $props();
</script>

<TabsPrimitive.Root bind:value class={cn('flex flex-col min-h-0', className)} {...rest} />
