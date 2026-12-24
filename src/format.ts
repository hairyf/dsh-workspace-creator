import type { NameFormat } from './constants'

const CJK_CLASS = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}'
const ASCII_TO_CJK = new RegExp(`([A-Za-z0-9])([${CJK_CLASS}])`, 'gu')
const CJK_TO_ASCII = new RegExp(`([${CJK_CLASS}])([A-Za-z0-9])`, 'gu')

export function splitNameWords(value: string): string[] {
  const normalized = value
    .replace(/([A-Z]+)([A-Z][a-z])/gu, '$1 $2')
    .replace(/([a-z0-9])([A-Z])/gu, '$1 $2')
    .replace(ASCII_TO_CJK, '$1 $2')
    .replace(CJK_TO_ASCII, '$1 $2')

  return normalized
    .split(/[\s\-_./\\]+/u)
    .map(part => part.trim())
    .filter(Boolean)
}

function capitalizeWord(word: string): string {
  if (word.length === 0)
    return ''
  return `${word[0]!.toUpperCase()}${word.slice(1).toLowerCase()}`
}

export function formatWorkspaceName(name: string, format: NameFormat | null): string {
  if (format === null)
    return name
  if (format === 'lowerCase')
    return name.toLowerCase()
  if (format === 'upperCase')
    return name.toUpperCase()

  const words = splitNameWords(name)
  if (words.length === 0)
    return name

  switch (format) {
    case 'kebabCase':
      return words.map(word => word.toLowerCase()).join('-')
    case 'snakeCase':
      return words.map(word => word.toLowerCase()).join('_')
    case 'camelCase':
      return words.map((word, index) => (index === 0 ? word.toLowerCase() : capitalizeWord(word))).join('')
    case 'pascalCase':
      return words.map(capitalizeWord).join('')
    case 'titleCase':
      return words.map(capitalizeWord).join(' ')
  }
}
