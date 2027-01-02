<script lang="ts">
	let {
		id,
		class: className = 'h-4 w-4'
	}: {
		id: string;
		class?: string;
	} = $props();
</script>

{#if id === 'github'}
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class={className}>
		<path
			d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.51v-1.8c-2.92.63-3.54-1.41-3.54-1.41-.48-1.22-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.09 1.61 1.09.94 1.61 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.03 10.03 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.22 2.51.11 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.95v2.9c0 .28.19.61.73.51A10.5 10.5 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z"
		/>
	</svg>
{:else if id === 'instagram'}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class={className}
	>
		<rect x="3" y="3" width="18" height="18" rx="5" />
		<circle cx="12" cy="12" r="4" />
		<circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
	</svg>
{:else if id === 'linkedin'}
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class={className}>
		<path
			d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM2.75 9.75h4.46v11.5H2.75V9.75Zm7.24 0h4.27v1.57h.06c.59-1.12 2.05-2.3 4.22-2.3 4.52 0 5.36 2.97 5.36 6.84v5.39h-4.46v-4.78c0-1.14-.02-2.61-1.59-2.61-1.59 0-1.84 1.24-1.84 2.52v4.87H9.99V9.75Z"
		/>
	</svg>
{:else if id === 'crates'}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.7"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class={className}
	>
		<path d="M12 2.5 20.5 7.25v9.5L12 21.5l-8.5-4.75v-9.5L12 2.5Z" />
		<path d="M3.5 7.25 12 12l8.5-4.75" />
		<path d="M12 12v9.5" />
		<path d="m7.75 4.88 8.5 4.74" />
	</svg>
{:else if id === 'email'}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class={className}
	>
		<rect x="2.5" y="4.5" width="19" height="15" rx="2" />
		<path d="m3.5 6 8.5 6.5L20.5 6" />
	</svg>
{:else}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class={className}
	>
		<circle cx="12" cy="12" r="9.5" />
		<path d="M2.5 12h19" />
		<path d="M12 2.5a14.5 14.5 0 0 1 0 19a14.5 14.5 0 0 1 0-19Z" />
	</svg>
{/if}
