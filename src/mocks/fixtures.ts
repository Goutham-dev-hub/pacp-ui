export type Category = 'Agents' | 'Prompts' | 'Policies' | 'Tools' | 'Knowledge'
export interface Asset {
  id: string
  name: string
  category: Category
  version: string
  useCase: string
  description: string
  location: string
  data: string
}
export const categories: Category[] = ['Agents', 'Prompts', 'Policies', 'Tools', 'Knowledge']
export const assets: Asset[] = [
  {
    id: 'ag-uc1',
    name: 'Self Assessment Evaluation Agent',
    category: 'Agents',
    version: 'v3',
    useCase: 'uc1',
    description:
      'Evaluates an organisation’s self-assessment evidence against Praesidium standards, component by component.',
    location: 'Microsoft Foundry hosted agent',
    data: 'Framework and organisation evidence (masked)',
  },
  {
    id: 'ag-uc2',
    name: 'Accreditation Assessment Assistance Agent',
    category: 'Agents',
    version: 'v2',
    useCase: 'uc2',
    description:
      'Assists accreditation specialists with interviews, evidence reviews, and assessment comments.',
    location: 'Microsoft Foundry hosted agent',
    data: 'Assessment evidence and interview notes (masked)',
  },
  ...[
    'uc1-criterion-evaluator',
    'uc1-citation-checker',
    'uc2-interview-evaluator',
    'uc2-comment-drafter',
  ].map((name, i): Asset => ({
    id: ['pr-uc1-eval', 'pr-uc1-check', 'pr-uc2-eval', 'pr-uc2-comments'][i],
    name,
    category: 'Prompts',
    version: i === 0 ? 'v3' : 'v2',
    useCase: i < 2 ? 'uc1' : 'uc2',
    description: [
      'Reviews evidence against a single Praesidium component and returns a structured recommendation.',
      'Checks that assessment conclusions are supported by evidence citations.',
      'Evaluates interview evidence against accreditation standards.',
      'Drafts assessment comments grounded in the available evidence.',
    ][i],
    location: 'PACP registry',
    data: 'Not applicable',
  })),
  ...['pat-self-assessment-evaluation', 'pat-accreditation-assessment-assistance'].map(
    (name, i): Asset => ({
      id: `po-uc${i + 1}`,
      name,
      category: 'Policies',
      version: i === 0 ? 'v3' : 'v2',
      useCase: `uc${i + 1}`,
      description:
        'Defines model access, personal data masking, content checks, and output guardrails. Applied by the AI gateway and Policy and Guardrail Service on every call.',
      location: 'PACP registry',
      data: 'Not applicable',
    }),
  ),
  ...['pat-framework-reader', 'pat-evidence-reader', 'pat-results-writer'].map(
    (name, i): Asset => ({
      id: ['tl-fw', 'tl-ev', 'tl-wr'][i],
      name,
      category: 'Tools',
      version: 'v1',
      useCase: 'uc1, uc2',
      description: [
        'Retrieves the framework hierarchy through the PAT integration API.',
        'Reads organisation evidence for the requested assessment.',
        'Writes evaluated component results back to PAT.',
      ][i],
      location: 'PAT MCP server, through API Management',
      data: ['Framework hierarchy', 'Assessment evidence', 'Component assessment results'][i],
    }),
  ),
  ...[
    'Praesidium framework knowledge base',
    'Component context, curated from past reviews',
    'Assessment evidence index',
  ].map((name, i): Asset => ({
    id: ['kb-fw', 'kb-ctx', 'kb-ev'][i],
    name,
    category: 'Knowledge',
    version: ['v5', 'v6', 'n/a'][i],
    useCase: 'uc1, uc2',
    description: [
      'Standards, guidance, and golden examples for consistent assessment decisions.',
      'Curated component context from previous assessment reviews.',
      'Searchable evidence indexed for the current assessment.',
    ][i],
    location: 'Foundry IQ on Azure AI Search',
    data: 'Guidance and golden examples',
  })),
]
export const releases = [
  {
    id: 'REL-UC1-7',
    agent: 'ag-uc1',
    status: 'Published',
    date: '2026-11-28',
    change: 'Criterion evaluator prompt v3 with citation rules.',
  },
  {
    id: 'REL-UC1-6',
    agent: 'ag-uc1',
    status: 'Superseded',
    date: '2026-11-20',
    change: 'Citation checker prompt v2.',
  },
  {
    id: 'REL-UC2-4',
    agent: 'ag-uc2',
    status: 'Published',
    date: '2026-11-30',
    change: 'Agent v2 approved for pilot organisations (APR-101).',
  },
  {
    id: 'REL-UC2-3',
    agent: 'ag-uc2',
    status: 'Superseded',
    date: '2026-11-22',
    change: 'Pilot release, agent v1.',
  },
]
export const runs = Array.from({ length: 38 }, (_, i) => ({
  id: `RUN-${5120 - i}`,
  date: `2026-12-${i < 7 ? '05' : '04'}`,
  time: ['16:41', '14:40', '14:48', '10:34', '16:13', '09:13'][i % 6],
  useCase: i % 4 < 2 ? 'uc1' : 'uc2',
  organisation: [
    'Oakridge Children’s Home',
    'Northfield Scouts Council',
    'Sunrise Foster Network',
    'Brightpath Youth Services',
    'Lakeview Sports Academy',
    'Cedar Grove Day Programs',
    'Riverside Community Church',
  ][i % 7],
  assessment: `ASM-${2214 + i * 3}`,
  user: i % 4 < 2 ? 'pat:alewis' : 'pat:mfoster',
  status: 'Completed',
  components: [5, 12, 10, 16, 17, 7, 6, 23, 26][i % 9],
}))
export const documents = [
  { name: 'Praesidium Standards Handbook v5.pdf', type: 'Standards', pages: 84 },
  { name: 'Component Guidance Notes.pdf', type: 'Guidance', pages: 36 },
  { name: 'Golden Examples, Policies Standard 1.docx', type: 'Worked examples', pages: 18 },
]
export const timings = [
  ['Gateway authentication', 1],
  ['Pin versions & queue job', 2],
  ['Fetch framework & evidence', 7],
  ['Extract text & pages', 16],
  ['Detect language & mask PII', 7],
  ['Retrieve knowledge chunks', 5],
  ['Evaluate components', 52],
  ['Check citations', 11],
  ['Output checks & restore PII', 6],
  ['Write results to PAT', 5],
  ['Seal audit record', 1],
] as const
