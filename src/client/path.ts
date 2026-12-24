export function normalizePathKey(target: string): string {
  const unified = target.replace(/\\/gu, '/')
  if (/^[A-Z]:\/+$/iu.test(unified))
    return `${unified.slice(0, 2).toLowerCase()}/`
  const trimmed = unified.length > 1 ? unified.replace(/\/+$/u, '') : unified
  if (/^[A-Z]:/iu.test(trimmed))
    return trimmed.toLowerCase()
  return trimmed
}

export function pathBasename(target: string): string {
  const unified = target.replace(/\\/gu, '/')
  const trimmed = unified.length > 1 ? unified.replace(/\/+$/u, '') : unified
  if (/^[A-Z]:$/iu.test(trimmed))
    return `${trimmed}/`
  const index = trimmed.lastIndexOf('/')
  if (index === -1)
    return trimmed
  const name = trimmed.slice(index + 1)
  return name || trimmed
}
