import { createContext, useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Category } from './data'

export const icons: Record<Category, string> = {
  Agents: 'agent',
  Prompts: 'prompt',
  Policies: 'shield',
  Tools: 'tool',
  Knowledge: 'book',
}
export const HeadingOutletContext = createContext<HTMLElement | null | undefined>(undefined)
export function Heading({
  eyebrow = 'AI INTELLIGENCE',
  title,
  description,
  children,
}: {
  eyebrow?: string
  title: string
  description: string
  children?: ReactNode
}) {
  const outlet = useContext(HeadingOutletContext)
  const heading = (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <h1 id={outlet !== undefined ? 'app-page-title' : undefined} title={title}>
        {title}
      </h1>
    </>
  )
  return (
    <>
      {outlet && createPortal(heading, outlet)}
      <div className="page-heading">
        <div>
          {outlet === undefined && heading}
          <p>{description}</p>
        </div>
        <div className="heading-actions">{children}</div>
      </div>
    </>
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
