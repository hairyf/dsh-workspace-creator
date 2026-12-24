import { describe, expect, it } from 'vitest'
import { normalizePathKey, pathBasename } from '../src/client/path'
import { formatWorkspaceName, splitNameWords } from '../src/format'

describe('formatWorkspaceName', () => {
  it('keeps original name when format is null', () => {
    expect(formatWorkspaceName('Design System', null)).toBe('Design System')
    expect(formatWorkspaceName('MyAwesome_Project-v2', null)).toBe('MyAwesome_Project-v2')
  })

  it('formats lowerCase and upperCase without altering separators', () => {
    expect(formatWorkspaceName('DSH-Workspace', 'lowerCase')).toBe('dsh-workspace')
    expect(formatWorkspaceName('Design System', 'lowerCase')).toBe('design system')
    expect(formatWorkspaceName('web-dashboard', 'upperCase')).toBe('WEB-DASHBOARD')
  })

  it('formats camelCase, acronyms, separators, and numbers', () => {
    expect(formatWorkspaceName('DSHWorkspace_creator-v2', 'kebabCase')).toBe('dsh-workspace-creator-v2')
    expect(formatWorkspaceName('DSHWorkspace_creator-v2', 'snakeCase')).toBe('dsh_workspace_creator_v2')
    expect(formatWorkspaceName('DSHWorkspace_creator-v2', 'camelCase')).toBe('dshWorkspaceCreatorV2')
    expect(formatWorkspaceName('DSHWorkspace_creator-v2', 'pascalCase')).toBe('DshWorkspaceCreatorV2')
    expect(formatWorkspaceName('DSHWorkspace_creator-v2', 'titleCase')).toBe('Dsh Workspace Creator V2')
  })

  it('preserves CJK segments across case conversions', () => {
    expect(splitNameWords('App 文档')).toEqual(['App', '文档'])
    expect(splitNameWords('my项目')).toEqual(['my', '项目'])
    expect(formatWorkspaceName('App 文档', 'kebabCase')).toBe('app-文档')
    expect(formatWorkspaceName('App 文档', 'snakeCase')).toBe('app_文档')
    expect(formatWorkspaceName('App 文档', 'camelCase')).toBe('app文档')
    expect(formatWorkspaceName('App 文档', 'pascalCase')).toBe('App文档')
    expect(formatWorkspaceName('App 文档', 'titleCase')).toBe('App 文档')
    expect(formatWorkspaceName('前端文档', 'kebabCase')).toBe('前端文档')
  })

  it('falls back to original name when input has only separators', () => {
    expect(formatWorkspaceName('---', 'kebabCase')).toBe('---')
    expect(formatWorkspaceName('___', 'camelCase')).toBe('___')
  })
})

describe('client path helpers', () => {
  it('normalizes Windows and POSIX paths for deduplication', () => {
    expect(normalizePathKey('G:\\Projects\\MyApp\\')).toBe('g:/projects/myapp')
    expect(normalizePathKey('g:/projects/myapp')).toBe('g:/projects/myapp')
    expect(normalizePathKey('C:\\')).toBe('c:/')
    expect(normalizePathKey('/Users/dev/app/')).toBe('/Users/dev/app')
    expect(normalizePathKey('/')).toBe('/')
  })

  it('extracts folder basename from Windows and POSIX paths', () => {
    expect(pathBasename('G:\\Projects\\Design System\\')).toBe('Design System')
    expect(pathBasename('/Users/dev/web-dashboard')).toBe('web-dashboard')
    expect(pathBasename('C:\\')).toBe('C:/')
    expect(pathBasename('/')).toBe('/')
  })
})
