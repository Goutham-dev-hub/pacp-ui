# PACP UI

Praesidium AI Control Plane interface built with React, TypeScript, Vite, and Tailwind CSS. Strict TypeScript checking runs before the production build.

## Run

```sh
npm install
npm run dev
```

Sign in with **`developer@praesidium.local` / `local-dev`**. Local development defaults to local login and mock data; no backend or Entra configuration is needed. These are demonstration credentials and are disabled in production builds.

## Build

```sh
npm run build
```

For deployment, first copy `.env.production.example` to `.env.production` and fill in the Entra app registration and API settings. `npm run preview` serves a production build; local login is deliberately unavailable there.

Run `npm run typecheck` to check types independently.

## Included

- Collapsible left navigation with an icon rail, an independently expandable Asset catalogue submenu, remembered preferences, and a full-width mobile drawer.
- Overview dashboard with activity charts, cost distribution, period selection, and CSV export.
- Asset catalogue and individual lists for agents, prompts, policies, tools, and knowledge sources, with search, sorting, and use-case filters.
- Dedicated asset pages with version previews, prompt/policy copying, tool connection details, model configuration, and release history.
- Knowledge source documents and sample indexed text previews.
- Release cards, version manifests, release history, and JSON exports.
- Run explorer with search, filters, pagination, CSV export, and dedicated audit pages with timing, guardrail checks, and component results.
- Evaluation preview linking configurations to existing run evidence.

The redesign uses the 18 supplied screenshots, preserving deep teal, blue, pale blue-gray, and muted olive tones. Large detail overlays have been replaced by full pages with focused tabs. Hash-based routes support browser back/forward and direct links without additional server configuration.

## Data and integration

Authentication supports a development-only local account and Microsoft Entra through MSAL Browser. All workspace data comes through a typed service layer: `VITE_DATA_MODE=mock` loads validated local fixtures; `VITE_DATA_MODE=api` calls the configured backend with an Entra access token. API mode never silently falls back to mock records. No backend server is included.

See [authentication setup](./docs/authentication.md) for environment values, app registration, and redirect bridge hosting. See the [API contract](./docs/api-contract.md) for the `/workspace` endpoint and response schema. Runtime contracts live in `src/services/contracts.ts`; mock data lives in `src/mocks/`.

Names and core mock information come from the screenshots; additional rows, definitions, and excerpts are representative. Model names reproduce the design reference rather than asserting provider availability. Entra tenant access and the real backend must be verified once your configuration is supplied.

Evaluation is marked as a preview because a dedicated evaluation reference was not supplied. Document previews show indexed sample text, not uploaded document binaries.

## Verification

```sh
npm run typecheck
npm run build
npm test
npm run test:production
```

Browser checks use Playwright with locally installed Microsoft Edge. To use a different browser, adjust `playwright.config.ts`.
