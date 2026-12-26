import { workspaceSchema, type Workspace } from './contracts'
import type { AppConfig } from '../config-schema'
import { SignInRequiredError } from '../auth/AuthProvider'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
export interface WorkspaceService {
  load: (signal: AbortSignal) => Promise<Workspace>
}
export function createWorkspaceService(
  config: AppConfig,
  getAccessToken: () => Promise<string>,
  request: typeof fetch = fetch,
): WorkspaceService {
  if (config.dataMode === 'mock')
    return {
      async load(signal) {
        const { mockWorkspace } = await import('../mocks/workspace')
        signal.throwIfAborted()
        return structuredClone(mockWorkspace)
      },
    }
  return {
    async load(signal) {
      if (config.authMode !== 'entra')
        throw new ApiError('API access requires Microsoft Entra sign-in.')
      const token = await getAccessToken()
      if (!token) throw new SignInRequiredError()
      signal.throwIfAborted()
      let response: Response
      try {
        response = await request(`${config.apiBaseUrl}/workspace`, {
          method: 'GET',
          headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
          credentials: 'omit',
          redirect: 'error',
          cache: 'no-store',
          signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
        })
      } catch (error) {
        if (signal.aborted) throw error
        throw new ApiError(
          'The API could not be reached. Check your connection, API URL, and CORS configuration, then retry.',
        )
      }
      if (response.status === 401) throw new SignInRequiredError()
      if (response.status === 403)
        throw new ApiError('Your account does not have permission to access this workspace.', 403)
      if (!response.ok)
        throw new ApiError(
          `The API returned an error (${response.status}). Try again shortly.`,
          response.status,
        )
      if (!response.headers.get('content-type')?.includes('application/json'))
        throw new ApiError(
          'The API did not return JSON. Check the API URL and /workspace endpoint.',
        )
      let body: unknown
      try {
        body = await response.json()
      } catch {
        throw new ApiError('The API returned invalid JSON.')
      }
      const parsed = workspaceSchema.safeParse(body)
      if (!parsed.success)
        throw new ApiError(
          'The API response does not match the workspace contract. See docs/api-contract.md.',
        )
      return parsed.data
    },
  }
}
