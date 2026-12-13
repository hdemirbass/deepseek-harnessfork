/** Real Desktop Host + client registry regression: legacy profile disable flags cannot hide the study UI. */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DesktopHostProcess } from '../../desktop/src/host-process.ts'
import { builtHost, prepareDesktopHome } from '../../desktop/tests/harness.ts'

const FRONTEND = fileURLToPath(new URL('../dist/index.html', import.meta.url))
const canRun = existsSync(builtHost) && existsSync(FRONTEND)
afterEach(() => { vi.unstubAllEnvs() })

describe.skipIf(!canRun)('Desktop study runtime integration', () => {
  it('boots built-ins over legacy disables and renders the Sidebar, Welcome, and session tools', async () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-desktop-study-integration-'))
    let host: DesktopHostProcess | undefined
    let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
    const runtimeErrors: string[] = []
    try {
      const { project, paths } = await prepareDesktopHome(root)
      // Model an existing %APPDATA% profile that had explicitly disabled these rows.
      writeFileSync(join(paths.profile, 'cordis.patch.yml'), [
        'study-stage', 'ui-study-stage', 'voice-tutor', 'exam-engine', 'ui-exam-engine',
        'action-cards', 'client-ui-action-cards',
      ].map(id => `- id: ${id}\n  disabled: true`).join('\n') + '\n')
      host = new DesktopHostProcess(process.execPath, project, paths.profile)
      const ready = await host.start()
      const inventoryResponse = await fetch(new URL('/api/pluginManager/listPlugins', ready.url), {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: ready.authenticationCookie },
        body: JSON.stringify({ type: 'client-request', rpcId: 'desktop-study-inventory',
          method: 'pluginManager/listPlugins', payload: { args: {} } }),
      })
      expect(inventoryResponse.ok).toBe(true)
      const inventoryEnvelope = await inventoryResponse.json() as {
        result: { ok: true; value: readonly { moduleName: string; enabled: boolean; fiberPhase: string }[] }
          | { ok: false; error: { code: string; message: string } }
      }
      if (!inventoryEnvelope.result.ok) {
        throw new Error(`Desktop Host plugin inventory failed: ${inventoryEnvelope.result.error.code}: ${inventoryEnvelope.result.error.message}`)
      }
      for (const moduleName of [
        '@deepseek-ai/dsh-study-stage', '@deepseek-ai/dsh-client-ui-study-stage', '@deepseek-ai/dsh-voice-tutor',
        '@deepseek-ai/dsh-exam-engine', '@deepseek-ai/dsh-client-ui-exam-engine',
        '@deepseek-ai/dsh-action-cards', '@deepseek-ai/dsh-client-ui-action-cards',
      ]) {
        expect(inventoryEnvelope.result.value.find(row => row.moduleName === moduleName)).toMatchObject({
          enabled: true, fiberPhase: 'active',
        })
      }
      const graphInjection = ready.injections?.find((row): row is {
        kind: 'global'; name: '__DSH_BOOT__'; value: unknown
      } => typeof row === 'object' && row !== null && 'kind' in row && row.kind === 'global'
        && 'name' in row && row.name === '__DSH_BOOT__' && 'value' in row)
      if (graphInjection === undefined) throw new Error('Desktop Host did not publish the client boot graph')
      const clientIds = (graphInjection.value as { entries: readonly { id: string }[] }).entries.map(row => row.id)
      for (const packageName of [
        '@deepseek-ai/dsh-client-ui-study-stage', '@deepseek-ai/dsh-client-ui-exam-engine',
        '@deepseek-ai/dsh-voice-tutor',
      ]) expect(clientIds).toContain(packageName)

      browser = await chromium.launch({ headless: true })
      const context = await browser.newContext({ locale: 'en-US' })
      const page = await context.newPage()
      page.on('pageerror', error => runtimeErrors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') runtimeErrors.push(message.text()) })
      const [cookieName, cookieValue] = ready.authenticationCookie.split('=', 2)
      if (cookieName === undefined || cookieValue === undefined) throw new Error('Desktop Host returned an invalid browser credential')
      await context.addCookies([{ name: cookieName, value: cookieValue, url: ready.url }])
      await page.goto(ready.url, { waitUntil: 'domcontentloaded' })

      const panelButton = (name: string) => page.getByRole('button', { name, exact: true })
      for (const label of ['New session', 'Study Stage', 'Character Studio', 'Exam & Flashcards', 'Plugins']) {
        await panelButton(label).first().waitFor({ timeout: 30_000 })
      }
      const order = await Promise.all(['Study Stage', 'Character Studio', 'Exam & Flashcards', 'Plugins'].map(async label =>
        panelButton(label).first().evaluate(element => {
          const nav = element.closest('nav')
          if (nav === null) throw new Error('Sidebar panel button is outside navigation')
          return [...nav.querySelectorAll('button[aria-label]')].indexOf(element as HTMLButtonElement)
        })))
      expect(order[0]).toBeLessThan(order[1]!)
      expect(order[1]).toBeLessThan(order[2]!)
      expect(order[2]).toBeLessThan(order[3]!)

      // Welcome owns the persistent tutor chooser and active portrait.
      await page.locator('[data-conversation-header-leading] select[aria-label="Choose tutor"]').waitFor()
      await page.locator('img[alt="Study Guide"]').first().waitFor()

      await panelButton('Character Studio').first().click()
      await page.getByText('Character Studio', { exact: true }).waitFor()

      // Create a blank Session, then exercise both interactive Conversation views.
      await panelButton('New session').first().click()
      await page.locator('[data-conversation-tabs]').waitFor({ timeout: 30_000 })
      await panelButton('Study Stage').first().click()
      for (const name of ['Whiteboard', 'Graphing', 'Reading Desk']) {
        await page.getByRole('tab', { name }).waitFor({ timeout: 30_000 })
      }
      await page.getByRole('tab', { name: 'Reading Desk' }).click()
      await page.getByRole('tabpanel', { name: /Reading Desk|Study tools/i }).waitFor()

      await panelButton('Exam & Flashcards').first().click()
      await page.getByRole('tab', { name: 'Flashcards' }).waitFor({ timeout: 30_000 })
      await page.getByRole('tab', { name: 'Exams' }).waitFor()

      const wiringErrors = runtimeErrors.filter(message => /cordis|inject|slot/i.test(message))
      expect(wiringErrors).toEqual([])
    } finally {
      await browser?.close()
      await host?.stop()
      rmSync(root, { recursive: true, force: true })
    }
  }, 120_000)
})
