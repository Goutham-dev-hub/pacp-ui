import { test, expect } from '@playwright/test'
import { loginLocal } from './helpers'
test.beforeEach(async ({ page }) => {
  await loginLocal(page)
})

test('all primary screens render without runtime errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const [route, heading] of [
    ['overview', 'Your AI, at a glance.'],
    ['catalogue', 'Asset catalogue'],
    ['agents', 'Agents'],
    ['prompts', 'Prompts'],
    ['policies', 'Policies'],
    ['tools', 'Tools'],
    ['knowledge', 'Knowledge'],
    ['releases', 'Ship with confidence.'],
    ['evaluation', 'Built to earn your trust.'],
    ['runs', 'Every run tells a story.'],
  ]) {
    await page.goto(`/#/${route}`)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBeTruthy()
  }
  expect(errors).toEqual([])
})

test('catalogue search, use-case filters, asset details and document navigation', async ({
  page,
}) => {
  await page.goto('/#/catalogue')
  await page.getByRole('textbox', { name: 'Search assets' }).fill('criterion')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('link', { name: 'View uc1-criterion-evaluator', exact: true }).click()
  await page.getByRole('button', { name: 'Prompt', exact: true }).click()
  await expect(page.locator('pre')).toContainText('Component: {component_id}')
  await page.getByRole('combobox', { name: 'Asset version' }).selectOption('v1')
  await expect(page.getByText('Historical version preview.', { exact: false })).toBeVisible()
  await page.goto('/#/agents')
  await page.getByRole('combobox', { name: 'Filter by use case' }).selectOption('uc2')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody')).toContainText('Accreditation')
  await page.goto('/#/knowledge/kb-fw')
  await page.getByRole('button', { name: 'Documents', exact: true }).click()
  await page.getByRole('button', { name: /Praesidium Standards Handbook/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Praesidium Standards Handbook v5.pdf' }),
  ).toBeVisible()
  await expect(page.locator('blockquote')).toHaveCount(3)
  await page.getByRole('button', { name: 'All documents' }).click()
  await expect(page.getByRole('heading', { name: 'Source documents' })).toBeVisible()
})

test('run filters, pagination, execution details, and export', async ({ page }) => {
  await page.goto('/#/runs')
  await expect(page.locator('tbody tr')).toHaveCount(10)
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText('Page 2 of 4')).toBeVisible()
  await page.getByRole('textbox', { name: 'Search runs' }).fill('RUN-5120')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('link', { name: 'RUN-5120', exact: true }).click()
  await page.getByRole('button', { name: 'Execution timeline', exact: true }).click()
  await expect(page.locator('.timeline-row')).toHaveCount(11)
  await page.getByRole('button', { name: 'Guardrail checks', exact: true }).click()
  await expect(page.getByText('Passed', { exact: true })).toHaveCount(6)
  await page.getByRole('button', { name: 'Component results', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(5)
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export audit' }).click()
  expect((await downloadPromise).suggestedFilename()).toBe('RUN-5120.json')
  await page.goto('/#/runs')
  await page.getByRole('combobox', { name: 'Run status' }).selectOption('Failed')
  await expect(page.getByRole('heading', { name: 'No results found' })).toBeVisible()
})

test('release manifests navigate to assets and export', async ({ page }) => {
  await page.goto('/#/releases/REL-UC1-7')
  await expect(page.getByRole('heading', { name: 'Pinned components' })).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(11)
  await page.getByRole('button', { name: 'History', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export manifest' }).click()
  expect((await downloadPromise).suggestedFilename()).toBe('REL-UC1-7.json')
  await page.getByRole('button', { name: 'Manifest', exact: true }).click()
  await page.getByRole('link', { name: 'pat-framework-reader', exact: true }).click()
  await page.getByRole('button', { name: 'Connection', exact: true }).click()
  await expect(page.getByText('MCP over HTTPS')).toBeVisible()
})

test('workspace search and mobile navigation work without page overflow', async ({ page }) => {
  await page.goto('/#/overview')
  await page.getByRole('textbox', { name: 'Search workspace assets' }).fill('citation')
  await page.locator('.search-results').getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'uc1-citation-checker' })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/overview')
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Runs & audit' }).click()
  await expect(page.getByRole('heading', { name: 'Every run tells a story.' })).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy()
  await page.goto('/#/overview')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy()
  await page.screenshot({ path: 'artifacts/overview-mobile.png', fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1050 })
  await page.screenshot({ path: 'artifacts/overview-desktop.png', fullPage: true })
})
