import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'

const origin = 'http://127.0.0.1:4176'
const base = '/ai-control-plane-ui/'
const outputDirectory = '.tools/demo-dist'
const environment = {
  ...process.env,
  GITHUB_REPOSITORY: 'demo-owner/ai-control-plane-ui',
  VITE_DEMO_MODE: 'true',
  VITE_AUTH_MODE: 'local',
  VITE_DATA_MODE: 'mock',
}
await new Promise((resolve, reject) => {
  const build = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'build', '--mode', 'demo', '--outDir', outputDirectory],
    { env: environment, windowsHide: true, stdio: 'inherit' },
  )
  build.on('error', reject)
  build.on('exit', (code) =>
    code === 0 ? resolve() : reject(new Error(`Demo build failed (${code}).`)),
  )
})
const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    '4176',
    '--strictPort',
    '--outDir',
    outputDirectory,
  ],
  { env: environment, windowsHide: true, stdio: 'ignore' },
)
let browser
try {
  let ready = false
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null)
      throw new Error('Static demo preview failed to start. Check port 4176.')
    try {
      ready = (await fetch(`${origin}${base}`)).ok
    } catch {}
    if (ready) break
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  assert(ready, 'Static demo preview did not become ready.')
  browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const externalRequests = []
  const failedAssets = []
  page.on('request', (request) => {
    if (
      new URL(request.url()).origin !== origin ||
      /\/api\/workspace(?:[?#]|$)/.test(request.url())
    )
      externalRequests.push(request.url())
  })
  page.on('response', (response) => {
    if (response.status() >= 400 && /\.(js|css)(?:[?#]|$)/.test(response.url()))
      failedAssets.push(response.url())
  })
  await page.goto(`${origin}${base}#/runs/RUN-5120`)
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  await expect(page.getByText('DEMO WORKSPACE', { exact: true })).toBeVisible()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await mkdir('artifacts', { recursive: true })
  await page.screenshot({ path: 'artifacts/static-demo-login.png' })
  await page.getByLabel('Email address').fill('developer@controlplane.local')
  await page.getByLabel('Password', { exact: true }).fill('wrong')
  await page.getByRole('button', { name: 'Sign in to demo' }).click()
  await expect(page.getByRole('alert')).toContainText('credentials')
  await page.getByLabel('Password', { exact: true }).fill('local-dev')
  await page.getByRole('button', { name: 'Sign in to demo' }).click()
  await expect(page.getByRole('heading', { name: 'RUN-5120', exact: true })).toBeVisible()
  await expect(page.locator('.app-footer')).toContainText('Sample data')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'RUN-5120', exact: true })).toBeVisible()
  await page.goto(`${origin}${base}#/catalogue`)
  await expect(page.getByRole('heading', { name: 'Asset catalogue', exact: true })).toBeVisible()
  await expect(page.locator('.table-result-summary')).toContainText('of 14 assets')
  await page.getByRole('button', { name: 'Account: Local Developer' }).click()
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible()
  assert.deepEqual(externalRequests, [], 'The static demo must not call Entra or an API.')
  assert.deepEqual(
    failedAssets,
    [],
    'Built assets must load beneath the GitHub Pages repository path.',
  )
  console.log(
    'Static demo smoke passed: repository-path assets, demo login, mock data, refresh, navigation, and sign-out work without Entra or API calls.',
  )
} finally {
  await browser?.close()
  server.kill()
}
