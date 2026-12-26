import { useState } from 'react'
import type { Asset, Category } from './data'
import { useWorkspace } from './services/WorkspaceProvider'
import { useAuth } from './auth/AuthProvider'
import { Badge, Empty, Fields, Icon, Panel } from './components'
import { Heading, Tabs } from './view'
import { ReleaseTable } from './operations'

export function AssetDetail({ asset, category }: { asset?: Asset; category: Category }) {
  const { releases, assets } = useWorkspace()
  const { config } = useAuth()
  const [tab, setTab] = useState('Overview')
  const [version, setVersion] = useState(asset?.version || 'v1')
  const [doc, setDoc] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  if (!asset)
    return (
      <>
        <a className="back-link" href={`#/${category.toLowerCase()}`}>
          Back to assets
        </a>
        <Empty title="Asset not found" />
      </>
    )
  const documents = asset.documents
  const content = asset.definitions[version] || ''
  const versions = [...new Set([asset.version, ...Object.keys(asset.definitions)])]
  const tabs = [
    'Overview',
    ...(category === 'Knowledge'
      ? ['Documents']
      : category === 'Prompts'
        ? ['Prompt']
        : category === 'Policies'
          ? ['Policy']
          : category === 'Tools'
            ? ['Connection']
            : ['Model & configuration']),
    'Release history',
  ]
  const relatedReleases = releases.filter((r) => r.components.some((c) => c.assetId === asset.id))
  const selectedDocument = doc !== null ? documents[doc] : null
  return (
    <>
      <a className="back-link" href={`#/${category.toLowerCase()}`}>
        <Icon name="back" size={16} />
        Back to {category.toLowerCase()}
      </a>
      <Heading
        eyebrow={`${category.toUpperCase()} / ${asset.id.toUpperCase()}`}
        title={asset.name}
        description={asset.description}
      >
        <label className="select-button">
          <select
            aria-label="Asset version"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
          >
            {versions.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <Badge>{version === asset.version ? asset.status : 'Superseded'}</Badge>
      </Heading>
      {version !== asset.version && (
        <div className="preview-note">
          Historical version preview. Showing the stored definition for {version}.
        </div>
      )}
      <Tabs
        tabs={tabs}
        active={tab}
        onChange={(t) => {
          setTab(t)
          setDoc(null)
        }}
      />
      {tab === 'Overview' ? (
        <div className="detail-grid">
          <Panel title="About this asset" subtitle="Identity, ownership, and lifecycle">
            <Fields
              entries={[
                ['Asset ID', <code>{asset.id}</code>],
                ['Use cases', asset.useCase.toUpperCase()],
                ['Owner', `${asset.owner} (${asset.ownerRole})`],
                ['Created', asset.createdAt],
                ['Last changed', asset.updatedAt],
                ['Version', version],
                [
                  'Status',
                  <Badge>{version === asset.version ? asset.status : 'Superseded'}</Badge>,
                ],
              ]}
            />
          </Panel>
          <div className="detail-stack">
            <Panel title="How it works">
              <Fields
                entries={[
                  ['Lives in', asset.location],
                  ['Data it touches', asset.data],
                  [
                    'Used by',
                    assets
                      .filter(
                        (a) =>
                          a.category === 'Agents' &&
                          asset.useCase.split(',').some((c) => a.useCase.includes(c.trim())),
                      )
                      .map((a) => a.name)
                      .join(', ') || 'Not assigned',
                  ],
                  [
                    'Published releases',
                    <div className="detail-release-links">
                      {relatedReleases
                        .filter((r) => r.status === 'Published')
                        .map((r) => (
                          <a className="text-link" href={`#/releases/${r.id}`} key={r.id}>
                            {r.id}
                          </a>
                        ))}
                      {!relatedReleases.some((r) => r.status === 'Published') &&
                        'Not included in a published release'}
                    </div>,
                  ],
                ]}
              />
            </Panel>
          </div>
        </div>
      ) : tab === 'Documents' ? (
        selectedDocument ? (
          <Panel
            title={selectedDocument.name}
            action={
              <button className="button" onClick={() => setDoc(null)}>
                <Icon name="back" size={16} />
                All documents
              </button>
            }
          >
            <div className="document-content">
              <Fields
                entries={[
                  ['Knowledge base', asset.name],
                  ['Document type', selectedDocument.type],
                  ['Length', `${selectedDocument.pages} pages`],
                ]}
              />
              <h3>Sample text stored from this document</h3>
              {selectedDocument.excerpts.map((excerpt, i) => (
                <blockquote key={`${excerpt.label}-${i}`}>
                  <small>{excerpt.label}</small>
                  <p>{excerpt.text}</p>
                </blockquote>
              ))}
              {config.dataMode === 'mock' && (
                <p className="muted-text">
                  Illustrative excerpt preview based on the supplied reference.
                </p>
              )}
            </div>
          </Panel>
        ) : (
          <Panel title="Source documents" subtitle="Inspect indexed content and sample text">
            <div className="document-list">
              {documents.map((d, i) => (
                <button key={d.id} onClick={() => setDoc(i)}>
                  <span className="asset-icon">
                    <Icon name="file" />
                  </span>
                  <span>
                    <strong>{d.name}</strong>
                    <small>
                      {d.type} · {d.pages} pages
                    </small>
                  </span>
                  <Icon name="arrow" />
                </button>
              ))}
            </div>
            {!documents.length && (
              <Empty
                title="No documents"
                message="No source documents are available for this asset."
              />
            )}
          </Panel>
        )
      ) : tab === 'Prompt' || tab === 'Policy' ? (
        <Panel
          title={`${tab} definition`}
          subtitle={`${config.dataMode === 'mock' ? 'Sample' : 'Stored'} read-only definition · ${version}`}
          action={
            content && (
              <button
                className="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(content)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2500)
                  } catch {
                    setCopyError(true)
                  }
                }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={16} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            )
          }
        >
          {content ? (
            <pre className="code-block">
              <code>{content}</code>
            </pre>
          ) : (
            <Empty
              title="Definition unavailable"
              message="No definition was returned for this version."
            />
          )}
          {copyError && (
            <p className="copy-message" role="status">
              Clipboard unavailable. Select the definition to copy it.
            </p>
          )}
        </Panel>
      ) : tab === 'Connection' ? (
        <Panel title="Connection details">
          {asset.connection.length ? (
            <Fields entries={asset.connection} />
          ) : (
            <Empty title="No connection details" />
          )}
        </Panel>
      ) : tab === 'Model & configuration' ? (
        <Panel title="Model configuration" subtitle="Versioned agent configuration">
          {asset.modelConfiguration.length ? (
            <Fields entries={asset.modelConfiguration} />
          ) : (
            <Empty title="No configuration available" />
          )}
        </Panel>
      ) : (
        <ReleaseTable items={relatedReleases} />
      )}
    </>
  )
}
