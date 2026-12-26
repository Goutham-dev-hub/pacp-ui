import { useState } from 'react'
import { categories, type Category } from './data'
import { useWorkspace } from './services/WorkspaceProvider'
import { Badge, Empty, Icon, Panel } from './components'
import { Heading, icons } from './view'
export { Overview } from './overview'
export { AssetDetail } from './asset-detail'
export { Releases, Runs, Evaluation } from './operations'
export function Catalogue({ category }: { category?: Category }) {
  const { assets } = useWorkspace()
  const [query, setQuery] = useState('')
  const [useCase, setUseCase] = useState('all')
  const [sort, setSort] = useState(false)
  const filtered = assets
    .filter(
      (a) =>
        (!category || a.category === category) &&
        (useCase === 'all' || a.useCase.includes(useCase)) &&
        `${a.name} ${a.id} ${a.owner}`.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => (sort ? a.name.localeCompare(b.name) : 0))
  return (
    <>
      <Heading
        eyebrow="ASSET MANAGEMENT"
        title={category || 'Asset catalogue'}
        description={
          category
            ? `Explore and inspect the ${category.toLowerCase()} that power your AI workflows.`
            : 'Every building block of your AI, connected in one place.'
        }
      />
      {!category && (
        <div className="category-grid">
          {categories.map((c) => (
            <a className="category-card" key={c} href={`#/${c.toLowerCase()}`}>
              <span className="asset-icon">
                <Icon name={icons[c]} />
              </span>
              <strong>{assets.filter((a) => a.category === c).length}</strong>
              <span>{c}</span>
              <Icon name="arrow" size={16} />
            </a>
          ))}
        </div>
      )}
      <Panel>
        <div className="table-toolbar">
          <div className="search-input">
            <Icon name="search" size={17} />
            <input
              aria-label="Search assets"
              placeholder="Search by name, ID, or owner…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            aria-label="Filter by use case"
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
          >
            <option value="all">All use cases</option>
            {[
              ...new Set(assets.flatMap((a) => a.useCase.split(',').map((value) => value.trim()))),
            ].map((value) => (
              <option key={value} value={value}>
                {value.toUpperCase()}
              </option>
            ))}
          </select>
          <span className="result-count">{filtered.length} assets</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>
                  <button className="sort-button" onClick={() => setSort(!sort)}>
                    Asset name {sort ? '↑' : '↕'}
                  </button>
                </th>
                {!category && <th>Type</th>}
                <th>Use case</th>
                <th>Version</th>
                <th>Status</th>
                <th>Owner</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>
                    <a className="asset-cell" href={`#/${a.category.toLowerCase()}/${a.id}`}>
                      <span className="small-asset-icon">
                        <Icon name={icons[a.category]} size={18} />
                      </span>
                      <span>
                        <strong>{a.name}</strong>
                        <small>{a.id}</small>
                      </span>
                    </a>
                  </td>
                  {!category && (
                    <td>
                      <span className="type-pill">{a.category}</span>
                    </td>
                  )}
                  <td>{a.useCase.toUpperCase()}</td>
                  <td>
                    <span className="version">{a.version}</span>
                  </td>
                  <td>
                    <Badge>{a.status}</Badge>
                  </td>
                  <td>
                    <div className="owner-cell">
                      <span className="mini-avatar">
                        {a.owner
                          .split(/\s+/)
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                      <span>
                        {a.owner}
                        <small>{a.ownerRole}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <a
                      className="row-arrow"
                      aria-label={`View ${a.name}`}
                      href={`#/${a.category.toLowerCase()}/${a.id}`}
                    >
                      <Icon name="arrow" size={17} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <Empty />}
        <div className="table-footer">
          <span>
            {filtered.length} {category?.toLowerCase() || 'assets'} in your catalogue
          </span>
          <span>
            <Icon name="shield" size={14} />
            Published assets are version controlled
          </span>
        </div>
      </Panel>
    </>
  )
}
