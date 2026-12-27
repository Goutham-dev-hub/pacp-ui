import { test, expect } from '@playwright/test'
import { loginLocal, filterChoice, filterText } from './helpers'

test.beforeEach(async ({ page }) => {
  await loginLocal(page)
})

test('header and thin footer stay visible while only the content pane scrolls', async ({
  page,
}) => {
  await expect(page.locator('.sidebar .nav-label')).toHaveCount(0)
  const headerBefore = await page.locator('.topbar').boundingBox()
  const footerBefore = await page.locator('.app-footer').boundingBox()
  expect(footerBefore?.height).toBe(32)
  expect((footerBefore?.y || 0) + (footerBefore?.height || 0)).toBe(1000)
  await page.locator('.content-scroll').evaluate((node) => {
    node.scrollTop = node.scrollHeight
  })
  await expect
    .poll(() => page.locator('.content-scroll').evaluate((node) => node.scrollTop))
    .toBeGreaterThan(100)
  expect(await page.locator('.topbar').boundingBox()).toEqual(headerBefore)
  expect(await page.locator('.app-footer').boundingBox()).toEqual(footerBefore)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByRole('navigation').getByRole('link', { name: 'Runs & audit' }).click()
  await expect(page.getByRole('heading', { name: 'Every run tells a story.' })).toBeVisible()
  await expect
    .poll(() => page.locator('.content-scroll').evaluate((node) => node.scrollTop))
    .toBe(0)
  await page.screenshot({ path: 'artifacts/sidebar-fixed-frame.png' })
})

test('table header filters combine, clear, and sort without separate filter boxes', async ({
  page,
}) => {
  await page.goto('/#/catalogue')
  await expect(page.locator('.table-toolbar')).toHaveCount(0)
  await expect(page.locator('.filter-select')).toHaveCount(0)
  await filterChoice(page, 'Type', 'Prompts')
  await expect(page.locator('tbody tr')).toHaveCount(4)
  await filterChoice(page, 'Use case', 'UC2')
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await filterText(page, 'Asset name', 'comment')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody')).toContainText('uc2-comment-drafter')
  await page.getByRole('button', { name: 'Clear filters (3)', exact: true }).click()
  await expect(page.locator('.table-result-summary')).toContainText('of 14 assets')
  await page.getByRole('button', { name: 'Sort by Asset name', exact: true }).click()
  await expect(page.getByRole('columnheader').first()).toHaveAttribute('aria-sort', 'ascending')
  await page.getByRole('button', { name: 'Filter Asset name', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Filter Asset name' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Filter Asset name', exact: true })).toBeFocused()
})

test('numeric header filters reset pagination and exported runs match filtered rows', async ({
  page,
}) => {
  await page.goto('/#/runs')
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText('Page 2 of 4')).toBeVisible()
  await page.getByRole('button', { name: 'Filter Components', exact: true }).click()
  const menu = page.getByRole('dialog', { name: 'Filter Components', exact: true })
  await menu.getByRole('spinbutton', { name: 'Minimum Components' }).fill('20')
  await menu.getByRole('spinbutton', { name: 'Maximum Components' }).fill('26')
  await menu.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.getByText('Page 1 of 1')).toBeVisible()
  const values = await page.locator('tbody tr td:nth-child(6)').allTextContents()
  expect(values.length).toBeGreaterThan(0)
  expect(values.every((v) => Number(v) >= 20 && Number(v) <= 26)).toBeTruthy()
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export runs' }).click()
  const file = await downloaded
  const stream = await file.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk))
  const lines = Buffer.concat(chunks).toString('utf8').trim().split('\n')
  expect(lines).toHaveLength(values.length + 1)
  await page.getByRole('button', { name: 'Filter Components', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Clear filter', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.getByText('Page 1 of 4')).toBeVisible()
})

test('shared filtering applies to release history, manifests, and component results', async ({
  page,
}) => {
  await page.goto('/#/releases')
  await filterChoice(page, 'Status', 'Superseded')
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await page.goto('/#/releases/REL-UC1-7')
  await filterChoice(page, 'Type', 'Model')
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await page.goto('/#/runs/RUN-5120')
  await page.getByRole('button', { name: 'Component results', exact: true }).click()
  await filterChoice(page, 'AI recommendation', 'Meets criteria')
  await expect(page.locator('tbody tr')).toHaveCount(3)
})

test('mobile keeps the frame fixed and column filter menus inside the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/agents')
  await page.getByRole('button', { name: 'Filter Asset name', exact: true }).click()
  const menu = page.getByRole('dialog', { name: 'Filter Asset name' })
  const bounds = await menu.boundingBox()
  expect(bounds?.x).toBeGreaterThanOrEqual(0)
  expect((bounds?.x || 0) + (bounds?.width || 0)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: 'artifacts/table-header-filter-mobile.png' })
  await menu.getByRole('button', { name: 'Done', exact: true }).click()
  const footer = await page.locator('.app-footer').boundingBox()
  expect(footer?.height).toBe(30)
  expect((footer?.y || 0) + (footer?.height || 0)).toBe(844)
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
  ).toBeTruthy()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})
