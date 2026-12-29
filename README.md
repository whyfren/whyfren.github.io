# whyfren.github.io

Non-scroll monochrome engineering portfolio for **Frentis Radytia Pratama (`@whyfren`)**.

## Tech Stack
- **Svelte 5** + **SvelteKit** (`@sveltejs/adapter-static`)
- **Bun** package manager
- **Tailwind CSS v4** + **shadcn-svelte** primitives (`bits-ui`)
- **GSAP** (boot sequence docking, matrix glyph decode, clip-path slice reveals)

## Development

```bash
bun install
bun run dev
```

## Type Check & Static Build

```bash
bun run check
bun run build
bun run preview
```

## Customizing Content
All bio copy, projects, engineering ADRs, experiments, achievements, and contact links live in [`src/lib/data/portfolio.ts`](src/lib/data/portfolio.ts).
Replace the placeholder **Instagram** and **LinkedIn** entries marked `TODO` there.

## Deployment
Automated GitHub Pages deploy is configured in `.github/workflows/deploy.yml` (push to `main`, ensure **Settings → Pages → Source** is set to **GitHub Actions**).
