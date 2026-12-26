# Workspace API contract

No backend endpoints were present in the repository. The frontend now defines a replaceable aggregate workspace contract rather than assuming an existing backend shape. The adapter is `src/services/client.ts`; the canonical runtime schema and TypeScript types are in `src/services/contracts.ts`.

## Request

```http
GET /api/workspace
Accept: application/json
Authorization: Bearer <Entra access token for your backend API>
```

`VITE_API_BASE_URL` defaults to `/api`; the service appends `/workspace`. A base such as `https://backend.example/v1` requests `https://backend.example/v1/workspace`. Relative roots and HTTPS origins are supported; development also permits HTTP on localhost. Credentials, query strings, and fragments are rejected in the base URL.

API mode requires Entra authentication and an API scope. Requests omit cookies, do not follow redirects, use `cache: no-store`, have a 15-second network timeout, and are aborted when the workspace unmounts. Configure CORS for the exact SPA origin, GET, and the Authorization header if the API is on another origin. If using `/api`, route that path to your backend through your web host or reverse proxy; Vite does not supply an API server.

## Response

Return HTTP 200 with `Content-Type: application/json` and the following object. The schema requires all fields, with empty arrays/objects for unavailable optional sections. There are no mock defaults in API mode.

```typescript
interface Workspace {
  workspaceName: string
  environment: string
  systemStatus: string
  assets: Asset[]
  releases: Release[]
  runs: Run[]
  overview: {
    '7': OverviewPeriod
    '14': OverviewPeriod
  }
}
```

| Object             | Fields                                                                                                                                                                                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Asset              | `id`, `name`, `category` (Agents, Prompts, Policies, Tools, Knowledge), `version`, `useCase` (comma-separated IDs), `description`, `location`, `data`, `status` (Published, Superseded, Draft), `owner`, `ownerRole`, `createdAt`, `updatedAt`, `definitions`, `modelConfiguration`, `connection`, `documents` |
| Definition         | `definitions` maps version IDs to plain-text definitions, such as `{ "v3": "...", "v1": "..." }`. Only supplied versions appear in the selector. Current metadata applies to the asset; version switching selects the stored definition.                                                                       |
| Configuration      | `modelConfiguration` and `connection` are arrays of `[label, value]` string pairs. Values are rendered as text, not HTML.                                                                                                                                                                                      |
| Document           | `id`, `name`, `type`, nonnegative integer `pages`, `excerpts: { label, text }[]`. Documents belong to the asset that returns them.                                                                                                                                                                             |
| Release            | `id`, `agent` (asset ID), `status` (Published, Superseded), `date`, `change`, `publishedBy`, `runtime`, `components`                                                                                                                                                                                           |
| Manifest component | `id`, `name`, `type`, `version`, optional `assetId`. Known asset IDs link to their detail page; model entries without an asset ID remain plain text.                                                                                                                                                           |
| Run                | `id`, `date`, `time`, `useCase`, `organisation`, `assessment`, `user`, `status` (Completed, Failed, Running), integer `components`, `agentId`, `releaseId`, `promptVersion`, `model`, `application`, `durationSeconds`, integer `tokens`, `piiStatus`, `auditStatus`, `timings`, `guardrails`, `results`       |
| Timing             | `[label, durationSeconds]` pair, in execution order. Durations must be nonnegative.                                                                                                                                                                                                                            |
| Guardrail          | `{ name, result }`, where result is Passed, Failed, or Pending.                                                                                                                                                                                                                                                |
| Component result   | `{ component, document, recommendation, confidence, result }`. Confidence is between 0 and 1.                                                                                                                                                                                                                  |
| OverviewPeriod     | `personalDataMasked`, `agentRunsToday`, `averageRunMinutes`, `blockedRequests`, `totalCost`, positive `budget`, `maskedTrend`, `runsTrend`, `durationTrend`, `activitySummary`, `activity: { label, runs }[]`, `costs: { agentId, label, amount }[]`                                                           |

Numeric values must be nonnegative (budget must be positive). IDs should be unique within their resource arrays. Keep costs consistent with totalCost. Use `auditStatus: "Sealed"` for sealed records; this drives aggregate audit coverage. Runs and assets are filtered, sorted, and paginated locally from the loaded snapshot; a larger backend may replace this adapter with resource-specific paginated endpoints later.

`src/mocks/workspace.ts` builds a complete validated example of this contract from the supplied screenshots. Mock data is imported lazily only in mock mode. Every screen, detail view, chart, count, and export reads through `WorkspaceProvider` after authentication.

## Failures and data isolation

- 401 or MSAL interaction-required: ask the user to sign in again.
- 403: display a permission error.
- Other non-success statuses: display an API error with retry.
- Network/timeout, invalid JSON, HTML responses, or schema mismatches: display an explicit error with retry.
- API mode never switches to mock data automatically.
- Signing out unmounts the workspace and aborts pending requests. No workspace snapshot is persisted in browser storage.

Retry reloads the workspace snapshot. Exports use the currently loaded data and selected filters; they do not call separate export endpoints. Evaluation remains a preview that links to the configured agents and audit evidence.
