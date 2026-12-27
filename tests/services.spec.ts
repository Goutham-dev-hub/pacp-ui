import { test, expect } from '@playwright/test'
import { resolveConfig } from '../src/config-schema'
import { createWorkspaceService, ApiError } from '../src/services/client'
import { SignInRequiredError } from '../src/auth/AuthProvider'
import { workspaceSchema } from '../src/services/contracts'
import { mockWorkspace } from '../src/mocks/workspace'

const env = {
  VITE_AUTH_MODE: 'entra',
  VITE_DATA_MODE: 'api',
  VITE_ENTRA_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  VITE_ENTRA_CLIENT_ID: '22222222-2222-2222-2222-222222222222',
  VITE_ENTRA_API_SCOPES: 'api://workspace/access_as_user',
  VITE_API_BASE_URL: 'https://api.example.test/api',
}
const config = resolveConfig(env, true)
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

test('mock mode validates its payload and makes no network or token calls', async () => {
  const local = resolveConfig({}, true)
  let calls = 0
  const service = createWorkspaceService(
    local,
    async () => {
      calls++
      return ''
    },
    async () => {
      calls++
      throw new Error('Network must not be used')
    },
  )
  const data = await service.load(new AbortController().signal)
  expect(workspaceSchema.safeParse(data).success).toBeTruthy()
  expect(data.assets).toHaveLength(14)
  expect(data.runs).toHaveLength(38)
  data.assets[0].name = 'Changed in consumer'
  expect(mockWorkspace.assets[0].name).not.toBe(data.assets[0].name)
  expect(calls).toBe(0)
})

test('API mode obtains a fresh access token and uses the configured endpoint and response', async () => {
  let tokenCalls = 0
  const apiData = structuredClone(mockWorkspace)
  apiData.workspaceName = 'Live API workspace'
  apiData.assets[0].name = 'API supplied agent'
  const requests: { url: string; options?: RequestInit }[] = []
  const service = createWorkspaceService(
    config,
    async () => {
      tokenCalls++
      return 'test-access-token'
    },
    async (input, options) => {
      requests.push({ url: String(input), options })
      return json(apiData)
    },
  )
  const data = await service.load(new AbortController().signal)
  expect(tokenCalls).toBe(1)
  expect(requests).toHaveLength(1)
  expect(requests[0].url).toBe('https://api.example.test/api/workspace')
  expect(new Headers(requests[0].options?.headers).get('Authorization')).toBe(
    'Bearer test-access-token',
  )
  expect(requests[0].options?.credentials).toBe('omit')
  expect(requests[0].options?.redirect).toBe('error')
  expect(requests[0].options?.signal).toBeTruthy()
  expect(data.workspaceName).toBe('Live API workspace')
  expect(data.assets[0].name).toBe('API supplied agent')
})

test('API errors never fall back to mock data', async () => {
  for (const [status, errorType] of [
    [401, SignInRequiredError],
    [403, ApiError],
    [500, ApiError],
  ] as const) {
    const service = createWorkspaceService(
      config,
      async () => 'test-token',
      async () => json({}, status),
    )
    await expect(service.load(new AbortController().signal)).rejects.toBeInstanceOf(errorType)
  }
  for (const response of [
    json({ assets: [] }),
    new Response('<html>not an API</html>', { headers: { 'Content-Type': 'text/html' } }),
    new Response('{bad json', { headers: { 'Content-Type': 'application/json' } }),
  ]) {
    const service = createWorkspaceService(
      config,
      async () => 'test-token',
      async () => response,
    )
    await expect(service.load(new AbortController().signal)).rejects.toBeInstanceOf(ApiError)
  }
  const unreachable = createWorkspaceService(
    config,
    async () => 'test-token',
    async () => {
      throw new TypeError('Failed to fetch')
    },
  )
  await expect(unreachable.load(new AbortController().signal)).rejects.toThrow(
    'could not be reached',
  )
})

test('missing credentials and cancelled requests never reach the API', async () => {
  let calls = 0
  const request: typeof fetch = async () => {
    calls++
    return json(mockWorkspace)
  }
  await expect(
    createWorkspaceService(config, async () => '', request).load(new AbortController().signal),
  ).rejects.toBeInstanceOf(SignInRequiredError)
  const controller = new AbortController()
  controller.abort()
  await expect(
    createWorkspaceService(config, async () => 'test-token', request).load(controller.signal),
  ).rejects.toThrow()
  expect(calls).toBe(0)
})

test('connected builds reject local login and API mode requires explicit Entra configuration', () => {
  expect(() => resolveConfig({ VITE_AUTH_MODE: 'local' }, false)).toThrow(
    'requires VITE_DEMO_MODE=true',
  )
  expect(() => resolveConfig({ VITE_DATA_MODE: 'api' }, true)).toThrow('requires Microsoft Entra')
  expect(() => resolveConfig({}, false)).toThrow('GUIDs')
  expect(() => resolveConfig({ ...env, VITE_ENTRA_API_SCOPES: '' }, true)).toThrow(
    'delegated API scope',
  )
  expect(resolveConfig(env, false).authMode).toBe('entra')
  expect(resolveConfig(env, false).scopes).toEqual(['api://workspace/access_as_user'])
  expect(
    resolveConfig(
      { ...env, VITE_ENTRA_API_SCOPES: 'api://workspace/read, api://workspace/write' },
      true,
    ).scopes,
  ).toEqual(['api://workspace/read', 'api://workspace/write'])
  expect(resolveConfig({ ...env, VITE_DATA_MODE: 'mock' }, false).dataMode).toBe('mock')
  expect(resolveConfig({ VITE_DEMO_MODE: 'true' }, false).localLoginAllowed).toBe(true)
  for (const base of [
    '//evil.example/api',
    'api.example/path',
    'http://api.example/api',
    'https://user:password@api.example/api',
    'https://api.example/api?key=x',
  ])
    expect(() => resolveConfig({ ...env, VITE_API_BASE_URL: base }, false)).toThrow()
})

test('explicit static demo mode enables local login only with mock data', () => {
  const demo = resolveConfig({ VITE_DEMO_MODE: 'true' }, false)
  expect(demo.demoMode).toBe(true)
  expect(demo.localLoginAllowed).toBe(true)
  expect(demo.authMode).toBe('local')
  expect(demo.dataMode).toBe('mock')
  expect(resolveConfig(env, false).localLoginAllowed).toBe(false)
  expect(resolveConfig({}, true).localLoginAllowed).toBe(true)
  expect(() => resolveConfig({ ...env, VITE_DEMO_MODE: 'true' }, false)).toThrow(
    'requires local login and mock data',
  )
  expect(() => resolveConfig({ VITE_DEMO_MODE: 'true', VITE_DATA_MODE: 'api' }, false)).toThrow(
    'requires local login and mock data',
  )
  expect(() => resolveConfig({ VITE_DEMO_MODE: 'yes' }, false)).toThrow('must be true or false')
})
