import { test, expect } from '@playwright/test'
import { loginLocal } from './helpers'

test('local login protects deep links, rejects invalid credentials, restores session, and signs out', async ({
  page,
}) => {
  const externalRequests: string[] = []
  page.on('request', (request) => {
    if (/login\.microsoftonline\.com|\/api\/workspace/.test(request.url()))
      externalRequests.push(request.url())
  })
  await page.goto('/#/runs/RUN-5120')
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'RUN-5120', exact: true })).not.toBeVisible()
  await page.getByLabel('Email address').fill('developer@controlplane.local')
  await page.getByLabel('Password', { exact: true }).fill('wrong')
  await page.getByRole('button', { name: 'Sign in locally' }).click()
  await expect(page.getByRole('alert')).toContainText('development credentials')
  await page.getByLabel('Password', { exact: true }).fill('local-dev')
  await page.getByRole('button', { name: 'Sign in locally' }).click()
  await expect(page.getByRole('heading', { name: 'RUN-5120', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'RUN-5120', exact: true })).toBeVisible()
  await expect(page.locator('.account-trigger')).toContainText('Local Developer')
  expect(await page.evaluate(() => sessionStorage.getItem('pacp.dev.session.v1'))).toBe('developer')
  await page.getByRole('button', { name: 'Account: Local Developer' }).click()
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('pacp.dev.session.v1'))).toBeNull()
  expect(externalRequests).toEqual([])
})

test('login is usable on mobile and dashboard period changes the mock metrics', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await page.screenshot({ path: 'artifacts/login-mobile.png', fullPage: true })
  await loginLocal(page)
  await expect(page.getByText('3,766', { exact: true })).toBeVisible()
  await page.getByRole('combobox', { name: 'Dashboard period' }).selectOption('7')
  await expect(page.getByText('1,842', { exact: true })).toBeVisible()
  await expect(page.locator('.stat-card').last()).toContainText('$1,385.20')
  await expect(page.locator('.bar-column')).toHaveCount(7)
})
