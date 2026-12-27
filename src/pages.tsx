import { useMemo } from 'react'
import { categories, type Category } from './data'
import { useWorkspace } from './services/WorkspaceProvider'
import { Icon } from './components'
import { Heading, icons } from './view'
import { AssetTable } from './table/workspace-tables'
export { Overview } from './overview'
export { AssetDetail } from './asset-detail'
export { Releases, Runs, Evaluation } from './operations'

export function Catalogue({ category }: { category?: Category }) {
  const { assets } = useWorkspace()
  const rows = useMemo(
    () => assets.filter((a) => !category || a.category === category),
    [assets, category],
  )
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
      <AssetTable rows={rows} showType={!category} />
    </>
  )
}
