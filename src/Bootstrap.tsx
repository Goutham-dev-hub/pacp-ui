import App from './App'
import { configResult } from './config'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { SignIn } from './auth/SignIn'
import { WorkspaceProvider } from './services/WorkspaceProvider'
import { Icon } from './components'

function ProtectedApp() {
  const { user, loading } = useAuth()
  if (loading)
    return (
      <div className="app-status" role="status">
        <Icon name="shield" size={32} />
        <h1>Preparing your workspace…</h1>
      </div>
    )
  if (!user) return <SignIn />
  return (
    <WorkspaceProvider>
      <App />
    </WorkspaceProvider>
  )
}
export default function Bootstrap() {
  if (!configResult.config)
    return (
      <div className="app-status" role="alert">
        <Icon name="shield" size={32} />
        <h1>Workspace configuration required</h1>
        <p>{configResult.error}</p>
        <p>Update your environment configuration and restart or rebuild the app.</p>
      </div>
    )
  return (
    <AuthProvider config={configResult.config}>
      <ProtectedApp />
    </AuthProvider>
  )
}
