import { test, expect } from '@playwright/test'
import { loginLocal } from './helpers'

test.beforeEach(async ({ page }) => {
  await loginLocal(page)
})

test('sidebar rail and catalogue menu toggle independently and survive reload', async ({
  page,
}) => {
  const sidebar = page.locator('#workspace-sidebar')
  const catalogue = page.locator('#catalogue-subnav')
  await page.getByRole('button', { name: 'Collapse asset catalogue menu' }).click()
  await expect(catalogue).toBeHidden()
  await page.getByRole('button', { name: 'Expand asset catalogue menu' }).click()
  await expect(catalogue).toBeVisible()
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await expect(sidebar).toHaveCSS('width', '64px')
  await expect(page.locator('.sidebar .sidebar-view-toggle')).toHaveAttribute(
    'aria-label',
    'Expand sidebar',
  )
  await expect(page.locator('.sidebar-edge-toggle')).toHaveCount(0)
  await expect(page.locator('.topbar .sidebar-view-toggle')).toHaveCount(0)
  await expect(page.locator('.main-shell')).toHaveCSS('margin-left', '64px')
  await page.getByRole('navigation').getByRole('link', { name: 'Agents', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Agents', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Collapse asset catalogue menu' }).click()
  await page.reload()
  await expect(sidebar).toHaveCSS('width', '64px')
  await expect(catalogue).toBeHidden()
  await page.getByRole('button', { name: 'Expand sidebar', exact: true }).click()
  await expect(sidebar).toHaveCSS('width', '224px')
  await expect(catalogue).toBeHidden()
  await page.getByRole('button', { name: 'Expand asset catalogue menu' }).click()
  await expect(catalogue).toBeVisible()
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await expect(sidebar).toHaveCSS('width', '64px')
  await page.screenshot({ path: 'artifacts/sidebar-collapsed.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})

test('account and preview flag are in the header and detail spacing uses the viewport efficiently', async ({
  page,
}) => {
  await expect(page.locator('.topbar .account-name')).toHaveText('Local Developer')
  await expect(page.locator('.topbar .preview-flag')).toHaveText('Preview')
  await expect(page.locator('.topbar h1')).toHaveText('Your AI, at a glance.')
  await expect(page.locator('.content h1')).toHaveCount(0)
  await expect(page.locator('.sidebar .workspace')).toHaveCount(0)
  await expect(page.locator('.sidebar .health')).toHaveCount(0)
  await expect(page.locator('.sidebar .profile')).toHaveCount(0)
  await page.getByRole('button', { name: 'Account: Local Developer' }).click()
  await expect(page.getByRole('region', { name: 'Account details' })).toContainText(
    'developer@controlplane.local',
  )
  await page.keyboard.press('Escape')
  await expect(page.getByRole('region', { name: 'Account details' })).toHaveCount(0)
  await page.goto('/#/agents/ag-uc2')
  await expect(page.locator('.topbar h1')).toHaveText('Accreditation Assessment Assistance Agent')
  await expect(page.getByRole('heading', { name: 'About this asset' })).toBeVisible()
  const cards = await page.locator('.detail-grid').boundingBox()
  expect(cards?.y).toBeLessThan(300)
  await page.screenshot({ path: 'artifacts/agent-detail-efficient.png', fullPage: true })
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await expect(page.locator('#workspace-sidebar')).toHaveCSS('width', '64px')
  const toggle = await page.locator('.sidebar-view-toggle').boundingBox()
  const sidebar = await page.locator('#workspace-sidebar').boundingBox()
  expect(toggle?.x).toBeGreaterThanOrEqual(sidebar?.x || 0)
  expect((toggle?.x || 0) + (toggle?.width || 0)).toBeLessThanOrEqual(
    (sidebar?.x || 0) + (sidebar?.width || 0),
  )
  await page.screenshot({ path: 'artifacts/agent-detail-rail.png', fullPage: true })
})

test('page title and section label move into the fixed header without duplicate headings', async ({
  page,
}) => {
  await page.goto('/#/knowledge')
  await expect(page.locator('.topbar h1')).toHaveText('Knowledge')
  await expect(page.locator('.topbar .eyebrow')).toHaveText('ASSET MANAGEMENT')
  await expect(page.locator('.content h1')).toHaveCount(0)
  await expect(page.locator('.content .eyebrow')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(page.locator('.content .page-heading')).toContainText(
    'knowledge that power your AI workflows',
  )
  await page.screenshot({ path: 'artifacts/knowledge-header-title.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.main-shell')).toHaveCSS('margin-left', '0px')
  await expect(page.locator('.topbar h1')).toBeVisible()
  await expect(page.locator('.account-name')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await page.screenshot({ path: 'artifacts/knowledge-header-title-mobile.png' })
})

test('geometric background continues across the seam below the content layer', async ({ page }) => {
  await page.goto('/#/agents')
  const sidebarGeometry = page.locator('.sidebar-decoration .geometric-accent')
  const contentGeometry = page.locator('.content-background .geometric-accent')
  await expect(contentGeometry).toBeVisible()
  const sidebarBounds = await sidebarGeometry.boundingBox()
  const contentBounds = await contentGeometry.boundingBox()
  expect(Math.abs((sidebarBounds?.x || 0) - (contentBounds?.x || 0))).toBeLessThan(1)
  expect(Math.abs((sidebarBounds?.y || 0) - (contentBounds?.y || 0))).toBeLessThan(1)
  await expect(page.locator('.content-background')).toHaveCSS('pointer-events', 'none')
  await expect(page.locator('.content-scroll')).toHaveCSS('z-index', '1')
  await page.screenshot({ path: 'artifacts/flowing-background-expanded.png' })
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await expect(page.locator('#workspace-sidebar')).toHaveCSS('width', '64px')
  await expect
    .poll(async () =>
      Math.abs(
        ((await sidebarGeometry.boundingBox())?.x || 0) -
          ((await contentGeometry.boundingBox())?.x || 0),
      ),
    )
    .toBeLessThan(1)
  await page.screenshot({ path: 'artifacts/flowing-background-collapsed.png' })
})

test('mobile header keeps the user visible and provides expandable workspace search', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.account-name')).toBeVisible()
  await expect(page.locator('.preview-flag')).toBeVisible()
  await page.getByRole('button', { name: 'Search workspace', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search workspace assets' }).fill('citation')
  await page.locator('.search-results').getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'uc1-citation-checker' })).toBeVisible()
  await expect(page.locator('#workspace-search')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await page.getByRole('button', { name: 'Account: Local Developer' }).click()
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.screenshot({ path: 'artifacts/agent-detail-mobile-efficient.png', fullPage: true })
})

test('mobile drawer remains full width with a saved collapsed desktop preference', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.locator('#workspace-sidebar')).toHaveCSS('width', '244px')
  await expect(page.getByRole('button', { name: 'Expand sidebar', exact: true })).toBeHidden()
  await page.getByRole('button', { name: 'Collapse asset catalogue menu' }).click()
  await expect(page.locator('#catalogue-subnav')).toBeHidden()
  await page.getByRole('button', { name: 'Expand asset catalogue menu' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Knowledge', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Knowledge', exact: true })).toBeVisible()
  await expect(page.locator('#workspace-sidebar')).not.toHaveClass(/is-open/)
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('button', { name: 'Close sidebar', exact: true }).click()
  await expect(page.locator('#workspace-sidebar')).not.toHaveClass(/is-open/)
  await expect(page.locator('.main-shell')).toHaveCSS('margin-left', '0px')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})
