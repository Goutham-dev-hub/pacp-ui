export interface AppConfig {
  authMode: 'local' | 'entra'
  dataMode: 'mock' | 'api'
  apiBaseUrl: string
  tenantId: string
  clientId: string
  redirectUri: string
  scopes: string[]
}
export function resolveConfig(env: Record<string, unknown>, development: boolean): AppConfig {
  const authMode = String(env.VITE_AUTH_MODE || (development ? 'local' : 'entra'))
  const dataMode = String(env.VITE_DATA_MODE || (development ? 'mock' : 'api'))
  if (authMode !== 'local' && authMode !== 'entra')
    throw new Error('VITE_AUTH_MODE must be local or entra.')
  if (dataMode !== 'mock' && dataMode !== 'api')
    throw new Error('VITE_DATA_MODE must be mock or api.')
  if (authMode === 'local' && !development)
    throw new Error(
      'Local login is available only in the Vite development server. Configure Microsoft Entra for production builds.',
    )
  if (dataMode === 'api' && authMode !== 'entra')
    throw new Error(
      'API mode requires Microsoft Entra authentication. Local login works with mock data only.',
    )
  const tenantId = String(env.VITE_ENTRA_TENANT_ID || '').trim()
  const clientId = String(env.VITE_ENTRA_CLIENT_ID || '').trim()
  const scopes = String(env.VITE_ENTRA_API_SCOPES || '')
    .split(/[\s,]+/)
    .filter(Boolean)
  const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (authMode === 'entra' && (!guid.test(tenantId) || !guid.test(clientId)))
    throw new Error(
      'Set VITE_ENTRA_TENANT_ID and VITE_ENTRA_CLIENT_ID to the GUIDs from your Entra app registration.',
    )
  if (dataMode === 'api' && scopes.length === 0)
    throw new Error('Set VITE_ENTRA_API_SCOPES to your backend’s delegated API scope.')
  const apiBaseUrl = String(env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
  const apiUrl = new URL(apiBaseUrl, 'https://relative.invalid')
  const relative = apiBaseUrl.startsWith('/') && !apiBaseUrl.startsWith('//')
  const devHttp =
    development &&
    /^http:\/\//.test(apiBaseUrl) &&
    apiUrl.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(apiUrl.hostname)
  if (
    (!relative && !/^https:\/\//.test(apiBaseUrl) && !devHttp) ||
    apiUrl.username ||
    apiUrl.password ||
    apiUrl.search ||
    apiUrl.hash
  )
    throw new Error(
      'VITE_API_BASE_URL must be a root-relative path or HTTPS URL without credentials, query, or fragment. Development also supports HTTP on localhost.',
    )
  return {
    authMode,
    dataMode,
    apiBaseUrl,
    tenantId,
    clientId,
    redirectUri: String(env.VITE_ENTRA_REDIRECT_URI || ''),
    scopes,
  }
}
