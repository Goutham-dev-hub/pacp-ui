# Authentication and environment setup

## Local development

Run `npm install` and `npm run dev`. Without environment overrides, the Vite development server uses local login and mock data. No Microsoft account or backend is needed.

| Setting  | Value                          |
| -------- | ------------------------------ |
| Email    | `developer@controlplane.local` |
| Password | `local-dev`                    |

These are public demonstration credentials, not a real user database. The browser stores only a session marker in sessionStorage. Reloading preserves the session in the current tab; signing out removes it and unmounts workspace data. No fake bearer token is generated.

Local sign-in is available in development and explicit static-demo builds. Connected production builds reject local authentication even if `VITE_AUTH_MODE=local` is supplied or a development session marker exists. Set `VITE_DEMO_MODE=true` with local auth and mock data to enable the public demo account in a built static site.

Copy `.env.example` to `.env.local` to override development defaults. Restart Vite after changing environment values.

## Static GitHub Pages demo

`npm run build:demo` loads the committed `.env.demo` configuration and produces a deployable static site with local demo login and mock data. The GitHub Pages workflow runs this command with explicit demo settings; no Entra tenant, API, secrets, or backend service is needed. The standard credentials remain `developer@controlplane.local` / `local-dev`.

Run `npm run preview` after `build:demo` to inspect it locally. `npm run test:demo` builds a separate test artifact and exercises login, reload, navigation, mock-data loading, and sign-out under `/ai-control-plane-ui/`, matching a GitHub Pages repository path.

Demo mode is explicit: `VITE_DEMO_MODE=true`, `VITE_AUTH_MODE=local`, and `VITE_DATA_MODE=mock`. Combining demo mode with Entra/API settings is rejected. This is a public sample workspace; its local account does not authenticate against real services. To use Entra and the real API, build normally with `.env.production` and `VITE_DEMO_MODE=false`.

## Microsoft Entra configuration

1. Create or select a single-tenant SPA app registration in Microsoft Entra. Set the directory tenant ID and SPA application client ID in the environment.
2. Register the exact redirect URI under the **Single-page application** platform: `http://localhost:5173/redirect.html` for localhost development and `https://your-app.example/redirect.html` for deployment. If using `127.0.0.1`, register that exact origin as well. Adjust the port if necessary.
3. Configure a delegated permission exposed by your backend API, for example `api://<backend-application-id>/access_as_user`. Grant the appropriate consent in your tenant. Use that scope in `VITE_ENTRA_API_SCOPES`.
4. Set `VITE_AUTH_MODE=entra`. You can retain `VITE_DATA_MODE=mock` to validate sign-in before the backend is ready.
5. Once the API is available, set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL`. This app requests `GET <base>/workspace` after sign-in; see [API contract](./api-contract.md).

Example development configuration with Entra and an API:

```dotenv
VITE_AUTH_MODE=entra
VITE_DATA_MODE=api
VITE_ENTRA_TENANT_ID=<directory-tenant-guid>
VITE_ENTRA_CLIENT_ID=<spa-application-client-guid>
VITE_ENTRA_REDIRECT_URI=http://localhost:5173/redirect.html
VITE_ENTRA_API_SCOPES=api://<backend-application-id>/access_as_user
VITE_API_BASE_URL=https://your-api.example/api
```

MSAL Browser handles redirects, session caching, and token renewal. Before each workspace request, the client calls `acquireTokenSilent` for the configured API scope and sends the returned **access token** as `Authorization: Bearer ...`. An interaction-required response or HTTP 401 offers a new interactive sign-in. HTTP 403 shows a permission error. No access or ID token is manually placed in localStorage, logs, URLs, or the local-login session marker. The MSAL cache uses sessionStorage.

The displayed user name and roles come from the selected Entra account. Roles in the client control presentation only. The backend must validate access tokens, issuer, tenant, audience, scopes, and any required roles using supported server authentication middleware. Local login never grants access to API mode.

## Redirect bridge and hosting

This project uses the MSAL Browser v5 redirect bridge at `<app-base>/redirect.html`, emitted as a separate Vite build entry. It runs only the bundled MSAL bridge script, independently of React and the hash router. Both the page and its scripts must be served from the application origin. The configured redirect URI must point to this page; the default respects Vite's repository base path.

Serve the bridge with `Cache-Control: no-store` and **without** `Cross-Origin-Opener-Policy` headers. The Vite development/preview middleware sets the cache header; configure the same behavior in the production host or reverse proxy. The ordinary app entry is `/index.html`. Preserve `/redirect.html` as a physical page rather than rewriting it to the SPA entry.

Implementation follows Microsoft's [Vite redirect bridge setup](https://learn.microsoft.com/en-us/entra/msal/javascript/browser/redirect-bridge) and [token acquisition guidance](https://learn.microsoft.com/en-us/entra/identity-platform/scenario-spa-acquire-token).

## Production

Copy `.env.production.example` to `.env.production`, supply your real public configuration, and run `npm run build`. Vite embeds environment settings at build time, so a deployed environment change requires a new build. Missing or invalid configuration displays a configuration screen instead of granting local access.

`VITE_*` values are public browser configuration. Do not add client secrets, backend credentials, or signing keys. This SPA uses the public-client flow through MSAL; secrets belong on the backend.

Live tenant sign-in and backend permissions require your organization's app registration and cannot be verified with the local mock account.
