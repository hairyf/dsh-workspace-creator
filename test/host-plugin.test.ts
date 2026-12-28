import type { WebResourceRoute, WebServer } from '@deepseek-ai/dsh-host-webserver'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it } from 'vitest'
import { apply, name, SUBDIRECTORIES_ROUTE } from '../src/index'

const tempDirs: string[] = []

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-wc-host-'))
  tempDirs.push(dir)
  return dir
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await rm(dir, { recursive: true, force: true })
  }
})

describe('host plugin on Cordis 4.3', () => {
  it('registers the authenticated subdirectories resource through webServer and disposes it with the plugin', async () => {
    const routes: WebResourceRoute[] = []
    const ctx = new Context()
    const disposeService = ctx.provide('webServer', {
      register(route: WebResourceRoute) {
        routes.push(route)
        return () => {
          const index = routes.indexOf(route)
          if (index !== -1)
            routes.splice(index, 1)
        }
      },
    } as unknown as WebServer)

    const fiber = ctx.plugin({ name, apply })
    await fiber
    expect(routes).toHaveLength(1)
    const route = routes[0]!
    expect(route.kind).toBe('exact')
    expect(route.path).toBe(SUBDIRECTORIES_ROUTE)
    expect(route.auth).toBe('required')

    const root = await createTempDir()
    await mkdir(join(root, 'Alpha'))
    await mkdir(join(root, 'Beta'))

    const ok = await route.resource(
      new Request(`http://127.0.0.1${SUBDIRECTORIES_ROUTE}?path=${encodeURIComponent(root)}`),
    )
    expect(ok.status).toBe(200)
    expect(ok.headers.get('cache-control')).toBe('no-store')
    const body = await ok.json() as { entries: { name: string }[], truncated: boolean }
    expect(body.truncated).toBe(false)
    expect(body.entries.map(entry => entry.name)).toEqual(['Alpha', 'Beta'])

    const missing = await route.resource(new Request(`http://127.0.0.1${SUBDIRECTORIES_ROUTE}`))
    expect(missing.status).toBe(400)
    const invalid = await route.resource(
      new Request(`http://127.0.0.1${SUBDIRECTORIES_ROUTE}?path=relative/dir`),
    )
    expect(invalid.status).toBe(400)
    const unreadable = await route.resource(
      new Request(`http://127.0.0.1${SUBDIRECTORIES_ROUTE}?path=${encodeURIComponent(join(root, 'missing'))}`),
    )
    expect(unreadable.status).toBe(422)

    await fiber.dispose()
    expect(routes).toEqual([])
    await disposeService()
  })
})
