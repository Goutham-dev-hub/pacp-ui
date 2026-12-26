import { assets, releases, runs, documents, timings } from './fixtures'
import { workspaceSchema, type Workspace } from '../services/contracts'

const excerpts = [
  'The organisation’s policies communicate zero tolerance for abuse. Each component is judged on its own evidence.',
  'The organisation has a policy prohibiting the abuse or mistreatment of consumers.',
  'The organisation regularly reviews all abuse prevention policies for relevance and utility.',
]
const models = [
  { id: 'model-reasoning', name: 'GPT-5.6 Terra (reasoning)', type: 'Model', version: 'v1' },
  {
    id: 'model-extraction',
    name: 'GPT-5.6 Luna (extraction and checks)',
    type: 'Model',
    version: 'v1',
  },
]
const definition = (name: string, policy: boolean) =>
  policy
    ? `use_case: ${name}\nowner: Accreditation Services\nrisk_class: high\nmodels:\n  reasoning: gpt-5.6-terra\n  extraction: gpt-5.6-luna\n  embeddings: text-embedding-3-large\npii:\n  mask: [person, email, phone, address, dob]\nguardrails:\n  prompt_attack_check: enabled\n  content_check: enabled\n  output_check: enabled`
    : `You review an organisation’s evidence against one Praesidium component.\n\nComponent: {component_id} {component_text}\nStandard: {standard_title}\nEvidence: {evidence}\n\nAssess each component on its own evidence.\nSupport every recommendation with a source citation.\nReturn a structured recommendation, confidence, and rationale.\nIf evidence is insufficient, state what additional documentation is needed.`
const activity = [41, 38, 52, 47, 12, 9, 55, 61, 58, 64, 49, 14, 11, 66].map((runs, i) => ({
  label: i < 8 ? `Nov ${i + 23}` : `Dec ${i - 7}`,
  runs,
}))
const period = (days: 7 | 14) => ({
  personalDataMasked: days === 7 ? 1842 : 3766,
  agentRunsToday: 66,
  averageRunMinutes: 4.8,
  blockedRequests: days === 7 ? 1 : 3,
  totalCost: days === 7 ? 1385.2 : 2752.65,
  budget: 4000,
  maskedTrend: '+12.8%',
  runsTrend: '+8.2%',
  durationTrend: '−6.4%',
  activitySummary: 'Activity is trending upward',
  activity: activity.slice(-days),
  costs: [
    {
      agentId: 'ag-uc1',
      label: 'Self Assessment Evaluation',
      amount: days === 7 ? 926.7 : 1840.25,
    },
    { agentId: 'ag-uc2', label: 'Accreditation Assessment', amount: days === 7 ? 458.5 : 912.4 },
  ],
})
export const mockWorkspace: Workspace = workspaceSchema.parse({
  workspaceName: 'Praesidium workspace',
  environment: 'Local development',
  systemStatus: 'All systems operational',
  assets: assets.map((a) => ({
    ...a,
    status: 'Published',
    owner: 'Dana Moreno',
    ownerRole: 'Administrator',
    createdAt: '2026-08-14',
    updatedAt: '2026-11-28',
    definitions:
      a.category === 'Prompts' || a.category === 'Policies'
        ? {
            [a.version]: definition(a.name, a.category === 'Policies'),
            ...(a.version !== 'v1'
              ? {
                  v1: `# Historical v1 definition (mock)\n${definition(a.name, a.category === 'Policies')}`,
                }
              : {}),
          }
        : {},
    modelConfiguration:
      a.category === 'Agents'
        ? [
            ['Framework', 'Microsoft Agent Framework (Python)'],
            ['Reasoning', 'GPT-5.6 Terra'],
            ['Extraction and checks', 'GPT-5.6 Luna'],
            ['Embeddings', 'text-embedding-3-large'],
            ['Hosting', 'Microsoft Foundry'],
            ['Data protection', 'Personal data masked before model access'],
          ]
        : [],
    connection:
      a.category === 'Tools'
        ? [
            ['Connection', 'PAT MCP server v1.3'],
            [
              'Operation',
              a.id === 'tl-fw'
                ? 'get_framework'
                : a.id === 'tl-ev'
                  ? 'get_evidence'
                  : 'write_results',
            ],
            ['Endpoint (example)', 'https://pacp-gateway.example.net/mcp/pat/v1'],
            ['Protocol', 'MCP over HTTPS'],
            ['Runs on', 'Azure Container Apps · Private network'],
            ['Authentication', 'Agent managed identity with Entra token checks'],
            ['Catalogue', 'Azure API Center via API Management'],
          ]
        : [],
    documents:
      a.category === 'Knowledge'
        ? documents.map((d, i) => ({
            ...d,
            id: `${a.id}-doc-${i + 1}`,
            excerpts: excerpts.map((text, j) => ({
              label: `Chunk ${j + 1} · Page ${12 + j} · Policies, Standard 1`,
              text,
            })),
          }))
        : [],
  })),
  releases: releases.map((r) => ({
    ...r,
    publishedBy: 'Dana Moreno',
    runtime: 'Microsoft Foundry',
    components: [
      ...assets
        .filter((a) => a.id !== 'kb-ev' && a.useCase.includes(r.agent === 'ag-uc1' ? 'uc1' : 'uc2'))
        .map((a) => ({
          id: a.id,
          assetId: a.id,
          name: a.name,
          type: a.category,
          version: r.status === 'Superseded' && a.version === 'v3' ? 'v2' : a.version,
        })),
      ...models,
    ],
  })),
  runs: runs.map((r) => ({
    ...r,
    agentId: `ag-${r.useCase}`,
    releaseId: r.useCase === 'uc1' ? 'REL-UC1-7' : 'REL-UC2-4',
    promptVersion: r.useCase === 'uc1' ? 'v3' : 'v2',
    model: 'GPT-5.6 Terra · US',
    application: 'PAT',
    durationSeconds: 113,
    tokens: 36904,
    piiStatus: 'Masked before model access',
    auditStatus: 'Sealed',
    timings,
    guardrails: [
      'Prompt attack check',
      'Content check',
      'Personal data masking',
      'Citation verification',
      'Output check before PAT',
      'Audit record integrity',
    ].map((name) => ({ name, result: 'Passed' })),
    results: Array.from({ length: r.components }, (_, i) => ({
      component: `P${i + 1}`,
      document: [
        'Compliance_Monitoring.pdf',
        'Consumer_Peer_Abuse_Policy.pdf',
        'Policy_Review_Procedure.pdf',
        'Board_Review_Minutes.pdf',
        'Employee_Handbook.pdf',
      ][i % 5],
      recommendation: i % 4 === 0 ? 'Doesn’t meet criteria' : 'Meets criteria',
      confidence: 0.88,
      result: 'Saved to PAT',
    })),
  })),
  overview: { '7': period(7), '14': period(14) },
})
