import { z } from 'zod'
export const categories = ['Agents', 'Prompts', 'Policies', 'Tools', 'Knowledge'] as const
export const fieldsSchema = z.array(z.tuple([z.string(), z.string()]))
export const documentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  pages: z.number().int().nonnegative(),
  excerpts: z.array(z.object({ label: z.string(), text: z.string() })),
})
export const assetSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.enum(categories),
  version: z.string(),
  useCase: z.string(),
  description: z.string(),
  location: z.string(),
  data: z.string(),
  status: z.enum(['Published', 'Superseded', 'Draft']),
  owner: z.string(),
  ownerRole: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  definitions: z.record(z.string(), z.string()),
  modelConfiguration: fieldsSchema,
  connection: fieldsSchema,
  documents: z.array(documentSchema),
})
export const manifestSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  version: z.string(),
  assetId: z.string().optional(),
})
export const releaseSchema = z.object({
  id: z.string(),
  agent: z.string(),
  status: z.enum(['Published', 'Superseded']),
  date: z.string(),
  change: z.string(),
  publishedBy: z.string(),
  runtime: z.string(),
  components: z.array(manifestSchema),
})
export const runSchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  useCase: z.string(),
  organisation: z.string(),
  assessment: z.string(),
  user: z.string(),
  status: z.enum(['Completed', 'Failed', 'Running']),
  components: z.number().int().nonnegative(),
  agentId: z.string(),
  releaseId: z.string(),
  promptVersion: z.string(),
  model: z.string(),
  application: z.string(),
  durationSeconds: z.number().nonnegative(),
  tokens: z.number().int().nonnegative(),
  piiStatus: z.string(),
  auditStatus: z.string(),
  timings: z.array(z.tuple([z.string(), z.number().nonnegative()])),
  guardrails: z.array(
    z.object({ name: z.string(), result: z.enum(['Passed', 'Failed', 'Pending']) }),
  ),
  results: z.array(
    z.object({
      component: z.string(),
      document: z.string(),
      recommendation: z.string(),
      confidence: z.number().min(0).max(1),
      result: z.string(),
    }),
  ),
})
export const overviewPeriodSchema = z.object({
  personalDataMasked: z.number().int().nonnegative(),
  agentRunsToday: z.number().int().nonnegative(),
  averageRunMinutes: z.number().nonnegative(),
  blockedRequests: z.number().int().nonnegative(),
  totalCost: z.number().nonnegative(),
  budget: z.number().positive(),
  maskedTrend: z.string(),
  runsTrend: z.string(),
  durationTrend: z.string(),
  activitySummary: z.string(),
  activity: z.array(z.object({ label: z.string(), runs: z.number().int().nonnegative() })),
  costs: z.array(
    z.object({ agentId: z.string(), label: z.string(), amount: z.number().nonnegative() }),
  ),
})
export const workspaceSchema = z.object({
  workspaceName: z.string(),
  environment: z.string(),
  systemStatus: z.string(),
  assets: z.array(assetSchema),
  releases: z.array(releaseSchema),
  runs: z.array(runSchema),
  overview: z.object({ '7': overviewPeriodSchema, '14': overviewPeriodSchema }),
})
export type Workspace = z.infer<typeof workspaceSchema>
export type Asset = z.infer<typeof assetSchema>
export type Category = (typeof categories)[number]
export type Release = z.infer<typeof releaseSchema>
