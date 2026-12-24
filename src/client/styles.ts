import { PLUGIN_ID } from '../constants'

export function mountWorkspaceCreatorStyles(): () => void {
  const style = document.createElement('style')
  style.dataset.plugin = PLUGIN_ID
  style.dataset.pluginCss = PLUGIN_ID
  style.textContent = `
.dsh-wc-modal {
  width: min(460px, 100%);
}
.dsh-wc-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dsh-wc-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.dsh-wc-section-label {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wc-format-trigger {
  gap: 6px;
  max-width: 180px;
}
.dsh-wc-format-trigger[data-placeholder="true"] .dsh-wc-format-value {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wc-format-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-wc-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: var(--dsh-hairline-width, 1px) solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-wc-list {
  display: flex;
  flex-direction: column;
  max-height: 280px;
  overflow-y: auto;
}
.dsh-wc-empty {
  padding: 24px 16px;
  text-align: center;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wc-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  height: 40px;
  min-height: 40px;
  max-height: 40px;
  padding: 0 8px 0 12px;
  box-sizing: border-box;
  border-bottom: var(--dsh-hairline-width, 1px) solid var(--dsw-alias-border-l1);
}
.dsh-wc-row:last-child {
  border-bottom: none;
}
.dsh-wc-row[data-invalid="true"] {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 6%, transparent);
}
.dsh-wc-row-icon {
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wc-name-cell {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}
.dsh-wc-name-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-wc-name-btn:hover:not(:disabled) .dsh-wc-edit-hint {
    opacity: 1;
  }
}
.dsh-wc-name-btn:focus-visible {
  outline: 1.5px solid var(--dsw-alias-state-business-primary);
  outline-offset: -1.5px;
}
.dsh-wc-name-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-wc-edit-hint {
  flex: none;
  opacity: 0;
  color: var(--dsw-alias-label-tertiary);
  transition: opacity var(--ds-transition-duration, 150ms) ease;
}
.dsh-wc-name-input {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  height: 28px;
  padding: 0 6px;
  margin: 0 -6px;
  border-radius: var(--dsw-radius-sm);
}
.dsh-wc-name-input input {
  font-size: 13px;
  line-height: 20px;
}
.dsh-wc-remove {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-wc-remove:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-wc-remove:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.dsh-wc-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: var(--dsh-hairline-width, 1px) solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-wc-add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 12px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wc-add-btn + .dsh-wc-add-btn {
  border-left: var(--dsh-hairline-width, 1px) solid var(--dsw-alias-border-l2);
}
@media (hover: hover) {
  .dsh-wc-add-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-wc-add-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.dsh-wc-notice {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wc-error {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
`
  document.head.append(style)
  return () => {
    style.remove()
  }
}
