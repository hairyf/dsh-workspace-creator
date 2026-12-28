import type { Page } from 'playwright'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { SUBDIRECTORIES_ROUTE } from '../../src/constants'
import { commands } from './setup'

async function pickDirectoryInBrowser(page: Page, targetPath: string): Promise<void> {
  const browserDialog = page.locator('[role="dialog"]').last()
  await browserDialog.waitFor({ state: 'visible', timeout: 15_000 })

  const targetName = targetPath.replace(/[\\/]+$/u, '').split(/[\\/]/u).pop()
  let landed = false
  for (let attempt = 0; attempt < 3 && !landed; attempt++) {
    const editPathButton = browserDialog.locator('button[aria-label="Edit path"], button[aria-label="编辑路径"]')
    await editPathButton.waitFor({ state: 'visible', timeout: 15_000 })
    await editPathButton.click()

    const pathInput = browserDialog.locator('input[aria-label="Edit path"], input[aria-label="编辑路径"]')
    await pathInput.waitFor({ state: 'visible', timeout: 10_000 })
    await pathInput.fill(targetPath)
    await page.waitForTimeout(100)
    await pathInput.press('Enter')

    await pathInput.waitFor({ state: 'hidden', timeout: 15_000 })
    if (targetName) {
      landed = await browserDialog.getByRole('button', { name: targetName, exact: true }).first().waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false)
    }
    else {
      landed = true
    }
  }
  if (!landed)
    throw new Error(`directory browser did not land on ${targetPath}`)

  const openButton = browserDialog.getByRole('button', { name: /^(?:Open|打开)$/u })
  await openButton.click()
}

describe('dsh-workspace-creator E2E on official DSH 0.4.0-rc.1', () => {
  const consoleErrors: string[] = []
  let fixtureRoot = ''
  let singleDir = ''
  let batchRoot = ''
  let duplicateRoot = ''

  beforeAll(async () => {
    fixtureRoot = await mkdtemp(join(tmpdir(), 'dsh-wc-e2e-'))
    singleDir = join(fixtureRoot, 'Single_Project')
    batchRoot = join(fixtureRoot, 'batch-parent')
    await mkdir(singleDir, { recursive: true })
    await mkdir(join(batchRoot, 'ApiGateway'), { recursive: true })
    await mkdir(join(batchRoot, 'Design System'), { recursive: true })
    await mkdir(join(batchRoot, 'web-dashboard'), { recursive: true })
    await mkdir(join(batchRoot, '.hidden-dir'), { recursive: true })
    await writeFile(join(batchRoot, 'readme.txt'), 'not a folder')
    duplicateRoot = join(fixtureRoot, 'duplicate-parent')
    await mkdir(join(duplicateRoot, 'dup-team-alpha'), { recursive: true })
    await mkdir(join(duplicateRoot, 'dup-team-beta'), { recursive: true })

    const page = await commands.launch()
    page.on('console', (msg) => {
      if (msg.type() === 'error')
        consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(String(err))
    })
  })

  afterAll(async () => {
    await commands.close()
    if (fixtureRoot)
      await rm(fixtureRoot, { recursive: true, force: true })
  })

  it('serves the authenticated subdirectories API and rejects invalid paths', async () => {
    const ok = await commands.request(`${SUBDIRECTORIES_ROUTE}?path=${encodeURIComponent(batchRoot)}`)
    expect(ok.status).toBe(200)
    const body = ok.body as { entries: { name: string }[], truncated: boolean }
    expect(body.truncated).toBe(false)
    expect(body.entries.map(entry => entry.name)).toEqual([
      'ApiGateway',
      'Design System',
      'web-dashboard',
    ])

    const invalid = await commands.request(`${SUBDIRECTORIES_ROUTE}?path=relative/dir`)
    expect(invalid.status).toBe(400)
  })

  it('preserves the official Add workspace button/tooltip and opens the creator dialog on click and shortcut', async () => {
    const page = await commands.page()
    const addButton = page.locator('[data-sidebar-workspace-header] button[aria-label="Add workspace"], [data-sidebar-workspace-header] button[aria-label="添加工作区"]')
    await addButton.waitFor({ state: 'visible', timeout: 30_000 })

    await addButton.hover()
    const tooltip = page.locator('[role="tooltip"]').first()
    await tooltip.waitFor({ state: 'visible', timeout: 5000 })
    expect((await tooltip.textContent())?.trim()).toMatch(/Add workspace|添加工作区/u)

    await addButton.click()
    const creator = page.locator('[data-dsh-workspace-creator]')
    await creator.waitFor({ state: 'visible', timeout: 10_000 })
    await page.keyboard.press('Escape')
    await creator.waitFor({ state: 'hidden', timeout: 10_000 })

    // DSH defines default web shortcuts for windows/macos, not web:linux.
    const shortcutAttr = await addButton.getAttribute('aria-keyshortcuts')
    if (process.platform === 'win32' || process.platform === 'darwin')
      expect(shortcutAttr).toBeTruthy()
    if (shortcutAttr) {
      const shortcut = process.platform === 'darwin' ? 'Meta+Alt+KeyO' : 'Control+Alt+KeyO'
      await page.keyboard.press(shortcut)
      await creator.waitFor({ state: 'visible', timeout: 10_000 })
      await page.keyboard.press('Escape')
      await creator.waitFor({ state: 'hidden', timeout: 10_000 })
    }
  })

  it('adds single folder and subfolders, formats names, edits inline, and batch-creates workspaces', async () => {
    const page = await commands.page()
    const addButton = page.locator('[data-sidebar-workspace-header] button[aria-label="Add workspace"], [data-sidebar-workspace-header] button[aria-label="添加工作区"]')
    await addButton.click()
    const creator = page.locator('[data-dsh-workspace-creator]')
    await creator.waitFor({ state: 'visible', timeout: 10_000 })
    const dialog = creator.locator('xpath=ancestor::*[@role="dialog"][1]')

    await creator.getByRole('button', { name: /^(?:Add Folder|添加目录)$/u }).click()
    await pickDirectoryInBrowser(page, singleDir)
    await expect.poll(() => creator.locator('.dsh-wc-name-text').allTextContents()).toEqual(['Single_Project'])

    await creator.getByRole('button', { name: /^(?:Add Subfolders|添加所有子目录)$/u }).click()
    await pickDirectoryInBrowser(page, batchRoot)
    await expect.poll(() => creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'Single_Project',
      'ApiGateway',
      'Design System',
      'web-dashboard',
    ])

    const formatTrigger = creator.locator('.dsh-wc-format-trigger')
    expect(await formatTrigger.getAttribute('data-placeholder')).toBe('true')
    expect((await formatTrigger.textContent())?.trim()).toMatch(/^(?:Name format|名称格式)$/u)

    await formatTrigger.click()
    await expect.poll(() => page.getByRole('menuitem').count()).toBe(7)
    await page.getByRole('menuitem', { name: 'kebab-case' }).click()
    expect(await formatTrigger.getAttribute('data-placeholder')).toBeNull()
    expect(await creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'single-project',
      'api-gateway',
      'design-system',
      'web-dashboard',
    ])

    await formatTrigger.click()
    await page.getByRole('menuitem', { name: 'kebab-case' }).click()
    expect(await formatTrigger.getAttribute('data-placeholder')).toBe('true')
    expect(await creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'Single_Project',
      'ApiGateway',
      'Design System',
      'web-dashboard',
    ])

    await formatTrigger.click()
    await page.getByRole('menuitem', { name: 'kebab-case' }).click()

    const editRow = creator.locator('.dsh-wc-row').nth(2)
    const afterRow = creator.locator('.dsh-wc-row').nth(3)
    const beforeRect = await editRow.boundingBox()
    const afterBeforeRect = await afterRow.boundingBox()
    await editRow.locator('.dsh-wc-name-btn').click()
    const inlineInput = creator.locator('.dsh-wc-name-input input')
    await inlineInput.waitFor({ state: 'visible', timeout: 5000 })
    const duringRect = await editRow.boundingBox()
    const afterDuringRect = await afterRow.boundingBox()
    expect(duringRect?.height).toBe(beforeRect?.height)
    expect(afterDuringRect?.y).toBe(afterBeforeRect?.y)
    await inlineInput.press('Escape')

    await creator.locator('.dsh-wc-name-btn', { hasText: 'web-dashboard' }).click()
    await inlineInput.fill('admin-portal')
    await inlineInput.press('Enter')
    expect(await creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'single-project',
      'api-gateway',
      'design-system',
      'admin-portal',
    ])

    await creator.locator('.dsh-wc-row').first().locator('.dsh-wc-remove').click()
    expect(await creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'api-gateway',
      'design-system',
      'admin-portal',
    ])

    await dialog.getByRole('button', { name: /^(?:Add|确认添加)\s*\(3\)$/u }).click()
    await creator.waitFor({ state: 'hidden', timeout: 15_000 })

    const sidebarTree = page.locator('[data-sidebar-list-area]')
    for (const name of ['api-gateway', 'design-system', 'admin-portal']) {
      await sidebarTree.getByText(name, { exact: true }).first().waitFor({ state: 'visible', timeout: 15_000 })
    }

    await commands.reload()
    for (const name of ['api-gateway', 'design-system', 'admin-portal']) {
      await page.locator('[data-sidebar-list-area]').getByText(name, { exact: true }).first().waitFor({ state: 'visible', timeout: 15_000 })
    }

    expect(consoleErrors).toEqual([])
  })

  it('allows duplicate workspace titles on DSH 0.4 and persists both after reload', async () => {
    const page = await commands.page()
    const addButton = page.locator('[data-sidebar-workspace-header] button[aria-label="Add workspace"], [data-sidebar-workspace-header] button[aria-label="添加工作区"]')
    await addButton.click()
    const creator = page.locator('[data-dsh-workspace-creator]')
    await creator.waitFor({ state: 'visible', timeout: 10_000 })
    const dialog = creator.locator('xpath=ancestor::*[@role="dialog"][1]')

    await creator.getByRole('button', { name: /^(?:Add Subfolders|添加所有子目录)$/u }).click()
    await pickDirectoryInBrowser(page, duplicateRoot)
    await expect.poll(() => creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'dup-team-alpha',
      'dup-team-beta',
    ])

    for (const name of ['dup-team-alpha', 'dup-team-beta']) {
      await creator.locator('.dsh-wc-name-btn', { hasText: name }).click()
      const inlineInput = creator.locator('.dsh-wc-name-input input')
      await inlineInput.waitFor({ state: 'visible', timeout: 5000 })
      await inlineInput.fill('dup-shared-title')
      await inlineInput.press('Enter')
    }
    expect(await creator.locator('.dsh-wc-name-text').allTextContents()).toEqual([
      'dup-shared-title',
      'dup-shared-title',
    ])
    expect(await creator.locator('.dsh-wc-error').count()).toBe(0)

    await dialog.getByRole('button', { name: /^(?:Add|确认添加)\s*\(2\)$/u }).click()
    await creator.waitFor({ state: 'hidden', timeout: 15_000 })

    const sidebarTree = page.locator('[data-sidebar-list-area]')
    await expect.poll(() => sidebarTree.getByText('dup-shared-title', { exact: true }).count()).toBeGreaterThanOrEqual(2)

    await commands.reload()
    await expect.poll(() =>
      page.locator('[data-sidebar-list-area]').getByText('dup-shared-title', { exact: true }).count(),
    ).toBeGreaterThanOrEqual(2)

    const workspaceRow = page.locator('[data-row-key^="workspace:"]').filter({ hasText: 'dup-shared-title' }).first()
    await workspaceRow.click({ button: 'right' })
    await page.getByRole('menuitem', { name: /^(?:Edit workspace…|编辑工作区…)$/u }).click()
    const editDialog = page.locator('[role="dialog"]').filter({ hasText: /(?:Edit workspace|编辑工作区)/u }).first()
    await editDialog.waitFor({ state: 'visible', timeout: 10_000 })
    await editDialog.getByRole('button', { name: /^(?:Add folder|添加文件夹)$/u }).click()
    const picker = page.locator('[role="dialog"]').filter({ hasText: /(?:Select folder|选择文件夹)/u }).last()
    await picker.waitFor({ state: 'visible', timeout: 10_000 })
    expect(await page.locator('[data-dsh-workspace-creator]').count()).toBe(0)
    await page.keyboard.press('Escape')
    await picker.waitFor({ state: 'hidden', timeout: 10_000 })
    await page.keyboard.press('Escape')
    await editDialog.waitFor({ state: 'hidden', timeout: 10_000 })
    expect(consoleErrors).toEqual([])
  })
})
