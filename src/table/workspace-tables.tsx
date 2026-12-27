import { useMemo } from 'react'
import type { Asset, Release, Workspace } from '../data'
import { Badge, Icon, Panel } from '../components'
import { useWorkspace } from '../services/WorkspaceProvider'
import { icons } from '../view'
import { DataTable, type DataColumn } from './DataTable'

const assetColumns: DataColumn<Asset>[] = [
  {
    id: 'name',
    header: 'Asset name',
    value: (a) => `${a.name} ${a.id}`,
    cell: (a) => (
      <a className="asset-cell" href={`#/${a.category.toLowerCase()}/${a.id}`}>
        <span className="small-asset-icon">
          <Icon name={icons[a.category]} size={18} />
        </span>
        <span>
          <strong>{a.name}</strong>
          <small>{a.id}</small>
        </span>
      </a>
    ),
  },
  {
    id: 'category',
    header: 'Type',
    filter: 'select',
    value: (a) => a.category,
    cell: (a) => <span className="type-pill">{a.category}</span>,
  },
  { id: 'useCase', header: 'Use case', filter: 'select', value: (a) => a.useCase.toUpperCase() },
  {
    id: 'version',
    header: 'Version',
    filter: 'select',
    value: (a) => a.version,
    cell: (a) => <span className="version">{a.version}</span>,
  },
  {
    id: 'status',
    header: 'Status',
    filter: 'select',
    value: (a) => a.status,
    cell: (a) => <Badge>{a.status}</Badge>,
  },
  {
    id: 'owner',
    header: 'Owner',
    filter: 'select',
    value: (a) => a.owner,
    cell: (a) => (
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
    ),
  },
  {
    id: 'actions',
    header: '',
    filter: false,
    sortable: false,
    cell: (a) => (
      <a
        className="row-arrow"
        aria-label={`View ${a.name}`}
        href={`#/${a.category.toLowerCase()}/${a.id}`}
      >
        <Icon name="arrow" size={17} />
      </a>
    ),
  },
]
export function AssetTable({ rows, showType = true }: { rows: Asset[]; showType?: boolean }) {
  const columns = useMemo(
    () => assetColumns.filter((c) => showType || c.id !== 'category'),
    [showType],
  )
  return (
    <Panel>
      <DataTable
        label="Asset catalogue"
        data={rows}
        columns={columns}
        noun="assets"
        rowId={(a) => a.id}
      />
    </Panel>
  )
}
const releaseColumns: DataColumn<Release>[] = [
  {
    id: 'release',
    header: 'Release',
    value: (r) => `${r.id} ${r.agent}`,
    cell: (r) => (
      <>
        <a className="text-link" href={`#/releases/${r.id}`}>
          {r.id}
        </a>
        <small className="cell-small">{r.agent}</small>
      </>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    filter: 'select',
    value: (r) => r.status,
    cell: (r) => <Badge>{r.status}</Badge>,
  },
  { id: 'published', header: 'Published', value: (r) => r.date },
  { id: 'publisher', header: 'Published by', filter: 'select', value: (r) => r.publishedBy },
  { id: 'change', header: 'What changed', value: (r) => r.change },
  {
    id: 'actions',
    header: '',
    filter: false,
    sortable: false,
    cell: (r) => (
      <a className="row-arrow" href={`#/releases/${r.id}`} aria-label={`View ${r.id}`}>
        <Icon name="arrow" size={16} />
      </a>
    ),
  },
]
export function ReleaseHistoryTable({ rows }: { rows: Release[] }) {
  return (
    <Panel title="Release history" subtitle="A traceable record of every published change">
      <DataTable
        label="Release history"
        data={rows}
        columns={releaseColumns}
        noun="releases"
        rowId={(r) => r.id}
      />
    </Panel>
  )
}
type ManifestComponent = Release['components'][number]
export function ManifestTable({ rows }: { rows: ManifestComponent[] }) {
  const { assets } = useWorkspace()
  const columns = useMemo<DataColumn<ManifestComponent>[]>(
    () => [
      {
        id: 'component',
        header: 'Component',
        value: (c) => c.name,
        cell: (c) => {
          const asset = assets.find((a) => a.id === c.assetId)
          const content = (
            <>
              <span className="small-asset-icon">
                <Icon name={asset ? icons[asset.category] : 'box'} size={18} />
              </span>
              <strong>{c.name}</strong>
            </>
          )
          return asset ? (
            <a className="asset-cell" href={`#/${asset.category.toLowerCase()}/${asset.id}`}>
              {content}
            </a>
          ) : (
            <span className="asset-cell">{content}</span>
          )
        },
      },
      {
        id: 'type',
        header: 'Type',
        filter: 'select',
        value: (c) => c.type,
        cell: (c) => <span className="type-pill">{c.type}</span>,
      },
      {
        id: 'version',
        header: 'Pinned version',
        filter: 'select',
        value: (c) => c.version,
        cell: (c) => <span className="version">{c.version}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        filter: 'select',
        value: () => 'Version pinned',
        cell: () => <Badge>Version pinned</Badge>,
      },
    ],
    [assets],
  )
  return (
    <Panel title="Pinned components" subtitle="Asset versions pinned in this release">
      <DataTable
        label="Pinned components"
        data={rows}
        columns={columns}
        noun="components"
        pageSize={15}
        rowId={(r) => r.id}
      />
    </Panel>
  )
}
type Run = Workspace['runs'][number]
const runColumns: DataColumn<Run>[] = [
  {
    id: 'run',
    header: 'Run / started',
    value: (r) => `${r.id} ${r.date} ${r.time}`,
    cell: (r) => (
      <>
        <a className="text-link" href={`#/runs/${r.id}`}>
          {r.id}
        </a>
        <small className="cell-small">
          {r.date} · {r.time}
        </small>
      </>
    ),
  },
  {
    id: 'organisation',
    header: 'Organisation',
    value: (r) => `${r.organisation} ${r.user}`,
    cell: (r) => (
      <>
        <strong className="table-strong">{r.organisation}</strong>
        <small className="cell-small">{r.user}</small>
      </>
    ),
  },
  {
    id: 'useCase',
    header: 'Use case',
    filter: 'select',
    value: (r) => r.useCase.toUpperCase(),
    cell: (r) => <span className="type-pill">{r.useCase.toUpperCase()}</span>,
  },
  { id: 'assessment', header: 'Assessment', value: (r) => r.assessment },
  {
    id: 'status',
    header: 'Status',
    filter: 'select',
    options: ['Completed', 'Failed', 'Running'],
    value: (r) => r.status,
    cell: (r) => <Badge>{r.status}</Badge>,
  },
  { id: 'components', header: 'Components', filter: 'number', value: (r) => r.components },
  {
    id: 'actions',
    header: '',
    filter: false,
    sortable: false,
    cell: (r) => (
      <a className="row-arrow" aria-label={`Inspect ${r.id}`} href={`#/runs/${r.id}`}>
        <Icon name="arrow" size={17} />
      </a>
    ),
  },
]
export function RunsTable({ rows }: { rows: Run[] }) {
  return (
    <Panel>
      <DataTable
        label="Agent runs"
        data={rows}
        columns={runColumns}
        noun="runs"
        rowId={(r) => r.id}
        exportFile="agent-runs.csv"
        exportLabel="Export runs"
      />
    </Panel>
  )
}
type ComponentResult = Run['results'][number]
const resultColumns: DataColumn<ComponentResult>[] = [
  {
    id: 'component',
    header: 'Component',
    value: (r) => r.component,
    cell: (r) => <span className="version">{r.component}</span>,
  },
  { id: 'document', header: 'Evidence document', value: (r) => r.document },
  {
    id: 'recommendation',
    header: 'AI recommendation',
    filter: 'select',
    value: (r) => r.recommendation,
    cell: (r) => <Badge>{r.recommendation}</Badge>,
  },
  {
    id: 'confidence',
    header: 'Confidence',
    filter: 'number',
    value: (r) => Math.round(r.confidence * 100),
    cell: (r) => `${Math.round(r.confidence * 100)}%`,
  },
  { id: 'result', header: 'Result', filter: 'select', value: (r) => r.result },
]
export function ResultsTable({ rows }: { rows: ComponentResult[] }) {
  return (
    <Panel title="Component results" subtitle="Evidence-based recommendations and stored outcomes">
      <DataTable
        label="Component results"
        data={rows}
        columns={resultColumns}
        noun="results"
        pageSize={10}
      />
    </Panel>
  )
}
