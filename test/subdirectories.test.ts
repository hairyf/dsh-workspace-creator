import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { fullyQualifiedPath, listSubdirectories, SubdirectoryListError } from '../src/subdirectories'

const tempDirs: string[] = []

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-wc-test-'))
  tempDirs.push(dir)
  return dir
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await rm(dir, { recursive: true, force: true })
  }
})

describe('fullyQualifiedPath', () => {
  it('validates platform-specific absolute paths', () => {
    expect(fullyQualifiedPath('G:\\Projects', 'win32')).toBe(true)
    expect(fullyQualifiedPath('\\\\server\\share\\folder', 'win32')).toBe(true)
    expect(fullyQualifiedPath('\\relative-drive', 'win32')).toBe(false)
    expect(fullyQualifiedPath('relative\\path', 'win32')).toBe(false)
    expect(fullyQualifiedPath('/home/user/projects', 'linux')).toBe(true)
    expect(fullyQualifiedPath('projects/demo', 'linux')).toBe(false)
    expect(fullyQualifiedPath('', 'linux')).toBe(false)
  })
})

describe('listSubdirectories', () => {
  it('lists sorted immediate non-hidden subdirectories and ignores files', async () => {
    const root = await createTempDir()
    await mkdir(join(root, 'zeta-app'))
    await mkdir(join(root, 'AlphaApp'))
    await mkdir(join(root, 'Design System'))
    await mkdir(join(root, '.git'))
    await mkdir(join(root, 'AlphaApp', 'nested'))
    await writeFile(join(root, 'README.md'), 'hello')

    const result = await listSubdirectories(root)
    expect(result.truncated).toBe(false)
    expect(result.entries.map(entry => entry.name)).toEqual([
      'AlphaApp',
      'Design System',
      'zeta-app',
    ])
    expect(result.entries[0]?.path).toBe(join(result.path, 'AlphaApp'))
  })

  it('includes hidden directories when requested and respects maxEntries truncation', async () => {
    const root = await createTempDir()
    await mkdir(join(root, '.hidden'))
    await mkdir(join(root, 'alpha'))
    await mkdir(join(root, 'beta'))

    const withHidden = await listSubdirectories(root, { includeHidden: true })
    expect(withHidden.entries.map(entry => entry.name)).toContain('.hidden')

    const truncated = await listSubdirectories(root, { maxEntries: 1 })
    expect(truncated.truncated).toBe(true)
    expect(truncated.entries).toHaveLength(1)
    expect(truncated.entries[0]?.name).toBe('alpha')
  })

  it('rejects relative paths and non-directory targets with typed errors', async () => {
    const root = await createTempDir()
    const filePath = join(root, 'plain.txt')
    await writeFile(filePath, 'content')

    await expect(listSubdirectories('relative/folder')).rejects.toMatchObject({
      name: 'SubdirectoryListError',
      code: 'invalid-path',
    })
    await expect(listSubdirectories(filePath)).rejects.toBeInstanceOf(SubdirectoryListError)
    await expect(listSubdirectories(filePath)).rejects.toMatchObject({ code: 'unreadable' })
    await expect(listSubdirectories(join(root, 'does-not-exist'))).rejects.toMatchObject({
      code: 'unreadable',
    })
  })
})
