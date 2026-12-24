import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

describe('built artifacts', () => {
  it('emits client CJS factory wrapped for DSH module loader', async () => {
    const client = await readFile(resolve(ROOT, 'dist/client.cjs'), 'utf8')
    expect(client.startsWith('window.__ModuleLoader__.load({id:"dsh-workspace-creator",factory:(require)=>{')).toBe(true)
    expect(client).toContain('return module.exports;}});')
  })

  it('emits host ESM entrypoint with apply export', async () => {
    const host = await readFile(resolve(ROOT, 'dist/index.js'), 'utf8')
    expect(host).toContain('/api/dsh-workspace-creator/subdirectories')
  })
})
