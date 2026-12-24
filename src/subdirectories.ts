import type { SubdirectoriesResponse, SubdirectoryEntry } from './constants'
import { opendir, stat } from 'node:fs/promises'
import { join, posix, resolve, win32 } from 'node:path'
import process from 'node:process'
import { MAX_SUBDIRECTORIES } from './constants'

export type SubdirectoryListErrorCode = 'invalid-path' | 'unreadable'

export class SubdirectoryListError extends Error {
  constructor(
    readonly code: SubdirectoryListErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'SubdirectoryListError'
  }
}

export function fullyQualifiedPath(target: string, platform: NodeJS.Platform = process.platform): boolean {
  if (target.trim() === '')
    return false
  return platform === 'win32'
    ? win32.isAbsolute(target) && /^(?:[A-Z]:[\\/]|[\\/]{2}[^\\/]+[\\/]+[^\\/]+)/iu.test(target)
    : posix.isAbsolute(target)
}

export interface ListSubdirectoriesOptions {
  readonly includeHidden?: boolean
  readonly maxEntries?: number
  readonly signal?: AbortSignal
}

export async function listSubdirectories(
  targetPath: string,
  options: ListSubdirectoriesOptions = {},
): Promise<SubdirectoriesResponse> {
  const { includeHidden = false, maxEntries = MAX_SUBDIRECTORIES, signal } = options
  if (!fullyQualifiedPath(targetPath)) {
    throw new SubdirectoryListError('invalid-path', `Directory path must be fully qualified: "${targetPath}"`)
  }

  const resolved = resolve(targetPath)
  signal?.throwIfAborted()

  let info
  try {
    info = await stat(resolved)
  }
  catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new SubdirectoryListError('unreadable', `Cannot access "${resolved}": ${detail}`)
  }

  if (!info.isDirectory()) {
    throw new SubdirectoryListError('unreadable', `Path is not a directory: "${resolved}"`)
  }

  const candidates: SubdirectoryEntry[] = []
  let dir
  try {
    dir = await opendir(resolved)
  }
  catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new SubdirectoryListError('unreadable', `Cannot list "${resolved}": ${detail}`)
  }

  try {
    for await (const dirent of dir) {
      signal?.throwIfAborted()
      if (!includeHidden && dirent.name.startsWith('.'))
        continue

      const childPath = join(resolved, dirent.name)
      let isDir = dirent.isDirectory()
      if (!isDir && dirent.isSymbolicLink()) {
        try {
          isDir = (await stat(childPath)).isDirectory()
        }
        catch {
          continue
        }
      }
      if (!isDir)
        continue

      candidates.push({ name: dirent.name, path: childPath })
    }
  }
  catch (error) {
    if (signal?.aborted)
      throw error
    const detail = error instanceof Error ? error.message : String(error)
    throw new SubdirectoryListError('unreadable', `Cannot list "${resolved}": ${detail}`)
  }

  candidates.sort((left, right) => left.name.localeCompare(right.name, undefined, { sensitivity: 'base' }))
  const truncated = candidates.length > maxEntries
  const entries = truncated ? candidates.slice(0, maxEntries) : candidates

  return { path: resolved, entries, truncated }
}
