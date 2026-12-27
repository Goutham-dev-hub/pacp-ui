# PACP UI

AI Control Plane interface built with React, TypeScript, Vite, and Tailwind CSS. Strict TypeScript checking runs before the production build.

## Run

Run the following commands directly from the `ai-control-plane-ui` repository root.

Use **Node.js 26.15.1 LTS** or a newer Node 26 patch/minor release. `.nvmrc` and `.node-version` pin the target runtime; CI reads `.nvmrc`. With a Node version manager installed, use `nvm install 26.15.1` and `nvm use 26.15.1` (or `fnm use --install-if-missing`).

```sh
npm install
npm run dev
```

Sign in with **`developer@controlplane.local` / `local-dev`**. Local development and the GitHub Pages demo use this demonstration account with mock data; no backend or Entra configuration is needed.

## Build

```sh
npm run build
```

For a connected deployment, first copy `.env.production.example` to `.env.production` and fill in the Entra app registration and API settings. Connected production builds use Entra and keep demo login disabled.

For a standalone static demo, use:

```sh
npm run build:demo
npm run preview
```

The GitHub Pages workflow uses `build:demo` automatically. `.env.demo` explicitly enables local demo login and mock data in the built app. Repository subpaths are handled by Vite's GitHub repository base. Demo mode cannot connect to the live API. Use `npm run test:demo` to verify the compiled demo under a GitHub Pages-style path.

Before the first GitHub Pages deployment, open the repository's **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. Then rerun the failed deployment from the **Actions** tab. A `Get Pages site failed` / `Not Found` error from `actions/configure-pages` usually means this repository setup has not been completed. A repository administrator or maintainer must configure it; the workflow's deployment permissions do not replace this initial setup.

Run `npm run typecheck` to check types independently.

## Included

Hidden theme preview: press **Ctrl+Alt+D** outside a text field to toggle the dark teal theme. The choice is saved in this browser and also applies to login and filter popovers. Press the shortcut again to return to light mode; light remains the default.

- Collapsible left navigation with an icon rail, an independently expandable Asset catalogue submenu, remembered preferences, and a full-width mobile drawer.
- Slate-teal sidebar with amber selection accents; a fixed header and slim footer around an independently scrolling content pane.
- Overview dashboard with activity charts, cost distribution, period selection, and CSV export.
- Asset catalogue and individual lists for agents, prompts, policies, tools, and knowledge sources, with column-header text/choice filters, sorting, and pagination.
- Dedicated asset pages with version previews, prompt/policy copying, tool connection details, model configuration, and release history.
- Knowledge source documents and sample indexed text previews.
- Release cards, version manifests, release history, and JSON exports.
- Run explorer with column-header filters, pagination, filtered CSV export, and dedicated audit pages with timing, guardrail checks, and component results.
- Evaluation preview linking configurations to existing run evidence.

The redesign uses the 18 supplied screenshots, preserving deep teal, blue, pale blue-gray, and muted olive tones. Large detail overlays have been replaced by full pages with focused tabs. Hash-based routes support browser back/forward and direct links without additional server configuration.

Tables share `src/table/DataTable.tsx`, built on TanStack Table v8. Typed column configurations in `src/table/workspace-tables.tsx` supply cell rendering and filter choices. Header filter popovers support text matching, multiple selected values, and numeric ranges. Filters combine across columns and reset pagination; exports include all matching rows across pages. Popovers render outside the scrolling table to avoid clipping and support Escape, outside-click dismissal, and focus restoration. Separate table search/filter toolbars have been removed; workspace search remains in the app header.

## Data and integration

Authentication supports a local development/static-demo account and Microsoft Entra through MSAL Browser. All workspace data comes through a typed service layer: `VITE_DATA_MODE=mock` loads validated local fixtures; `VITE_DATA_MODE=api` calls the configured backend with an Entra access token. API mode never silently falls back to mock records. No backend server is included.

See [authentication setup](./docs/authentication.md) for environment values, app registration, and redirect bridge hosting. See the [API contract](./docs/api-contract.md) for the `/workspace` endpoint and response schema. Runtime contracts live in `src/services/contracts.ts`; mock data lives in `src/mocks/`.

Names and core mock information come from the screenshots; additional rows, definitions, and excerpts are representative. Model names reproduce the design reference rather than asserting provider availability. Entra tenant access and the real backend must be verified once your configuration is supplied.

Evaluation is marked as a preview because a dedicated evaluation reference was not supplied. Document previews show indexed sample text, not uploaded document binaries.

## Verification

```sh
npm run typecheck
npm run build
npm test
npm run test:production
npm run test:demo
```

Browser checks use Playwright with locally installed Microsoft Edge. To use a different browser, adjust `playwright.config.ts`.
