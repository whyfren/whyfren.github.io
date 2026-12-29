<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const badgeVariants = tv({
		base: 'inline-flex items-center gap-1.5 border font-mono text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-xs whitespace-nowrap transition-colors',
		variants: {
			variant: {
				default: 'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)]',
				outline: 'bg-transparent text-[var(--fg-muted)] border-[var(--border)]',
				subtle: 'bg-[var(--surface-2)] text-[var(--fg)] border-[var(--border)]'
			}
		},
		defaultVariants: {
			variant: 'outline'
		}
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
</script>

<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	type Props = {
		variant?: BadgeVariant;
		class?: string;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLSpanElement>, 'class'>;

	let { variant = 'outline', class: className, children, ...rest }: Props = $props();
</script>

<span class={cn(badgeVariants({ variant }), className)} {...rest}>
	{@render children?.()}
</span>
