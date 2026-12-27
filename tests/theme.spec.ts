import { expect, test } from '@playwright/test'
import { loginLocal } from './helpers'

test('hidden theme shortcut persists across reload and sign-out and themes filter portals', async ({
  page,
}) => {
  await loginLocal(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('h1').click()
  await page.keyboard.press('Control+Alt+d')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto('/#/catalogue')
  await expect(page.locator('.topbar-decoration')).toHaveCSS('background-image', /19, 43, 54/)
  await page.getByRole('button', { name: 'Filter Asset name', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Filter Asset name', exact: true })
  await expect(dialog).toHaveCSS('background-color', 'rgb(22, 46, 58)')
  const input = dialog.getByRole('textbox')
  await input.focus()
  await page.keyboard.press('Control+Alt+d')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.keyboard.press('Escape')
  await page.screenshot({ path: 'artifacts/dark-theme-catalogue.png' })
  await page.getByRole('button', { name: 'Account: Local Developer' }).click()
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('heading', { name: 'Welcome back.' }).click()
  await page.keyboard.press('Control+Alt+d')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
