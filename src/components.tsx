import type { ReactNode } from 'react'

export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    filter: <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />,
    sort: (
      <>
        <path d="M8 4v16 m-3-3 3 3 3-3 M16 20V4 m-3 3 3-3 3 3" />
      </>
    ),
    'chevron-right': <path d="m9 6 6 6-6 6" />,
    'chevron-left': <path d="m15 6-6 6 6 6" />,
    'panel-collapse': (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M9 4v16 m7-11-3 3 3 3" />
      </>
    ),
    'panel-expand': (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M9 4v16 m5-11 3 3-3 3" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z M3 8v9l9 5 9-5V8 M12 13v9" />
      </>
    ),
    agent: (
      <>
        <rect x="4" y="7" width="16" height="13" rx="4" />
        <path d="M12 3v4 M9 13h.01 M15 13h.01 M9 17h6 M1 11v5 M23 11v5" />
      </>
    ),
    prompt: (
      <>
        <path d="M21 11a8 8 0 0 1-8 8H7l-5 3 2-6a8 8 0 0 1-1-5 8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z M7 9h10 M7 13h7" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z M8 12l3 3 5-6" />
      </>
    ),
    tool: <path d="m14 6 4-4a6 6 0 0 1-7 8L3 18a2 2 0 0 0 3 3l8-8a6 6 0 0 0 8-7l-4 4-4-4Z" />,
    book: (
      <>
        <path d="M12 5C8 2 4 3 2 4v16c3-2 7-1 10 1 3-2 7-3 10-1V4c-2-1-6-2-10 1Z M12 5v16" />
      </>
    ),
    rocket: (
      <>
        <path d="M9 15 5 19 M9 9l-5 1-2 5 6-1 M15 15l-1 5-5 2 1-6 M8 13C10 5 15 2 22 2c0 7-3 12-11 14Z" />
        <circle cx="16" cy="8" r="2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    history: (
      <>
        <path d="M3 10a9 9 0 1 1 1 7 M3 3v7h7 M12 7v6l4 2" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    arrow: <path d="M5 12h14 m-5-5 5 5-5 5" />,
    back: <path d="M19 12H5 m5-5-5 5 5 5" />,
    down: <path d="m6 9 6 6 6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6l4 2" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12 m-5-5 5 5 5-5 M4 16v5h16v-5" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V3H3v13h5" />
      </>
    ),
    menu: <path d="M4 6h16 M4 12h16 M4 18h16" />,
    close: <path d="m6 6 12 12 M18 6 6 18" />,
    activity: <path d="M2 12h5l3-8 4 16 3-8h5" />,
    file: (
      <>
        <path d="M14 2H5v20h14V7l-5-5Z M14 2v6h5 M8 12h8 M8 16h6" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.box}
    </svg>
  )
}
export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  const text = typeof children === 'string' ? children : ''
  return (
    <span
      className={`badge ${tone || (['Superseded', 'n/a', 'Draft', 'Running', 'Pending'].includes(text) ? 'neutral' : text.includes('Doesn') || text === 'Failed' ? 'danger' : 'success')}`}
    >
      <span />
      {children}
    </span>
  )
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`panel min-w-0 overflow-hidden rounded-[9px] border border-[#e6ebf0] bg-white shadow-[0_2px_5px_#17364b02] ${className}`}
    >
      {title && (
        <div className="panel-heading">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
export function Fields({ entries }: { entries: [string, ReactNode][] }) {
  return (
    <dl className="fields">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Empty({
  title = 'No results found',
  message = 'Try another search or clear your filters.',
}: {
  title?: string
  message?: string
}) {
  return (
    <div className="empty flex flex-col items-center gap-3.5 px-5 py-[65px] text-center text-[#99aeba]">
      <Icon name="search" size={30} />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}
export function downloadFile(name: string, content: string, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
