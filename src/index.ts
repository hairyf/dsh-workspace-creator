import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { PLUGIN_ID, SUBDIRECTORIES_ROUTE } from './constants'
import { listSubdirectories, SubdirectoryListError } from './subdirectories'

export { NAME_FORMATS, PLUGIN_ID, SUBDIRECTORIES_ROUTE } from './constants'
export type { NameFormat, SubdirectoriesResponse, SubdirectoryEntry } from './constants'
export { formatWorkspaceName, splitNameWords } from './format'
export { fullyQualifiedPath, listSubdirectories, SubdirectoryListError } from './subdirectories'

export const name = PLUGIN_ID

export function apply(ctx: Context): void {
  ctx.inject(['webServer'], (scoped) => {
    scoped.effect(() => scoped.webServer.register({
      kind: 'exact',
      path: SUBDIRECTORIES_ROUTE,
      auth: 'required',
      resource: async (request) => {
        const url = new URL(request.url)
        const target = url.searchParams.get('path') ?? ''
        const includeHidden = url.searchParams.get('includeHidden') === '1'
        if (!target) {
          return Response.json(
            { error: 'Missing required "path" query parameter.' },
            { status: 400, headers: { 'Cache-Control': 'no-store' } },
          )
        }
        try {
          const listing = await listSubdirectories(target, { includeHidden, signal: request.signal })
          return Response.json(listing, { headers: { 'Cache-Control': 'no-store' } })
        }
        catch (error) {
          if (error instanceof SubdirectoryListError) {
            const status = error.code === 'invalid-path' ? 400 : 422
            return Response.json(
              { error: error.message },
              { status, headers: { 'Cache-Control': 'no-store' } },
            )
          }
          const message = error instanceof Error ? error.message : String(error)
          return Response.json(
            { error: message },
            { status: 500, headers: { 'Cache-Control': 'no-store' } },
          )
        }
      },
    }), `${PLUGIN_ID}: subdirectories route`)
  })
}
