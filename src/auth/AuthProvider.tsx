import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppConfig } from '../config-schema'

export interface User {
  id: string
  name: string
  email: string
  roles: string[]
}
const LOCAL_SESSION = 'pacp.dev.session.v1'
const localUser: User = {
  id: 'local-developer',
  name: 'Local Developer',
  email: 'developer@controlplane.local',
  roles: ['Developer'],
}
export class SignInRequiredError extends Error {
  constructor() {
    super('Your session needs attention. Sign in again to continue.')
    this.name = 'SignInRequiredError'
  }
}
interface AuthState {
  config: AppConfig
  user: User | null
  loading: boolean
  error: string | null
  login: (email?: string, password?: string) => Promise<void>
  logout: () => Promise<void>
  getAccessToken: () => Promise<string>
}
const AuthContext = createContext<AuthState | null>(null)
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('Authentication provider is missing.')
  return auth
}
export function AuthProvider({ config, children }: { config: AppConfig; children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let active = true
    const restore = async () => {
      try {
        if (config.authMode === 'local') {
          if (!config.localLoginAllowed || config.dataMode !== 'mock')
            throw new Error('Local login requires development or an explicit mock-data demo build.')
          if (sessionStorage.getItem(LOCAL_SESSION) === 'developer' && active) setUser(localUser)
        } else {
          const { initializeEntra, accountUser } = await import('./entra')
          const client = await initializeEntra(config)
          const account = client.getActiveAccount()
          if (active && account) setUser(accountUser(account))
        }
      } catch {
        if (active)
          setError(
            'Unable to restore your session. Check the Entra configuration and try signing in again.',
          )
      } finally {
        if (active) setLoading(false)
      }
    }
    void restore()
    return () => {
      active = false
    }
  }, [config])
  const login = useCallback(
    async (email?: string, password?: string) => {
      setError(null)
      try {
        if (config.authMode === 'local') {
          if (!config.localLoginAllowed || config.dataMode !== 'mock')
            throw new Error('Local login requires development or an explicit mock-data demo build.')
          if (email?.trim().toLowerCase() !== localUser.email || password !== 'local-dev') {
            setError('Use the development credentials shown below.')
            return
          }
          // This is a demo session marker, never an API credential or bearer token.
          sessionStorage.setItem(LOCAL_SESSION, 'developer')
          setUser(localUser)
        } else {
          const { initializeEntra } = await import('./entra')
          const client = await initializeEntra(config)
          await client.loginRedirect({
            scopes: config.scopes.length ? config.scopes : ['openid', 'profile'],
            prompt: 'select_account',
          })
        }
      } catch {
        setError(
          'Sign-in could not be completed. Check the app registration, redirect URI, and network connection.',
        )
      }
    },
    [config],
  )
  const logout = useCallback(async () => {
    if (config.authMode === 'local') {
      sessionStorage.removeItem(LOCAL_SESSION)
      setUser(null)
      return
    }
    try {
      const { initializeEntra } = await import('./entra')
      const client = await initializeEntra(config)
      await client.logoutRedirect({ account: client.getActiveAccount() })
    } catch {
      setError('Sign-out could not be completed. Please try again.')
    }
  }, [config])
  const getAccessToken = useCallback(async () => {
    if (config.authMode !== 'entra' || !user) throw new SignInRequiredError()
    const { initializeEntra, InteractionRequiredAuthError } = await import('./entra')
    const client = await initializeEntra(config)
    const account = client.getAccount({ homeAccountId: user.id })
    if (!account) throw new SignInRequiredError()
    try {
      return (await client.acquireTokenSilent({ account, scopes: config.scopes })).accessToken
    } catch (error) {
      if (error instanceof InteractionRequiredAuthError) throw new SignInRequiredError()
      throw new Error('Unable to acquire an API access token. Try signing in again.')
    }
  }, [config, user])
  return (
    <AuthContext.Provider value={{ config, user, loading, error, login, logout, getAccessToken }}>
      {children}
    </AuthContext.Provider>
  )
}
