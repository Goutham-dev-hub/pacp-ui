import { useState } from 'react'
import { useWorkspace } from './services/WorkspaceProvider'
import { Badge, Icon, Panel, downloadFile } from './components'
import { Heading } from './view'

const currency = (amount: number) =>
  amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export function Overview() {
  const { assets, releases, overview } = useWorkspace()
  const [range, setRange] = useState<'7' | '14'>('14')
  const period = overview[range]
  const budgetUsed = (period.totalCost / period.budget) * 100
  const maxRuns = Math.max(
    20,
    Math.ceil(Math.max(0, ...period.activity.map((d) => d.runs)) / 20) * 20,
  )
  const firstShare =
    period.totalCost > 0 ? ((period.costs[0]?.amount || 0) / period.totalCost) * 100 : 0
  const chartStops = period.costs.length
    ? period.costs
        .map((cost, i) => {
          const start =
            (period.costs.slice(0, i).reduce((sum, c) => sum + c.amount, 0) /
              Math.max(period.totalCost, 1)) *
            100
          const end = start + (cost.amount / Math.max(period.totalCost, 1)) * 100
          return `${['#3c7e96', '#8c9569', '#789cb9', '#aa936e'][i % 4]} ${start}% ${end}%`
        })
        .join(',')
    : '#edf2f5 0% 100%'
  const metrics = [
    [
      'Personal data masked',
      period.personalDataMasked.toLocaleString(),
      'Protected before AI reads it',
      'shield',
      period.maskedTrend,
    ],
    [
      'Agent runs today',
      String(period.agentRunsToday),
      `Across ${assets.filter((a) => a.category === 'Agents').length} agents`,
      'activity',
      period.runsTrend,
    ],
    [
      'Average run time',
      `${period.averageRunMinutes} min`,
      'From start to result',
      'clock',
      period.durationTrend,
    ],
    [
      'Blocked requests',
      String(period.blockedRequests),
      'Stopped by safety checks',
      'shield',
      'Protected',
    ],
    [
      'Operational cost',
      currency(period.totalCost),
      `of ${currency(period.budget)} budget`,
      'box',
      `${budgetUsed.toFixed(1)}% used`,
    ],
  ]
  return (
    <>
      <Heading
        title="Your AI, at a glance."
        description="A clear view of performance, protection, and everything in between."
      >
        <label className="select-button">
          <Icon name="clock" size={16} />
          <select
            aria-label="Dashboard period"
            value={range}
            onChange={(e) => setRange(e.target.value as '7' | '14')}
          >
            <option value="14">Last 14 days</option>
            <option value="7">Last 7 days</option>
          </select>
        </label>
        <button
          className="button"
          onClick={() =>
            downloadFile(
              'overview.csv',
              'Metric,Value\n' +
                metrics.map(([label, value]) => `"${label}","${value}"`).join('\n'),
            )
          }
        >
          <Icon name="download" size={16} />
          Export report
        </button>
      </Heading>
      <div className="overview-banner">
        <span className="banner-symbol">
          <Icon name="shield" size={25} />
        </span>
        <div>
          <strong>Confidence in every AI interaction.</strong>
          <span>Explore your agents, published policies, and active guardrails.</span>
        </div>
        <a href="#/policies">
          View policies
          <Icon name="arrow" size={16} />
        </a>
      </div>
      <div className="stats-grid">
        {metrics.map(([label, value, hint, icon, trend], i) => (
          <div className="stat-card" key={label}>
            <div className="stat-label">
              {label}
              <span className={`stat-icon tint-${i}`}>
                <Icon name={icon} size={17} />
              </span>
            </div>
            <strong>{value}</strong>
            <div className="stat-bottom">{hint}</div>
            <div className={`stat-trend ${i > 2 ? 'muted' : ''}`}>
              {trend}
              <span>{i < 3 ? ' vs. previous period' : ''}</span>
            </div>
            {i === 4 && (
              <div className="budget-track">
                <span style={{ width: `${Math.min(budgetUsed, 100)}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="charts-grid">
        <Panel
          title="Agent activity"
          subtitle="Daily runs across your production agents"
          action={
            <span className="chart-legend">
              <i />
              Agent runs
            </span>
          }
        >
          <div className="bar-chart">
            <div className="y-axis">
              {[4, 3, 2, 1, 0].map((n) => (
                <span key={n}>{(maxRuns * n) / 4}</span>
              ))}
            </div>
            <div className="plot">
              <div className="grid-lines">
                {[0, 1, 2, 3, 4].map((n) => (
                  <i key={n} />
                ))}
              </div>
              <div className="bars">
                {period.activity.map((day, i) => (
                  <div className="bar-column" key={`${day.label}-${i}`}>
                    <div
                      tabIndex={0}
                      aria-label={`${day.label}: ${day.runs} runs`}
                      className={`bar ${i === period.activity.length - 1 ? 'latest' : ''}`}
                      style={{ height: `${(day.runs / maxRuns) * 100}%` }}
                    >
                      <span className="bar-tooltip">{day.runs} runs</span>
                    </div>
                    <small>{day.label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="chart-summary">
            <span>
              <i className="health-dot" />
              {period.activitySummary}
            </span>
            <strong>
              {period.activity.at(-1)?.runs || 0} runs <span>on the latest day</span>
            </strong>
          </div>
        </Panel>
        <Panel title="Where your budget goes" subtitle="Operational cost by agent">
          <div className="donut-wrap">
            <div
              className="donut"
              role="img"
              aria-label={period.costs.map((c) => `${c.label}: ${currency(c.amount)}`).join(',')}
              style={{ background: `conic-gradient(${chartStops})` }}
            >
              <div>
                <small>Total spend</small>
                <strong>{currency(period.totalCost)}</strong>
                <span>{budgetUsed.toFixed(1)}% of budget</span>
              </div>
            </div>
          </div>
          <div className="cost-legend">
            {period.costs.map((cost, i) => (
              <div key={cost.agentId}>
                <i
                  className={`cost-dot cost-${i}`}
                  style={i > 1 ? { background: ['#789cb9', '#aa936e'][(i - 2) % 2] } : undefined}
                />
                <span>
                  {cost.label}
                  <small>
                    {(i === 0
                      ? firstShare
                      : period.totalCost > 0
                        ? (cost.amount / period.totalCost) * 100
                        : 0
                    ).toFixed(1)}
                    % of total spend
                  </small>
                </span>
                <strong>{currency(cost.amount)}</strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel
        title="Your production agents"
        subtitle="Inspect current configuration and published releases"
        action={
          <a className="text-link" href="#/agents">
            View all agents
            <Icon name="arrow" size={16} />
          </a>
        }
      >
        <div className="agent-overview">
          {assets
            .filter((a) => a.category === 'Agents')
            .map((a, i) => (
              <a href={`#/agents/${a.id}`} className="agent-overview-row" key={a.id}>
                <span className={`asset-icon ${i ? 'olive' : ''}`}>
                  <Icon name="agent" size={24} />
                </span>
                <div className="agent-name">
                  <strong>{a.name}</strong>
                  <small>
                    {a.useCase.toUpperCase()} · {a.location}
                  </small>
                </div>
                <Badge>{a.status}</Badge>
                <div className="agent-release">
                  <small>Current release</small>
                  <strong>
                    {releases.find((r) => r.agent === a.id && r.status === 'Published')?.id ||
                      'Not published'}
                  </strong>
                </div>
                <Icon name="arrow" size={18} />
              </a>
            ))}
        </div>
      </Panel>
    </>
  )
}
