import { expect, type Page } from '@playwright/test'
export async function loginLocal(page: Page) {
  await page.goto('/#/overview')
  await page.getByLabel('Email address').fill('developer@controlplane.local')
  await page.getByLabel('Password', { exact: true }).fill('local-dev')
  await page.getByRole('button', { name: 'Sign in locally' }).click()
  await expect(page.getByRole('heading', { name: 'Your AI, at a glance.' })).toBeVisible()
}

export async function filterText(page: Page, column: string, value: string) {
  await page.getByRole('button', { name: `Filter ${column}`, exact: true }).click()
  const menu = page.getByRole('dialog', { name: `Filter ${column}`, exact: true })
  await menu.getByRole('textbox', { name: `Filter value for ${column}`, exact: true }).fill(value)
  await menu.getByRole('button', { name: 'Done', exact: true }).click()
}

export async function filterChoice(page: Page, column: string, choice: string) {
  await page.getByRole('button', { name: `Filter ${column}`, exact: true }).click()
  const menu = page.getByRole('dialog', { name: `Filter ${column}`, exact: true })
  await menu.getByRole('checkbox', { name: choice, exact: true }).check()
  await menu.getByRole('button', { name: 'Done', exact: true }).click()
}
