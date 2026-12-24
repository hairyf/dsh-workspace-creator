import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-workspace-controller/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import type { WorkspaceCreatorKey } from './locales'
import type { WorkspaceCreatorInjected } from './WorkspaceCreatorModal'
import {
  DIRECTORY_FLOW_PRIORITY,
  DIRECTORY_FLOW_SLOT,
  LOCALE_NS,
  PLUGIN_ID,
} from '../constants'
import { en, zh } from './locales'
import { mountWorkspaceCreatorStyles } from './styles'
import { WorkspaceCreatorFlow } from './WorkspaceCreatorModal'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    workspaceCreator: WorkspaceCreatorKey
  }
}

export const inject = ['slots', 'locale', 'workspaces']

export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }), `${PLUGIN_ID}: locale`)
  ctx.effect(mountWorkspaceCreatorStyles, `${PLUGIN_ID}: styles`)

  const creatorInjected = (): WorkspaceCreatorInjected => ({
    createWorkspace: input => ctx.workspaces.create(input),
    renameWorkspace: (workspaceId, title) => ctx.workspaces.rename(workspaceId, title),
  })

  ctx.slots.inject(DIRECTORY_FLOW_SLOT, () => {
    let disposeRegistration: (() => void) | undefined

    const sync = (): void => {
      const hasBasePicker = ctx.slots.entries(DIRECTORY_FLOW_SLOT).some(
        entry => entry.registrant !== PLUGIN_ID,
      )
      if (hasBasePicker && disposeRegistration === undefined) {
        disposeRegistration = ctx.slots.register({
          name: DIRECTORY_FLOW_SLOT,
          priority: DIRECTORY_FLOW_PRIORITY,
          registrant: PLUGIN_ID,
          locale: LOCALE_NS,
          inject: creatorInjected,
        }, WorkspaceCreatorFlow)
      }
      else if (!hasBasePicker && disposeRegistration !== undefined) {
        const dispose = disposeRegistration
        disposeRegistration = undefined
        dispose()
      }
    }

    sync()
    const unsubscribe = ctx.slots.subscribe(DIRECTORY_FLOW_SLOT, sync)
    return () => {
      unsubscribe()
      disposeRegistration?.()
      disposeRegistration = undefined
    }
  })
}
