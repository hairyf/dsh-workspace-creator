import type { WorkspaceId, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'
import type { MenuEntry } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type {
  InjectFace,
  PropsLocale,
  PropsRenderFactories,
  PropsRuntime,
} from '@deepseek-ai/dsh-client-ui-slots/client'
import type { DirectoryFlowOwnerProps } from '@deepseek-ai/dsh-client-ui-workspace/client'
import type { ReactNode } from 'react'
import type { DIRECTORY_FLOW_SLOT, LOCALE_NS, NameFormat } from '../constants'
import {
  Button,
  IconChevronDownOutlineRegular,
  IconCloseOutlineRegular,
  IconEditOutlineRegular,
  IconFolderCloseRegular,
  IconPlusOutlineRegular,
  IconWorkspaceTreeOutlineRegular,
  Input,
  Menu,
  Modal,
  Tag,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NAME_FORMATS } from '../constants'
import { formatWorkspaceName } from '../format'
import { normalizePathKey, pathBasename } from './path'
import { fetchSubdirectories } from './subdirectories'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface SlotFactoryMap {
    'directory.browser': {
      scope: 'root'
      props: DirectoryFlowOwnerProps
    }
  }
}

export interface WorkspaceCreatorInjected {
  readonly createWorkspace: (input: { path: string }) => Promise<WorkspaceView>
  readonly renameWorkspace: (workspaceId: WorkspaceId, title: string) => Promise<WorkspaceView>
}

export type WorkspaceCreatorFlowProps
  = PropsRuntime<typeof DIRECTORY_FLOW_SLOT>
    & PropsRenderFactories
    & PropsLocale<typeof LOCALE_NS>
    & InjectFace<WorkspaceCreatorInjected>

interface PendingFolder {
  readonly key: string
  readonly path: string
  readonly rawName: string
  readonly customName?: string | undefined
}

type PickMode = 'single' | 'subfolders' | null

function formatLocaleKey(format: NameFormat) {
  return `format.${format}` as const
}

export function WorkspaceCreatorFlow({
  open,
  busy,
  onCancel,
  useWorkspaces,
  createWorkspace,
  renameWorkspace,
  renderFactorySlot,
  t,
}: WorkspaceCreatorFlowProps): ReactNode {
  const existingWorkspaces = useWorkspaces(state => state.items)
  const [items, setItems] = useState<readonly PendingFolder[]>([])
  const [format, setFormat] = useState<NameFormat | null>(null)
  const [formatMenuOpen, setFormatMenuOpen] = useState(false)
  const [pickMode, setPickMode] = useState<PickMode>(null)
  const [loadingSubfolders, setLoadingSubfolders] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editingDraft, setEditingDraft] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const editInputRef = useRef<HTMLInputElement>(null)
  const composingRef = useRef(false)
  const abortRef = useRef<AbortController | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    const entering = open && !wasOpenRef.current
    const leaving = !open && wasOpenRef.current
    wasOpenRef.current = open

    if (entering) {
      setItems([])
      setFormat(null)
      setFormatMenuOpen(false)
      setPickMode(null)
      setLoadingSubfolders(false)
      setSubmitting(false)
      setEditingKey(null)
      setEditingDraft('')
      setNotice(null)
      setError(null)
    }
    else if (leaving) {
      abortRef.current?.abort()
      abortRef.current = null
      setPickMode(null)
      setFormatMenuOpen(false)
      setEditingKey(null)
    }
  }, [open])

  useEffect(() => () => {
    abortRef.current?.abort()
    abortRef.current = null
  }, [])

  useEffect(() => {
    if (editingKey === null)
      return
    const input = editInputRef.current
    if (!input)
      return
    input.focus()
    input.select()
  }, [editingKey])

  const existingByPath = useMemo(() => {
    const map = new Map<string, WorkspaceView>()
    for (const workspace of existingWorkspaces)
      map.set(normalizePathKey(workspace.path), workspace)
    return map
  }, [existingWorkspaces])

  const effectiveName = useCallback(
    (item: PendingFolder) => item.customName ?? formatWorkspaceName(item.rawName, format),
    [format],
  )

  const validation = useMemo(() => {
    const invalidKeys = new Set<string>()
    let firstError: string | null = null
    const seenNames = new Map<string, string>()

    for (const item of items) {
      const name = effectiveName(item).trim()
      if (name === '') {
        invalidKeys.add(item.key)
        firstError ??= t('error.emptyName')
        continue
      }

      const conflictWithExisting = existingWorkspaces.some(
        ws => normalizePathKey(ws.path) !== item.key && ws.title === name,
      )
      if (conflictWithExisting) {
        invalidKeys.add(item.key)
        firstError ??= t('error.duplicateName', { name })
        continue
      }

      const previousKey = seenNames.get(name)
      if (previousKey !== undefined) {
        invalidKeys.add(previousKey)
        invalidKeys.add(item.key)
        firstError ??= t('error.duplicateName', { name })
      }
      else {
        seenNames.set(name, item.key)
      }
    }

    return { invalidKeys, firstError }
  }, [effectiveName, existingWorkspaces, items, t])

  const appendPaths = useCallback((entries: readonly { path: string, name?: string }[]) => {
    setItems((current) => {
      const existing = new Set(current.map(item => item.key))
      const added: PendingFolder[] = []
      for (const entry of entries) {
        const key = normalizePathKey(entry.path)
        if (existing.has(key))
          continue
        existing.add(key)
        added.push({
          key,
          path: entry.path,
          rawName: entry.name ?? pathBasename(entry.path),
        })
      }
      return added.length > 0 ? [...current, ...added] : current
    })
  }, [])

  const startEdit = useCallback((item: PendingFolder) => {
    if (submitting || loadingSubfolders)
      return
    setEditingKey(item.key)
    setEditingDraft(effectiveName(item))
    setError(null)
  }, [effectiveName, loadingSubfolders, submitting])

  const commitEdit = useCallback((key: string, draft: string) => {
    const trimmed = draft.trim()
    setItems(current => current.map((item) => {
      if (item.key !== key)
        return item
      const formatted = formatWorkspaceName(item.rawName, format)
      if (trimmed === '' || trimmed === formatted)
        return { key: item.key, path: item.path, rawName: item.rawName }
      return { ...item, customName: trimmed }
    }))
    setEditingKey(current => (current === key ? null : current))
  }, [format])

  const cancelEdit = useCallback(() => {
    setEditingKey(null)
    setEditingDraft('')
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems(current => current.filter(item => item.key !== key))
    setEditingKey(current => (current === key ? null : current))
    setError(null)
  }, [])

  const handleClose = useCallback(() => {
    if (submitting || busy)
      return
    abortRef.current?.abort()
    abortRef.current = null
    setPickMode(null)
    setFormatMenuOpen(false)
    setEditingKey(null)
    onCancel()
  }, [busy, onCancel, submitting])

  const handleDirectoryPicked = useCallback((pickedPath: string) => {
    const mode = pickMode
    setPickMode(null)
    setError(null)
    setNotice(null)

    if (mode === 'single') {
      appendPaths([{ path: pickedPath }])
      return
    }

    if (mode === 'subfolders') {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setLoadingSubfolders(true)

      void fetchSubdirectories(pickedPath, controller.signal)
        .then((listing) => {
          if (controller.signal.aborted)
            return
          if (listing.entries.length === 0) {
            setNotice(t('notice.noSubfolders'))
            return
          }
          appendPaths(listing.entries)
          if (listing.truncated)
            setNotice(t('notice.truncated', { count: listing.entries.length }))
        })
        .catch((reason: unknown) => {
          if (controller.signal.aborted)
            return
          setError(reason instanceof Error ? reason.message : String(reason))
        })
        .finally(() => {
          if (abortRef.current === controller) {
            abortRef.current = null
            setLoadingSubfolders(false)
          }
        })
    }
  }, [appendPaths, pickMode, t])

  const handleDirectoryCancel = useCallback(() => {
    setPickMode(null)
  }, [])

  const handleDirectoryError = useCallback((message: string) => {
    setPickMode(null)
    setError(message)
  }, [])

  const handleConfirm = useCallback(async () => {
    if (submitting || busy || loadingSubfolders || items.length === 0 || validation.firstError !== null)
      return

    if (editingKey !== null)
      commitEdit(editingKey, editingDraft)

    setSubmitting(true)
    setError(null)
    setNotice(null)

    const ordered = [...items].reverse()
    const succeededKeys = new Set<string>()
    let failedMessage: string | null = null

    for (const item of ordered) {
      try {
        const workspace = await createWorkspace({ path: item.path })
        const desiredTitle = effectiveName(item).trim()
        if (desiredTitle !== '' && desiredTitle !== workspace.title)
          await renameWorkspace(workspace.workspaceId, desiredTitle)
        succeededKeys.add(item.key)
      }
      catch (reason: unknown) {
        failedMessage = reason instanceof Error ? reason.message : String(reason)
        break
      }
    }

    setSubmitting(false)

    if (failedMessage !== null) {
      setItems(current => current.filter(item => !succeededKeys.has(item.key)))
      setError(failedMessage)
      return
    }

    setItems([])
    onCancel()
  }, [
    busy,
    commitEdit,
    createWorkspace,
    editingDraft,
    editingKey,
    effectiveName,
    items,
    loadingSubfolders,
    onCancel,
    renameWorkspace,
    submitting,
    validation.firstError,
  ])

  const formatMenuItems = useMemo<readonly MenuEntry[]>(() =>
    NAME_FORMATS.map(fmt => ({
      id: fmt,
      label: t(formatLocaleKey(fmt)),
    })), [t])

  const actionsDisabled = submitting || busy || loadingSubfolders
  const canConfirm = !actionsDisabled && items.length > 0 && validation.firstError === null
  const activeError = error ?? validation.firstError

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        closeLabel={t('close')}
        title={t('title')}
        className="dsh-wc-modal"
        footer={(
          <>
            <Button variant="outline" disabled={submitting} onClick={handleClose}>
              {t('cancel')}
            </Button>
            <Button variant="primary" disabled={!canConfirm} onClick={() => { void handleConfirm() }}>
              {submitting
                ? t('confirming')
                : items.length > 0
                  ? t('confirmCount', { count: items.length })
                  : t('confirm')}
            </Button>
          </>
        )}
      >
        <div className="dsh-wc-body" data-dsh-workspace-creator="">
          <div className="dsh-wc-toolbar">
            <span className="dsh-wc-section-label">{t('selectFolders')}</span>
            <Menu
              open={formatMenuOpen}
              onClose={() => { setFormatMenuOpen(false) }}
              items={formatMenuItems}
              selectedId={format ?? undefined}
              onSelect={(id) => {
                const next = id as NameFormat
                setFormat(current => (current === next ? null : next))
                setFormatMenuOpen(false)
              }}
              align="end"
              dense
              portal
              anchor={(
                <Button
                  variant="outline"
                  size="sm"
                  className="dsh-wc-format-trigger"
                  data-placeholder={format === null ? 'true' : undefined}
                  aria-label={t('format.label')}
                  aria-haspopup="menu"
                  aria-expanded={formatMenuOpen}
                  disabled={actionsDisabled}
                  onClick={() => { setFormatMenuOpen(current => !current) }}
                >
                  <span className="dsh-wc-format-value">
                    {format === null ? t('format.label') : t(formatLocaleKey(format))}
                  </span>
                  <IconChevronDownOutlineRegular size={12} />
                </Button>
              )}
            />
          </div>

          <div className="dsh-wc-card">
            <div className="dsh-wc-list" role="list" aria-label={t('selectFolders')}>
              {items.length === 0
                ? <div className="dsh-wc-empty">{t('empty')}</div>
                : items.map((item) => {
                    const displayName = effectiveName(item)
                    const isEditing = editingKey === item.key
                    const alreadyExists = existingByPath.has(item.key)
                    const invalid = validation.invalidKeys.has(item.key)

                    return (
                      <div
                        key={item.key}
                        className="dsh-wc-row"
                        role="listitem"
                        data-invalid={invalid ? 'true' : undefined}
                      >
                        <IconFolderCloseRegular size={16} className="dsh-wc-row-icon" />
                        {isEditing
                          ? (
                              <Input
                                ref={editInputRef}
                                className="dsh-wc-name-input"
                                value={editingDraft}
                                aria-label={t('nameInputLabel')}
                                onChange={(event) => { setEditingDraft(event.target.value) }}
                                onBlur={() => { commitEdit(item.key, editingDraft) }}
                                onCompositionStart={() => { composingRef.current = true }}
                                onCompositionEnd={() => { composingRef.current = false }}
                                onKeyDown={(event) => {
                                  if (event.key === 'Escape') {
                                    event.preventDefault()
                                    event.stopPropagation()
                                    cancelEdit()
                                    return
                                  }
                                  if (event.key === 'Enter' && !composingRef.current) {
                                    event.preventDefault()
                                    commitEdit(item.key, editingDraft)
                                  }
                                }}
                              />
                            )
                          : (
                              <div className="dsh-wc-name-cell">
                                <button
                                  type="button"
                                  className="dsh-wc-name-btn"
                                  title={`${item.path} — ${t('editName')}`}
                                  disabled={actionsDisabled}
                                  onClick={() => { startEdit(item) }}
                                >
                                  <span className="dsh-wc-name-text">{displayName}</span>
                                  {alreadyExists && <Tag tone="quiet">{t('alreadyAdded')}</Tag>}
                                  <IconEditOutlineRegular size={12} className="dsh-wc-edit-hint" />
                                </button>
                              </div>
                            )}
                        <button
                          type="button"
                          className="dsh-wc-remove"
                          aria-label={`${t('remove')} ${displayName}`}
                          disabled={actionsDisabled}
                          onClick={() => { removeItem(item.key) }}
                        >
                          <IconCloseOutlineRegular size={11} />
                        </button>
                      </div>
                    )
                  })}
            </div>

            <div className="dsh-wc-actions">
              <button
                type="button"
                className="dsh-wc-add-btn"
                data-modal-autofocus
                disabled={actionsDisabled}
                onClick={() => {
                  setError(null)
                  setNotice(null)
                  setPickMode('single')
                }}
              >
                <IconPlusOutlineRegular size={14} />
                <span>{t('addFolder')}</span>
              </button>
              <button
                type="button"
                className="dsh-wc-add-btn"
                disabled={actionsDisabled}
                onClick={() => {
                  setError(null)
                  setNotice(null)
                  setPickMode('subfolders')
                }}
              >
                <IconWorkspaceTreeOutlineRegular size={14} />
                <span>{loadingSubfolders ? t('loadingSubfolders') : t('addSubfolders')}</span>
              </button>
            </div>
          </div>

          {notice !== null && activeError === null && (
            <div className="dsh-wc-notice" role="status">{notice}</div>
          )}
          {activeError !== null && (
            <div className="dsh-wc-error" role="alert">{activeError}</div>
          )}
        </div>
      </Modal>

      {renderFactorySlot(
        'directory.browser',
        {
          open: open && pickMode !== null,
          busy: loadingSubfolders,
          onPicked: handleDirectoryPicked,
          onCancel: handleDirectoryCancel,
          onError: handleDirectoryError,
        },
        { fallback: null },
      )}
    </>
  )
}
