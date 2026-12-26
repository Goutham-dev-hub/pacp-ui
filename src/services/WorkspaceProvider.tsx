import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth, SignInRequiredError } from '../auth/AuthProvider'
import { createWorkspaceService } from './client'
import type { Workspace } from './contracts'
import { Icon } from '../components'

const WorkspaceContext = createContext<Workspace | null>(null)
export function useWorkspace() {
  const data = useContext(WorkspaceContext)
  if (!data) throw new Error('Workspace data is not loaded.')
  return data
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { config, getAccessToken, login, logout, user, error: authError } = useAuth()
  const [data, setData] = useState<Workspace | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    setError(null)
    void createWorkspaceService(config, getAccessToken)
      .load(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result)
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setError(failure instanceof Error ? failure : new Error('Unable to load the workspace.'))
      })
    return () => controller.abort()
  }, [config, getAccessToken, user?.id, attempt])
  if (error)
    return (
      <div className="app-status" role="alert">
        <Icon name="shield" size={32} />
        <h1>
          {error instanceof SignInRequiredError ? 'Sign in to continue' : 'Workspace unavailable'}
        </h1>
        <p>{error.message}</p>
        {authError && <p>{authError}</p>}
        <div className="heading-actions">
          {error instanceof SignInRequiredError ? (
            <button className="button" onClick={() => void login()}>
              Sign in again
            </button>
          ) : (
            <button className="button" onClick={() => setAttempt((n) => n + 1)}>
              Retry
            </button>
          )}
          <button className="button" onClick={() => void logout()}>
            Sign out
          </button>
        </div>
      </div>
    )
  if (!data)
    return (
      <div className="app-status" role="status">
        <Icon name="activity" size={32} />
        <h1>Loading your workspace…</h1>
        <p>
          {config.dataMode === 'mock'
            ? 'Preparing local sample data.'
            : 'Retrieving your workspace from the API.'}
        </p>
      </div>
    )
  return <WorkspaceContext.Provider value={data}>{children}</WorkspaceContext.Provider>
}
