import type { ReactNode } from 'react'
import type { Category } from './data'

export const icons: Record<Category, string> = {
  Agents: 'agent',
  Prompts: 'prompt',
  Policies: 'shield',
  Tools: 'tool',
  Knowledge: 'book',
}
export function Heading({
  eyebrow = 'PRAESIDIUM INTELLIGENCE',
  title,
  description,
  children,
}: {
  eyebrow?: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  )
}
export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[]
  active: string
  onChange: (s: string) => void
}) {
  return (
    <div className="tabs" aria-label="Detail sections">
      {tabs.map((t) => (
        <button
          key={t}
          aria-pressed={t === active}
          className={t === active ? 'active' : ''}
          onClick={() => onChange(t)}
        >
          {t}
        </button>
      ))}
    </div>
  )
}
