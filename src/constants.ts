export const PLUGIN_ID = 'dsh-workspace-creator'
export const LOCALE_NS = 'workspaceCreator'
export const SUBDIRECTORIES_ROUTE = '/api/dsh-workspace-creator/subdirectories'
export const DIRECTORY_FLOW_SLOT = 'sidebar.workspaces.directoryFlow'
export const DIRECTORY_FLOW_PRIORITY = -100
export const MAX_SUBDIRECTORIES = 500

export const NAME_FORMATS = [
  'lowerCase',
  'upperCase',
  'kebabCase',
  'snakeCase',
  'camelCase',
  'pascalCase',
  'titleCase',
] as const

export type NameFormat = (typeof NAME_FORMATS)[number]

export interface SubdirectoryEntry {
  readonly name: string
  readonly path: string
}

export interface SubdirectoriesResponse {
  readonly path: string
  readonly entries: readonly SubdirectoryEntry[]
  readonly truncated: boolean
}
