import type { SubdirectoriesResponse } from '../constants'
import { SUBDIRECTORIES_ROUTE } from '../constants'

export async function fetchSubdirectories(
  path: string,
  signal?: AbortSignal,
): Promise<SubdirectoriesResponse> {
  const url = `${SUBDIRECTORIES_ROUTE}?path=${encodeURIComponent(path)}`
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    signal,
  })

  const payload = await response.json().catch(() => null) as
    | (SubdirectoriesResponse & { error?: undefined })
    | { error?: string }
    | null

  if (!response.ok) {
    const message = payload && typeof payload.error === 'string'
      ? payload.error
      : `Failed to list subdirectories (HTTP ${response.status})`
    throw new Error(message)
  }

  if (!payload || !Array.isArray((payload as SubdirectoriesResponse).entries))
    throw new Error('Invalid subdirectories response from host.')

  return payload as SubdirectoriesResponse
}
