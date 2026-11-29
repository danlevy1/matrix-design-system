# Matrix Design System

One set of design tokens and recipes, shipped two ways:

| Package | For | What it ships |
| --- | --- | --- |
| [`@matrix/preset`](packages/preset) | Everything | Tokens, semantic tokens and component recipes as a [PandaCSS](https://panda-css.com) preset. **The single source of truth.** |
| [`@matrix/react`](packages/react) | React apps | Typed components + `styles.css`, installed from npm. |
| [`@matrix/artifacts`](packages/artifacts) | Chat UIs (Claude, ChatGPT, Gemini) | Self-contained `.jsx` files (import only `react`, CSS inlined), `matrix-kit.md`, `llms.txt` and a Claude Skill. |
| [`docs`](apps/docs) | Everyone | Astro documentation site with live demos of both libraries. |
| [`mcp-server`](apps/mcp-server) | MCP clients (Claude, ChatGPT) | Remote MCP server on Cloudflare Workers. Serves demo SaaS data as MCP Apps widgets built with `@matrix/react`, and serves the artifact kit as resources. |

## Why two libraries?

Chat artifact sandboxes can't `npm install` your package. Claude allows a fixed set of libraries; ChatGPT and Gemini canvases are similar but undocumented. The portable format is **one file that imports only React**. So `@matrix/artifacts` compiles the same Panda recipes to plain CSS and inlines them into each component. The artifact CSS has no cascade layers, so the host's unlayered reset (e.g. Tailwind preflight) can't override it. The `mx-` prefix keeps it from colliding with host styles.

The model must know the components exist before it can use them, so the artifacts package's real output is text for the model's context: per-component files, a single `matrix-kit.md` (Project knowledge, Custom GPT or Gem instructions), and a Claude Skill folder.

## Dark mode

Every semantic color token in `@matrix/preset` has a light and a dark value. Both libraries emit them from the same preset:

- No `data-theme` anywhere: follows the OS (`prefers-color-scheme`).
- `data-theme="light"` or `"dark"` on `<html>`: forces the page. On any other element: forces that subtree (themes nest).

Apps without dark styles of their own should set `data-theme="light"` on `<html>`. The docs site has a System / Light / Dark switcher in its header.

## Tooling

- **pnpm workspaces + Turborepo**: monorepo and task pipeline (`preset` → `react`, `artifacts` → `docs`, `mcp-server`)
- **PandaCSS**: tokens and recipes defined once in the preset, then compiled to static CSS
- **tsdown**: library bundling (ESM + `.d.ts`)
- **Vitest + Testing Library**: component tests, plus constraint tests on the generated artifacts
- **Astro + MDX + React islands**: the docs site

## Getting started

Requires Node 22.23+ and pnpm 12.

```bash
pnpm install
```

```bash
pnpm build
```

```bash
pnpm test
```

```bash
pnpm dev
```

`pnpm dev` starts the docs site at http://localhost:4321/matrix-design-system/. `pnpm typecheck` checks types in every package.

## MCP server

`apps/mcp-server` serves fixed demo data (users, invoices, projects, metrics) over MCP. `list_invoices`, `get_metrics_dashboard` and `get_project` render Matrix widgets inline in hosts that support MCP Apps. Every tool also returns typed `structuredContent`, and `matrix://kit/matrix-kit.md` lets a model build its own Matrix artifact.

```bash
pnpm --filter mcp-server dev
```

```bash
pnpm --filter mcp-server dev:widgets
```

```bash
pnpm deploy:mcp
```

`dev` runs the Worker at http://localhost:8787/mcp. `dev:widgets` previews the widgets with sample data at http://localhost:5180/invoices/. `pnpm deploy:mcp` builds the Matrix packages and the server, then publishes to Cloudflare. Run `pnpm --filter mcp-server exec wrangler login` once before your first deploy. Your Cloudflare account also needs a `workers.dev` subdomain. Wrangler asks for one interactively, but that prompt can't be answered through Turbo. On a new account, either register the subdomain in the Cloudflare dashboard (Workers & Pages), or run `pnpm --filter mcp-server run deploy` once after a build and answer the prompt. Don't run `pnpm --filter mcp-server deploy` without `run`: that calls pnpm's own built-in `deploy` command, not this script. See the docs site's **MCP server** page for the tool list and how to connect each client.

## Docs deployment

[`.github/workflows/docs.yml`](.github/workflows/docs.yml) builds, tests and typechecks every pull request. On pushes to `main` it also deploys `apps/docs/dist` to GitHub Pages at https://danlevy1.github.io/matrix-design-system/. The site is served from a subpath, so build internal links with `withBase()` from `apps/docs/src/lib/url.ts`.

## Adding a component

1. Add a recipe in `packages/preset/src/recipes/` and register it in `packages/preset/src/index.ts`.
2. **React:** add `packages/react/src/<Name>/` and export it from `src/index.ts`. Add the recipe to `staticCss` in `packages/react/panda.config.ts`.
3. **Artifacts:** add `packages/artifacts/src/components/<Name>.jsx` with a `__MATRIX_CSS__` placeholder and import only `react`. Register it in `src/components/manifest.ts` and add the recipe to `staticCss` in `packages/artifacts/panda.config.ts`.
4. **Docs:** add `apps/docs/src/pages/components/<name>.mdx` and a bare preview page in `src/pages/preview/`.

## Using the artifacts in a chat assistant

After `pnpm build`, everything is in `packages/artifacts/dist/`. The docs site's **Artifacts** page has the steps for each host:

- **Claude:** zip `dist/skill/matrix-design-system` and upload it as a Skill, or add `matrix-kit.md` to a Project.
- **ChatGPT:** upload `matrix-kit.md` as knowledge for a Custom GPT or Project.
- **Gemini:** attach `matrix-kit.md` to a Gem.
