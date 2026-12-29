<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	export const buttonVariants = tv({
		base: 'inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs font-medium tracking-tight transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40 cursor-pointer shrink-0 select-none border',
		variants: {
			variant: {
				default:
					'bg-[var(--fg)] text-[var(--bg)] border-[var(--fg)] hover:opacity-88',
				outline:
					'bg-transparent text-[var(--fg)] border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface)]',
				ghost:
					'bg-transparent text-[var(--fg-muted)] border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface)]',
				subtle:
					'bg-[var(--surface)] text-[var(--fg)] border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]'
			},
			size: {
				default: 'h-9 px-4 py-2 rounded-xs',
				sm: 'h-7 px-2.5 text-[11px] rounded-xs',
				lg: 'h-10 px-5 text-xs rounded-xs',
				icon: 'h-7 w-7 p-0 rounded-xs'
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
	export type ButtonSize = VariantProps<typeof buttonVariants>['size'];
</script>

<script lang="ts">
	import type { HTMLButtonAttributes, HTMLAnchorAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	type Props = {
		variant?: ButtonVariant;
		size?: ButtonSize;
		class?: string;
		href?: string;
		children?: Snippet;
	} & Omit<HTMLButtonAttributes, 'class'> &
		Omit<HTMLAnchorAttributes, 'class'>;

	let {
		variant = 'default',
		size = 'default',
		class: className,
		href,
		children,
		type = 'button',
		...rest
	}: Props = $props();
</script>

{#if href}
	<a {href} class={cn(buttonVariants({ variant, size }), className)} {...rest}>
		{@render children?.()}
	</a>
{:else}
	<button {type} class={cn(buttonVariants({ variant, size }), className)} {...rest}>
		{@render children?.()}
	</button>
{/if}
