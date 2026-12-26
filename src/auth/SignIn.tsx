import { useState, type FormEvent } from 'react'
import { Icon } from '../components'
import { useAuth } from './AuthProvider'

export function SignIn() {
  const { config, login, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const local = config.authMode === 'local'
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    try {
      await login(email, password)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="login-page">
      <section className="login-story">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Icon name="shield" size={28} />
          </span>
          <span>
            <strong>PRAESIDIUM</strong>
            <small>AI CONTROL PLANE</small>
          </span>
        </a>
        <div>
          <span className="login-eyebrow">GOVERNED INTELLIGENCE</span>
          <h1>
            Confidence in <br />
            every interaction.
          </h1>
          <p>One place to govern your AI assets, manage releases, and understand every decision.</p>
          <div className="login-features">
            <span>
              <Icon name="shield" /> Governed by design
            </span>
            <span>
              <Icon name="history" /> Complete traceability
            </span>
            <span>
              <Icon name="agent" /> Agents in control
            </span>
          </div>
        </div>
        <small>© 2026 Praesidium. All rights reserved.</small>
      </section>
      <section className="login-form-area">
        <div className="login-card">
          <span className="asset-icon">
            <Icon name="shield" size={25} />
          </span>
          <div className="eyebrow">{local ? 'DEVELOPMENT WORKSPACE' : 'YOUR SECURE WORKSPACE'}</div>
          <h2>Welcome back.</h2>
          <p>
            {local
              ? 'Sign in locally to explore the control plane.'
              : 'Use your organisation’s Microsoft account to continue.'}
          </p>
          <form onSubmit={submit}>
            {local && (
              <>
                <label htmlFor="login-email">Email address</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organisation.com"
                />
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </>
            )}
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}
            <button className="login-submit" disabled={busy} type="submit">
              {busy ? 'Signing in…' : local ? 'Sign in locally' : 'Continue with Microsoft'}
              <Icon name="arrow" size={18} />
            </button>
          </form>
          {local ? (
            <div className="local-credentials">
              <strong>Local development account</strong>
              <span>
                Email: <code>developer@praesidium.local</code>
              </span>
              <span>
                Password: <code>local-dev</code>
              </span>
              <small>
                Demo credentials for local use. This login is disabled in production builds.
              </small>
            </div>
          ) : (
            <p className="login-footnote">
              Protected by Microsoft Entra ID. Your organisation’s access policies apply.
            </p>
          )}
          <span className="login-data-mode">
            <i />
            {config.dataMode === 'mock'
              ? 'Mock data · No backend required'
              : 'Connected API workspace'}
          </span>
        </div>
      </section>
    </main>
  )
}
