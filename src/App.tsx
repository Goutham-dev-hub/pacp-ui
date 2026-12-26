import { useEffect, useRef, useState } from 'react'
import { categories } from './data'
import { useWorkspace } from './services/WorkspaceProvider'
import { useAuth } from './auth/AuthProvider'
import { Icon } from './components'
import { Overview, Catalogue, AssetDetail, Releases, Runs, Evaluation } from './pages'
import { icons as categoryIcons } from './view'

const navigation = [
  { name: 'Overview', icon: 'grid', path: 'overview' },
  { name: 'Asset catalogue', icon: 'box', path: 'catalogue' },
  { name: 'Releases', icon: 'rocket', path: 'releases' },
  { name: 'Evaluation', icon: 'shield', path: 'evaluation' },
  { name: 'Runs & audit', icon: 'history', path: 'runs' },
]
function routeFromHash() {
  const [page, id] = location.hash.replace(/^#\/?/, '').split('/')
  return { page: page || 'overview', id: id ? decodeURIComponent(id) : undefined }
}
function readPreference(key: string, fallback: boolean) {
  try {
    const stored = localStorage.getItem(key)
    return stored === null ? fallback : stored === 'true'
  } catch {
    return fallback
  }
}
export default function App() {
  const { assets, workspaceName } = useWorkspace()
  const { user, config, logout, error: authError } = useAuth()
  const initials =
    user?.name
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U'
  const [route, setRoute] = useState(routeFromHash)
  const [mobile, setMobile] = useState(false)
  const [collapsed, setCollapsed] = useState(() => readPreference('pacp.sidebar.collapsed', false))
  const [catalogueOpen, setCatalogueOpen] = useState(() =>
    readPreference('pacp.navigation.catalogue-open', true),
  )
  const [query, setQuery] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target))
        setAccountOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem('pacp.sidebar.collapsed', String(collapsed))
      localStorage.setItem('pacp.navigation.catalogue-open', String(catalogueOpen))
    } catch {
      // Navigation still works when browser preference storage is unavailable.
    }
  }, [collapsed, catalogueOpen])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobile(false)
        setQuery('')
        setSearchOpen(false)
        setAccountOpen(false)
        if (accountRef.current?.contains(document.activeElement))
          accountRef.current.querySelector('button')?.focus()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])
  useEffect(() => {
    const update = () => {
      setRoute(routeFromHash())
      setMobile(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const category = categories.find((c) => c.toLowerCase() === route.page)
  const title = category || navigation.find((n) => n.path === route.page)?.name || 'Overview'
  const results = query.trim()
    ? assets
        .filter((a) => `${a.name} ${a.id}`.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 6)
    : []
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      {mobile && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside id="workspace-sidebar" className={`sidebar ${mobile ? 'is-open' : ''}`}>
        <div className="sidebar-header">
          <a
            className="brand"
            href="#/overview"
            aria-label="Praesidium overview"
            title="Praesidium overview"
          >
            <span className="brand-mark">
              <Icon name="shield" size={26} />
            </span>
            <span className="brand-label">
              <strong>PRAESIDIUM</strong>
              <small>AI CONTROL PLANE</small>
            </span>
          </a>
          <button
            className="sidebar-mobile-close"
            aria-label="Close sidebar"
            onClick={() => setMobile(false)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="nav-label">NAVIGATION</div>
        <nav aria-label="Main navigation">
          {navigation.map((n, i) => (
            <div key={n.path}>
              <div className={i === 1 ? 'nav-group' : undefined}>
                <a
                  className={`nav-item ${route.page === n.path || (i === 1 && category) ? 'active' : ''}`}
                  href={`#/${n.path}`}
                  aria-label={n.name}
                  title={n.name}
                  aria-current={route.page === n.path ? 'page' : undefined}
                >
                  <Icon name={n.icon} />
                  <span className="nav-label-text">{n.name}</span>
                  {i === 1 && <span className="nav-count">{assets.length}</span>}
                </a>
                {i === 1 && (
                  <button
                    className="nav-group-toggle"
                    aria-label={
                      catalogueOpen
                        ? 'Collapse asset catalogue menu'
                        : 'Expand asset catalogue menu'
                    }
                    title={
                      catalogueOpen
                        ? 'Collapse asset catalogue menu'
                        : 'Expand asset catalogue menu'
                    }
                    aria-expanded={catalogueOpen}
                    aria-controls="catalogue-subnav"
                    onClick={() => setCatalogueOpen((value) => !value)}
                  >
                    <Icon name="down" size={14} />
                  </button>
                )}
              </div>
              {i === 1 && (
                <div id="catalogue-subnav" className="subnav" hidden={!catalogueOpen}>
                  {categories.map((c) => (
                    <a
                      key={c}
                      href={`#/${c.toLowerCase()}`}
                      aria-label={c}
                      title={c}
                      className={category === c ? 'active' : ''}
                      aria-current={category === c ? 'page' : undefined}
                    >
                      <Icon name={categoryIcons[c]} size={16} />
                      <span className="nav-label-text">{c}</span>
                      <span className="subnav-count">
                        {assets.filter((a) => a.category === c).length}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>
      <button
        className="sidebar-edge-toggle"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        aria-controls="workspace-sidebar"
        onClick={() => setCollapsed((value) => !value)}
      >
        <Icon name={collapsed ? 'chevron-right' : 'chevron-left'} size={18} />
      </button>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open navigation"
              aria-expanded={mobile}
              aria-controls="workspace-sidebar"
              onClick={() => setMobile(true)}
            >
              <Icon name="menu" />
            </button>
            <span className="breadcrumb">
              <span className="breadcrumb-root">Workspace</span>{' '}
              <span className="breadcrumb-root">/</span> <strong>{title}</strong>
              {route.id && (
                <>
                  <span className="breadcrumb-detail">/</span>
                  <span className="breadcrumb-detail">Details</span>
                </>
              )}
            </span>
          </div>
          <div className="topbar-right">
            <button
              className="icon-button search-toggle"
              aria-label="Search workspace"
              aria-expanded={searchOpen}
              aria-controls="workspace-search"
              onClick={() => setSearchOpen((value) => !value)}
            >
              <Icon name="search" size={18} />
            </button>
            <div id="workspace-search" className={`global-search ${searchOpen ? 'is-open' : ''}`}>
              <Icon name="search" size={16} />
              <input
                ref={searchRef}
                aria-label="Search workspace assets"
                placeholder="Search your workspace…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <>
                  <button
                    className="icon-button"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                  >
                    <Icon name="close" size={13} />
                  </button>
                  <div className="search-results">
                    {results.length ? (
                      results.map((a) => (
                        <a
                          key={a.id}
                          onClick={() => {
                            setQuery('')
                            setSearchOpen(false)
                          }}
                          href={`#/${a.category.toLowerCase()}/${a.id}`}
                        >
                          <Icon name={categoryIcons[a.category]} />
                          <span>
                            {a.name}
                            <small>
                              {a.category} · {a.id}
                            </small>
                          </span>
                          <Icon name="arrow" size={15} />
                        </a>
                      ))
                    ) : (
                      <p>No matching assets</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <span className="preview-flag">Preview</span>
            <div className="account-control" ref={accountRef}>
              <button
                className="account-trigger"
                aria-label={`Account: ${user?.name}`}
                aria-expanded={accountOpen}
                aria-controls="account-menu"
                onClick={() => setAccountOpen((value) => !value)}
              >
                <span className="avatar">{initials}</span>
                <strong className="account-name">{user?.name}</strong>
                <Icon name="down" size={13} />
              </button>
              {accountOpen && (
                <div
                  id="account-menu"
                  className="account-menu"
                  role="region"
                  aria-label="Account details"
                >
                  <strong>{user?.name}</strong>
                  <p>{user?.email}</p>
                  <small>{user?.roles.join(', ') || 'Workspace member'}</small>
                  <button onClick={() => void logout()}>
                    <Icon name="back" size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="main" className={`content ${route.id ? 'content-detail' : ''}`} tabIndex={-1}>
          {authError && (
            <div className="preview-note" role="alert">
              {authError}
            </div>
          )}
          {category ? (
            route.id ? (
              <AssetDetail
                key={route.id}
                asset={assets.find((a) => a.id === route.id)}
                category={category}
              />
            ) : (
              <Catalogue key={category} category={category} />
            )
          ) : route.page === 'catalogue' ? (
            <Catalogue />
          ) : route.page === 'releases' ? (
            <Releases key={route.id || 'list'} id={route.id} />
          ) : route.page === 'runs' ? (
            <Runs key={route.id || 'list'} id={route.id} />
          ) : route.page === 'evaluation' ? (
            <Evaluation />
          ) : (
            <Overview />
          )}
          <footer>
            <span>© 2026 Praesidium. All rights reserved.</span>
            <span>
              <i />
              {config.dataMode === 'mock'
                ? 'Demonstration workspace · Sample data'
                : `${workspaceName} · Connected API`}
            </span>
          </footer>
        </main>
      </div>
    </div>
  )
}
