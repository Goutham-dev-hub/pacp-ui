import { expect, type Page } from '@playwright/test'
export async function loginLocal(page: Page) {
  await page.goto('/#/overview')
  await page.getByLabel('Email address').fill('developer@praesidium.local')
  await page.getByLabel('Password', { exact: true }).fill('local-dev')
  await page.getByRole('button', { name: 'Sign in locally' }).click()
  await expect(page.getByRole('heading', { name: 'Your AI, at a glance.' })).toBeVisible()
}
