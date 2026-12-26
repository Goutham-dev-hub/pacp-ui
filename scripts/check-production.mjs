import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'

const origin = 'http://127.0.0.1:4175'
const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    '4175',
    '--strictPort',
  ],
  { windowsHide: true, stdio: 'ignore' },
)
let browser
try {
  let ready = false
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null)
      throw new Error('Production preview failed to start. Check that port 4175 is free.')
    try {
      ready = (await fetch(origin)).ok
    } catch {}
    if (ready) break
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  assert(ready, 'Production preview did not become ready.')
  browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage()
  await page.addInitScript(() => sessionStorage.setItem('pacp.dev.session.v1', 'developer'))
  await page.goto(origin)
  await expect(
    page.getByRole('heading', { name: /Workspace configuration required|Welcome back\./ }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign in locally' })).toHaveCount(0)
  await expect(page.getByRole('navigation')).toHaveCount(0)
  const response = await page.goto(`${origin}/redirect.html`)
  assert.equal(response.headers()['cache-control'], 'no-store')
  assert.equal(response.headers()['cross-origin-opener-policy'], undefined)
  await expect(page.locator('#status')).toContainText('Return to the application')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  console.log(
    'Production smoke passed: development sessions cannot bypass authentication; the separate redirect bridge is emitted and served without cache or COOP headers.',
  )
} finally {
  await browser?.close()
  server.kill()
}
