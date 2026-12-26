import { useState } from 'react'
import type { Release } from './data'
import { useWorkspace } from './services/WorkspaceProvider'
import { Badge, Empty, Fields, Icon, Panel, downloadFile } from './components'
import { Heading, Tabs, icons } from './view'

export function ReleaseTable({ items }: { items?: Release[] }) {
  const { releases } = useWorkspace()
  const rows = items || releases
  return (
    <Panel title="Release history" subtitle="A traceable record of every published change">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Release</th>
              <th>Status</th>
              <th>Published</th>
              <th>Published by</th>
              <th>What changed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <a className="text-link" href={`#/releases/${r.id}`}>
                    {r.id}
                  </a>
                  <small className="cell-small">{r.agent}</small>
                </td>
                <td>
                  <Badge>{r.status}</Badge>
                </td>
                <td className="nowrap">{r.date}</td>
                <td>{r.publishedBy}</td>
                <td>{r.change}</td>
                <td>
                  <a className="row-arrow" href={`#/releases/${r.id}`} aria-label={`View ${r.id}`}>
                    <Icon name="arrow" size={16} />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <Empty title="No releases" message="No release history is available yet." />}
    </Panel>
  )
}
export function Releases({ id }: { id?: string }) {
  const { assets, releases } = useWorkspace()
  const [tab, setTab] = useState('Manifest')
  const release = releases.find((r) => r.id === id)
  if (id && !release)
    return (
      <>
        <a className="back-link" href="#/releases">
          Back to releases
        </a>
        <Empty title="Release not found" />
      </>
    )
  if (release)
    return (
      <>
        <a className="back-link" href="#/releases">
          <Icon name="back" size={16} />
          Back to releases
        </a>
        <Heading eyebrow="RELEASE MANAGEMENT" title={release.id} description={release.change}>
          <Badge>{release.status}</Badge>
          <button
            className="button"
            onClick={() =>
              downloadFile(
                `${release.id}.json`,
                JSON.stringify(release, null, 2),
                'application/json',
              )
            }
          >
            <Icon name="download" size={16} />
            Export manifest
          </button>
        </Heading>
        <div className="release-summary">
          <span>
            <small>Agent</small>
            <a href={`#/agents/${release.agent}`}>
              {assets.find((a) => a.id === release.agent)?.name || release.agent}
            </a>
          </span>
          <span>
            <small>Published by</small>
            {release.publishedBy}
          </span>
          <span>
            <small>Published on</small>
            {release.date}
          </span>
          <span>
            <small>Runtime</small>
            {release.runtime}
          </span>
        </div>
        <Tabs tabs={['Manifest', 'History']} active={tab} onChange={setTab} />
        {tab === 'History' ? (
          <ReleaseTable items={releases.filter((r) => r.agent === release.agent)} />
        ) : (
          <Panel title="Pinned components" subtitle="Asset versions pinned in this release">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Type</th>
                    <th>Pinned version</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {release.components.map((c) => {
                    const asset = assets.find((a) => a.id === c.assetId)
                    return (
                      <tr key={c.id}>
                        <td>
                          {asset ? (
                            <a
                              className="asset-cell"
                              href={`#/${asset.category.toLowerCase()}/${asset.id}`}
                            >
                              <span className="small-asset-icon">
                                <Icon name={icons[asset.category]} size={18} />
                              </span>
                              <strong>{c.name}</strong>
                            </a>
                          ) : (
                            <span className="asset-cell">
                              <span className="small-asset-icon">
                                <Icon name="box" size={18} />
                              </span>
                              <strong>{c.name}</strong>
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="type-pill">{c.type}</span>
                        </td>
                        <td>
                          <span className="version">{c.version}</span>
                        </td>
                        <td>
                          <Badge>Version pinned</Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </>
    )
  return (
    <>
      <Heading
        eyebrow="RELEASE MANAGEMENT"
        title="Ship with confidence."
        description="Versioned assets. Approved releases. A complete history of what changed."
      />
      <div className="release-cards">
        {releases
          .filter((r) => r.status === 'Published')
          .map((r) => (
            <a className="release-card" href={`#/releases/${r.id}`} key={r.id}>
              <div className="release-card-top">
                <span className="asset-icon">
                  <Icon name="rocket" size={24} />
                </span>
                <Badge>{r.status}</Badge>
              </div>
              <small>CURRENT PRODUCTION RELEASE</small>
              <h2>{assets.find((a) => a.id === r.agent)?.name || r.agent}</h2>
              <div className="release-id">
                {r.id}
                <Icon name="arrow" size={19} />
              </div>
              <div className="release-card-meta">
                <span>
                  <Icon name="clock" size={15} />
                  {r.date}
                </span>
                <span>{r.components.length} assets pinned</span>
                <span>{r.runtime}</span>
              </div>
            </a>
          ))}
      </div>
      <ReleaseTable />
    </>
  )
}
export function Runs({ id }: { id?: string }) {
  const { runs, assets } = useWorkspace()
  const [query, setQuery] = useState('')
  const [useCase, setUseCase] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(0)
  const [tab, setTab] = useState('Overview')
  const filtered = runs.filter(
    (r) =>
      (useCase === 'all' || r.useCase === useCase) &&
      (status === 'all' || r.status === status) &&
      `${r.id} ${r.organisation} ${r.assessment}`.toLowerCase().includes(query.toLowerCase()),
  )
  const run = runs.find((r) => r.id === id)
  const exportRuns = () =>
    downloadFile(
      'agent-runs.csv',
      'Run,Date,Use case,Organisation,Assessment,Status\n' +
        filtered
          .map((r) =>
            [r.id, r.date, r.useCase, r.organisation, r.assessment, r.status]
              .map((v) => `"${v.replaceAll('"', '""')}"`)
              .join(','),
          )
          .join('\n'),
    )
  if (id && !run)
    return (
      <>
        <a className="back-link" href="#/runs">
          Back to runs
        </a>
        <Empty title="Run not found" />
      </>
    )
  if (run) {
    const timings = run.timings
    const timelineTotal = Math.max(
      1,
      timings.reduce((total, t) => total + t[1], 0),
    )
    const allPassed =
      run.guardrails.length > 0 && run.guardrails.every((c) => c.result === 'Passed')
    return (
      <>
        <a className="back-link" href="#/runs">
          <Icon name="back" size={16} />
          Back to runs & audit
        </a>
        <Heading
          eyebrow="RUN EXPLORER"
          title={run.id}
          description={`${run.organisation} · ${run.assessment}`}
        >
          <Badge
            tone={
              run.status === 'Failed' ? 'danger' : run.status === 'Running' ? 'neutral' : undefined
            }
          >
            {run.status}
          </Badge>
          <button
            className="button"
            onClick={() =>
              downloadFile(`${run.id}.json`, JSON.stringify(run, null, 2), 'application/json')
            }
          >
            <Icon name="download" size={16} />
            Export audit
          </button>
        </Heading>
        <div className="run-metrics">
          {[
            ['Duration', `${(run.durationSeconds / 60).toFixed(1)} min`],
            ['Tokens used', run.tokens.toLocaleString()],
            ['Components', String(run.components)],
            ['Guardrails', allPassed ? 'All passed' : 'Review checks'],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
        <Tabs
          tabs={['Overview', 'Execution timeline', 'Guardrail checks', 'Component results']}
          active={tab}
          onChange={setTab}
        />
        {tab === 'Overview' ? (
          <div className="detail-grid">
            <Panel title="Who and what">
              <Fields
                entries={[
                  [
                    'Agent',
                    <a className="text-link" href={`#/agents/${run.agentId}`}>
                      {assets.find((a) => a.id === run.agentId)?.name || run.agentId}
                    </a>,
                  ],
                  ['Application', run.application],
                  ['Organisation', run.organisation],
                  ['Assessment', run.assessment],
                  ['Started by', run.user],
                  ['Started at', `${run.date} ${run.time}`],
                ]}
              />
            </Panel>
            <Panel title="Pinned versions">
              <Fields
                entries={[
                  [
                    'Release',
                    <a className="text-link" href={`#/releases/${run.releaseId}`}>
                      {run.releaseId}
                    </a>,
                  ],
                  ['Prompt version', run.promptVersion],
                  ['Model', run.model],
                  ['Personal data', run.piiStatus],
                  ['Audit record', <Badge>{run.auditStatus}</Badge>],
                ]}
              />
            </Panel>
          </div>
        ) : tab === 'Execution timeline' ? (
          <Panel
            title="Execution timeline"
            subtitle="From gateway authentication to a sealed audit record"
          >
            <div className="timeline">
              {timings.map(([name, seconds], i) => (
                <div className="timeline-row" key={`${name}-${i}`}>
                  <span className="timeline-number">{String(i + 1).padStart(2, '0')}</span>
                  <span>{name}</span>
                  <div className="timing-track">
                    <i
                      style={{
                        marginLeft: `${(timings.slice(0, i).reduce((n, t) => n + t[1], 0) / timelineTotal) * 100}%`,
                        width: `${Math.max((seconds / timelineTotal) * 100, 1)}%`,
                      }}
                    />
                  </div>
                  <strong>{seconds}s</strong>
                </div>
              ))}
            </div>
            {!timings.length && <Empty title="No execution timings" />}
          </Panel>
        ) : tab === 'Guardrail checks' ? (
          <Panel
            title="Safety at every step"
            subtitle="Input, content, and output controls for this run"
          >
            <div className="guardrail-list">
              {run.guardrails.map((check) => (
                <div key={check.name}>
                  <span className="guardrail-icon">
                    <Icon name="shield" />
                  </span>
                  <div>
                    <strong>{check.name}</strong>
                    <small>Enforced by the published use-case policy</small>
                  </div>
                  <Badge
                    tone={
                      check.result === 'Failed'
                        ? 'danger'
                        : check.result === 'Pending'
                          ? 'neutral'
                          : undefined
                    }
                  >
                    {check.result}
                  </Badge>
                </div>
              ))}
            </div>
            {!run.guardrails.length && <Empty title="No checks available" />}
          </Panel>
        ) : (
          <Panel
            title="Component results"
            subtitle="Evidence-based recommendations and stored outcomes"
          >
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Evidence document</th>
                    <th>AI recommendation</th>
                    <th>Confidence</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {run.results.map((result, i) => (
                    <tr key={`${result.component}-${i}`}>
                      <td>
                        <span className="version">{result.component}</span>
                      </td>
                      <td>{result.document}</td>
                      <td>
                        <Badge>{result.recommendation}</Badge>
                      </td>
                      <td>{Math.round(result.confidence * 100)}%</td>
                      <td>{result.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!run.results.length && <Empty title="No component results" />}
          </Panel>
        )}
      </>
    )
  }
  const completed = runs.filter((r) => r.status === 'Completed').length
  const average = runs.length
    ? runs.reduce((sum, r) => sum + r.durationSeconds, 0) / runs.length / 60
    : 0
  const auditCoverage = runs.length
    ? Math.round((runs.filter((r) => r.auditStatus === 'Sealed').length / runs.length) * 100)
    : 0
  return (
    <>
      <Heading
        eyebrow="OBSERVABILITY"
        title="Every run tells a story."
        description="Follow the evidence, inspect decisions, and understand every AI interaction."
      >
        <button className="button" onClick={exportRuns}>
          <Icon name="download" size={16} />
          Export runs
        </button>
      </Heading>
      <div className="mini-stat-grid">
        {[
          ['Total runs', String(runs.length), 'activity'],
          ['Completed', String(completed), 'check'],
          ['Average duration', `${average.toFixed(1)} min`, 'clock'],
          ['Audit coverage', `${auditCoverage}%`, 'shield'],
        ].map(([k, v, icon]) => (
          <div key={k}>
            <span
              className={`mini-stat-icon ${icon === 'check' || icon === 'shield' ? 'green' : ''}`}
            >
              <Icon name={icon} />
            </span>
            <span>
              <small>{k}</small>
              <strong>{v}</strong>
            </span>
          </div>
        ))}
      </div>
      <Panel>
        <div className="table-toolbar">
          <div className="search-input">
            <Icon name="search" size={17} />
            <input
              aria-label="Search runs"
              placeholder="Search run, organisation, assessment…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
            />
          </div>
          <select
            className="filter-select"
            aria-label="Run use case"
            value={useCase}
            onChange={(e) => {
              setUseCase(e.target.value)
              setPage(0)
            }}
          >
            <option value="all">All use cases</option>
            {[...new Set(runs.map((r) => r.useCase))].map((c) => (
              <option key={c} value={c}>
                {c.toUpperCase()}
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            aria-label="Run status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(0)
            }}
          >
            <option value="all">All statuses</option>
            <option>Completed</option>
            <option>Failed</option>
            <option>Running</option>
          </select>
          <span className="result-count">{filtered.length} runs</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Run / started</th>
                <th>Organisation</th>
                <th>Use case</th>
                <th>Assessment</th>
                <th>Status</th>
                <th>Components</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.slice(page * 10, page * 10 + 10).map((r) => (
                <tr key={r.id}>
                  <td>
                    <a className="text-link" href={`#/runs/${r.id}`}>
                      {r.id}
                    </a>
                    <small className="cell-small">
                      {r.date} · {r.time}
                    </small>
                  </td>
                  <td>
                    <strong className="table-strong">{r.organisation}</strong>
                    <small className="cell-small">{r.user}</small>
                  </td>
                  <td>
                    <span className="type-pill">{r.useCase.toUpperCase()}</span>
                  </td>
                  <td>{r.assessment}</td>
                  <td>
                    <Badge
                      tone={
                        r.status === 'Failed'
                          ? 'danger'
                          : r.status === 'Running'
                            ? 'neutral'
                            : undefined
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td>{r.components}</td>
                  <td>
                    <a className="row-arrow" aria-label={`Inspect ${r.id}`} href={`#/runs/${r.id}`}>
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
            {filtered.length ? page * 10 + 1 : 0}–{Math.min(page * 10 + 10, filtered.length)} of{' '}
            {filtered.length} runs
          </span>
          <div className="pagination">
            <button
              className="icon-button"
              aria-label="Previous page"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              <Icon name="back" size={16} />
            </button>
            <span>
              Page {page + 1} of {Math.max(1, Math.ceil(filtered.length / 10))}
            </span>
            <button
              className="icon-button"
              aria-label="Next page"
              disabled={(page + 1) * 10 >= filtered.length}
              onClick={() => setPage(page + 1)}
            >
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
      </Panel>
    </>
  )
}
export function Evaluation() {
  const { assets } = useWorkspace()
  return (
    <>
      <Heading
        eyebrow="QUALITY & ASSURANCE"
        title="Built to earn your trust."
        description="Review evaluation readiness alongside the evidence from your production runs."
      />
      <div className="preview-note">
        <Icon name="shield" />
        <div>
          <strong>Evaluation workspace preview</strong>
          <p>
            This view connects your agents and configuration with run evidence. Dedicated evaluation
            workflows are not yet connected.
          </p>
        </div>
        <Badge tone="neutral">Preview</Badge>
      </div>
      <div className="release-cards">
        {assets
          .filter((a) => a.category === 'Agents')
          .map((a) => (
            <Panel key={a.id} title={a.name}>
              <div className="evaluation-body">
                <span className="asset-icon">
                  <Icon name="shield" size={26} />
                </span>
                <h3>Review configuration</h3>
                <p>Inspect the agent’s versioned prompts, policies, and knowledge sources.</p>
                <div className="evaluation-links">
                  <a className="button" href={`#/agents/${a.id}`}>
                    Inspect configuration
                    <Icon name="arrow" size={16} />
                  </a>
                  <a className="text-link" href="#/runs">
                    Review run evidence
                  </a>
                </div>
              </div>
            </Panel>
          ))}
      </div>
    </>
  )
}
