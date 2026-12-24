window.__ModuleLoader__.load({id:"dsh-workspace-creator",factory:(require)=>{var module={exports:{}};var exports=module.exports;
Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});let e=require("@deepseek-ai/dsh-client-ui-primitives/client"),t=require("react"),n=require("react/jsx-runtime");const r=`dsh-workspace-creator`,i=`workspaceCreator`,a=`sidebar.workspaces.directoryFlow`,o=[`lowerCase`,`upperCase`,`kebabCase`,`snakeCase`,`camelCase`,`pascalCase`,`titleCase`],s={title:`添加工作区`,close:`关闭`,cancel:`取消`,confirm:`确认添加`,confirmCount:`确认添加 ({count})`,confirming:`正在添加…`,selectFolders:`选择目录`,empty:`暂未添加目录，点击下方按钮选择`,addFolder:`添加目录`,addSubfolders:`添加所有子目录`,loadingSubfolders:`正在读取子目录…`,remove:`移除`,editName:`点击编辑名称`,nameInputLabel:`工作区名称`,alreadyAdded:`已添加`,"format.label":`名称格式`,"format.lowerCase":`lowerCase`,"format.upperCase":`UPPERCASE`,"format.kebabCase":`kebab-case`,"format.snakeCase":`snake_case`,"format.camelCase":`camelCase`,"format.pascalCase":`PascalCase`,"format.titleCase":`Title Case`,"notice.noSubfolders":`所选目录下没有可添加的子目录。`,"notice.truncated":`子目录较多，已加载前 {count} 个目录。`,"error.duplicateName":`工作区名称“{name}”重复，请点击对应项修改名称。`,"error.emptyName":`工作区名称不能为空。`},c={title:`Add Workspaces`,close:`Close`,cancel:`Cancel`,confirm:`Add`,confirmCount:`Add ({count})`,confirming:`Adding…`,selectFolders:`Select Folder(s)`,empty:`No folders selected yet. Use the actions below to add.`,addFolder:`Add Folder`,addSubfolders:`Add Subfolders`,loadingSubfolders:`Loading subfolders…`,remove:`Remove`,editName:`Click to rename`,nameInputLabel:`Workspace name`,alreadyAdded:`Added`,"format.label":`Name format`,"format.lowerCase":`lowerCase`,"format.upperCase":`UPPERCASE`,"format.kebabCase":`kebab-case`,"format.snakeCase":`snake_case`,"format.camelCase":`camelCase`,"format.pascalCase":`PascalCase`,"format.titleCase":`Title Case`,"notice.noSubfolders":`No subfolders found in the selected directory.`,"notice.truncated":`Loaded the first {count} subfolders.`,"error.duplicateName":`Duplicate workspace name "{name}". Click the item to rename it.`,"error.emptyName":`Workspace name cannot be empty.`};function l(){let e=document.createElement(`style`);return e.dataset.plugin=r,e.dataset.pluginCss=r,e.textContent=`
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
`,document.head.append(e),()=>{e.remove()}}const u=`\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}`,d=RegExp(`([A-Za-z0-9])([${u}])`,`gu`),f=RegExp(`([${u}])([A-Za-z0-9])`,`gu`);function p(e){return e.replace(/([A-Z]+)([A-Z][a-z])/gu,`$1 $2`).replace(/([a-z0-9])([A-Z])/gu,`$1 $2`).replace(d,`$1 $2`).replace(f,`$1 $2`).split(/[\s\-_./\\]+/u).map(e=>e.trim()).filter(Boolean)}function m(e){return e.length===0?``:`${e[0].toUpperCase()}${e.slice(1).toLowerCase()}`}function h(e,t){if(t===null)return e;if(t===`lowerCase`)return e.toLowerCase();if(t===`upperCase`)return e.toUpperCase();let n=p(e);if(n.length===0)return e;switch(t){case`kebabCase`:return n.map(e=>e.toLowerCase()).join(`-`);case`snakeCase`:return n.map(e=>e.toLowerCase()).join(`_`);case`camelCase`:return n.map((e,t)=>t===0?e.toLowerCase():m(e)).join(``);case`pascalCase`:return n.map(m).join(``);case`titleCase`:return n.map(m).join(` `)}}function g(e){let t=e.replace(/\\/gu,`/`);if(/^[A-Z]:\/+$/iu.test(t))return`${t.slice(0,2).toLowerCase()}/`;let n=t.length>1?t.replace(/\/+$/u,``):t;return/^[A-Z]:/iu.test(n)?n.toLowerCase():n}function _(e){let t=e.replace(/\\/gu,`/`),n=t.length>1?t.replace(/\/+$/u,``):t;if(/^[A-Z]:$/iu.test(n))return`${n}/`;let r=n.lastIndexOf(`/`);return r===-1?n:n.slice(r+1)||n}async function v(e,t){let n=`/api/dsh-workspace-creator/subdirectories?path=${encodeURIComponent(e)}`,r=await fetch(n,{method:`GET`,credentials:`same-origin`,signal:t}),i=await r.json().catch(()=>null);if(!r.ok){let e=i&&typeof i.error==`string`?i.error:`Failed to list subdirectories (HTTP ${r.status})`;throw Error(e)}if(!i||!Array.isArray(i.entries))throw Error(`Invalid subdirectories response from host.`);return i}function y(e){return`format.${e}`}function b({open:r,busy:i,onCancel:a,useWorkspaces:s,createWorkspace:c,renameWorkspace:l,renderFactorySlot:u,t:d}){let f=s(e=>e.items),[p,m]=(0,t.useState)([]),[b,x]=(0,t.useState)(null),[S,C]=(0,t.useState)(!1),[w,T]=(0,t.useState)(null),[E,D]=(0,t.useState)(!1),[O,k]=(0,t.useState)(!1),[A,j]=(0,t.useState)(null),[M,N]=(0,t.useState)(``),[P,F]=(0,t.useState)(null),[I,L]=(0,t.useState)(null),R=(0,t.useRef)(null),z=(0,t.useRef)(!1),B=(0,t.useRef)(null),V=(0,t.useRef)(!1);(0,t.useEffect)(()=>{let e=r&&!V.current,t=!r&&V.current;V.current=r,e?(m([]),x(null),C(!1),T(null),D(!1),k(!1),j(null),N(``),F(null),L(null)):t&&(B.current?.abort(),B.current=null,T(null),C(!1),j(null))},[r]),(0,t.useEffect)(()=>()=>{B.current?.abort(),B.current=null},[]),(0,t.useEffect)(()=>{if(A===null)return;let e=R.current;e&&(e.focus(),e.select())},[A]);let H=(0,t.useMemo)(()=>{let e=/* @__PURE__ */ new Map;for(let t of f)e.set(g(t.path),t);return e},[f]),U=(0,t.useCallback)(e=>e.customName??h(e.rawName,b),[b]),W=(0,t.useMemo)(()=>{let e=/* @__PURE__ */ new Set,t=null,n=/* @__PURE__ */ new Map;for(let r of p){let i=U(r).trim();if(i===``){e.add(r.key),t??=d(`error.emptyName`);continue}if(f.some(e=>g(e.path)!==r.key&&e.title===i)){e.add(r.key),t??=d(`error.duplicateName`,{name:i});continue}let a=n.get(i);a===void 0?n.set(i,r.key):(e.add(a),e.add(r.key),t??=d(`error.duplicateName`,{name:i}))}return{invalidKeys:e,firstError:t}},[U,f,p,d]),G=(0,t.useCallback)(e=>{m(t=>{let n=new Set(t.map(e=>e.key)),r=[];for(let t of e){let e=g(t.path);n.has(e)||(n.add(e),r.push({key:e,path:t.path,rawName:t.name??_(t.path)}))}return r.length>0?[...t,...r]:t})},[]),K=(0,t.useCallback)(e=>{O||E||(j(e.key),N(U(e)),L(null))},[U,E,O]),q=(0,t.useCallback)((e,t)=>{let n=t.trim();m(t=>t.map(t=>{if(t.key!==e)return t;let r=h(t.rawName,b);return n===``||n===r?{key:t.key,path:t.path,rawName:t.rawName}:{...t,customName:n}})),j(t=>t===e?null:t)},[b]),J=(0,t.useCallback)(()=>{j(null),N(``)},[]),Y=(0,t.useCallback)(e=>{m(t=>t.filter(t=>t.key!==e)),j(t=>t===e?null:t),L(null)},[]),X=(0,t.useCallback)(()=>{O||i||(B.current?.abort(),B.current=null,T(null),C(!1),j(null),a())},[i,a,O]),Z=(0,t.useCallback)(e=>{let t=w;if(T(null),L(null),F(null),t===`single`)G([{path:e}]);else if(t===`subfolders`){B.current?.abort();let t=new AbortController;B.current=t,D(!0),v(e,t.signal).then(e=>{t.signal.aborted||(e.entries.length===0?F(d(`notice.noSubfolders`)):(G(e.entries),e.truncated&&F(d(`notice.truncated`,{count:e.entries.length}))))}).catch(e=>{t.signal.aborted||L(e instanceof Error?e.message:String(e))}).finally(()=>{B.current===t&&(B.current=null,D(!1))})}},[G,w,d]),ee=(0,t.useCallback)(()=>{T(null)},[]),te=(0,t.useCallback)(e=>{T(null),L(e)},[]),ne=(0,t.useCallback)(async()=>{if(O||i||E||p.length===0||W.firstError!==null)return;A!==null&&q(A,M),k(!0),L(null),F(null);let e=[...p].reverse(),t=/* @__PURE__ */ new Set,n=null;for(let r of e)try{let e=await c({path:r.path}),n=U(r).trim();n!==``&&n!==e.title&&await l(e.workspaceId,n),t.add(r.key)}catch(e){n=e instanceof Error?e.message:String(e);break}k(!1),n===null?(m([]),a()):(m(e=>e.filter(e=>!t.has(e.key))),L(n))},[i,q,c,M,A,U,p,E,a,l,O,W.firstError]),re=(0,t.useMemo)(()=>o.map(e=>({id:e,label:d(y(e))})),[d]),Q=O||i||E,ie=!Q&&p.length>0&&W.firstError===null,$=I??W.firstError;return/* @__PURE__ */ (0,n.jsxs)(n.Fragment,{children:[/* @__PURE__ */ (0,n.jsx)(e.Modal,{open:r,onClose:X,closeLabel:d(`close`),title:d(`title`),className:`dsh-wc-modal`,footer:/* @__PURE__ */ (0,n.jsxs)(n.Fragment,{children:[/* @__PURE__ */ (0,n.jsx)(e.Button,{variant:`outline`,disabled:O,onClick:X,children:d(`cancel`)}),/* @__PURE__ */ (0,n.jsx)(e.Button,{variant:`primary`,disabled:!ie,onClick:()=>{ne()},children:O?d(`confirming`):p.length>0?d(`confirmCount`,{count:p.length}):d(`confirm`)})]}),children:/* @__PURE__ */ (0,n.jsxs)(`div`,{className:`dsh-wc-body`,"data-dsh-workspace-creator":``,children:[/* @__PURE__ */ (0,n.jsxs)(`div`,{className:`dsh-wc-toolbar`,children:[/* @__PURE__ */ (0,n.jsx)(`span`,{className:`dsh-wc-section-label`,children:d(`selectFolders`)}),/* @__PURE__ */ (0,n.jsx)(e.Menu,{open:S,onClose:()=>{C(!1)},items:re,selectedId:b??void 0,onSelect:e=>{let t=e;x(e=>e===t?null:t),C(!1)},align:`end`,dense:!0,portal:!0,anchor:/* @__PURE__ */ (0,n.jsxs)(e.Button,{variant:`outline`,size:`sm`,className:`dsh-wc-format-trigger`,"data-placeholder":b===null?`true`:void 0,"aria-label":d(`format.label`),"aria-haspopup":`menu`,"aria-expanded":S,disabled:Q,onClick:()=>{C(e=>!e)},children:[/* @__PURE__ */ (0,n.jsx)(`span`,{className:`dsh-wc-format-value`,children:d(b===null?`format.label`:y(b))}),/* @__PURE__ */ (0,n.jsx)(e.IconChevronDownOutlineRegular,{size:12})]})})]}),/* @__PURE__ */ (0,n.jsxs)(`div`,{className:`dsh-wc-card`,children:[/* @__PURE__ */ (0,n.jsx)(`div`,{className:`dsh-wc-list`,role:`list`,"aria-label":d(`selectFolders`),children:p.length===0?/* @__PURE__ */ (0,n.jsx)(`div`,{className:`dsh-wc-empty`,children:d(`empty`)}):p.map(t=>{let r=U(t),i=A===t.key,a=H.has(t.key),o=W.invalidKeys.has(t.key);return/* @__PURE__ */ (0,n.jsxs)(`div`,{className:`dsh-wc-row`,role:`listitem`,"data-invalid":o?`true`:void 0,children:[/* @__PURE__ */ (0,n.jsx)(e.IconFolderCloseRegular,{size:16,className:`dsh-wc-row-icon`}),i?/* @__PURE__ */ (0,n.jsx)(e.Input,{ref:R,className:`dsh-wc-name-input`,value:M,"aria-label":d(`nameInputLabel`),onChange:e=>{N(e.target.value)},onBlur:()=>{q(t.key,M)},onCompositionStart:()=>{z.current=!0},onCompositionEnd:()=>{z.current=!1},onKeyDown:e=>{e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),J()):e.key===`Enter`&&!z.current&&(e.preventDefault(),q(t.key,M))}}):/* @__PURE__ */ (0,n.jsx)(`div`,{className:`dsh-wc-name-cell`,children:/* @__PURE__ */ (0,n.jsxs)(`button`,{type:`button`,className:`dsh-wc-name-btn`,title:`${t.path} — ${d(`editName`)}`,disabled:Q,onClick:()=>{K(t)},children:[/* @__PURE__ */ (0,n.jsx)(`span`,{className:`dsh-wc-name-text`,children:r}),a&&/* @__PURE__ */ (0,n.jsx)(e.Tag,{tone:`quiet`,children:d(`alreadyAdded`)}),/* @__PURE__ */ (0,n.jsx)(e.IconEditOutlineRegular,{size:12,className:`dsh-wc-edit-hint`})]})}),/* @__PURE__ */ (0,n.jsx)(`button`,{type:`button`,className:`dsh-wc-remove`,"aria-label":`${d(`remove`)} ${r}`,disabled:Q,onClick:()=>{Y(t.key)},children:/* @__PURE__ */ (0,n.jsx)(e.IconCloseOutlineRegular,{size:11})})]},t.key)})}),/* @__PURE__ */ (0,n.jsxs)(`div`,{className:`dsh-wc-actions`,children:[/* @__PURE__ */ (0,n.jsxs)(`button`,{type:`button`,className:`dsh-wc-add-btn`,"data-modal-autofocus":!0,disabled:Q,onClick:()=>{L(null),F(null),T(`single`)},children:[/* @__PURE__ */ (0,n.jsx)(e.IconPlusOutlineRegular,{size:14}),/* @__PURE__ */ (0,n.jsx)(`span`,{children:d(`addFolder`)})]}),/* @__PURE__ */ (0,n.jsxs)(`button`,{type:`button`,className:`dsh-wc-add-btn`,disabled:Q,onClick:()=>{L(null),F(null),T(`subfolders`)},children:[/* @__PURE__ */ (0,n.jsx)(e.IconWorkspaceTreeOutlineRegular,{size:14}),/* @__PURE__ */ (0,n.jsx)(`span`,{children:d(E?`loadingSubfolders`:`addSubfolders`)})]})]})]}),P!==null&&$===null&&/* @__PURE__ */ (0,n.jsx)(`div`,{className:`dsh-wc-notice`,role:`status`,children:P}),$!==null&&/* @__PURE__ */ (0,n.jsx)(`div`,{className:`dsh-wc-error`,role:`alert`,children:$})]})}),u(`directory.browser`,{open:r&&w!==null,busy:E,onPicked:Z,onCancel:ee,onError:te},{fallback:null})]})}const x=[`slots`,`locale`,`workspaces`];function S(e){e.effect(()=>e.locale.register(i,{zh:s,en:c}),`${r}: locale`),e.effect(l,`${r}: styles`);let t=()=>({createWorkspace:t=>e.workspaces.create(t),renameWorkspace:(t,n)=>e.workspaces.rename(t,n)});e.slots.inject(a,()=>{let n,o=()=>{let o=e.slots.entries(a).some(e=>e.registrant!==r);if(o&&n===void 0)n=e.slots.register({name:a,priority:-100,registrant:r,locale:i,inject:t},b);else if(!o&&n!==void 0){let e=n;n=void 0,e()}};o();let s=e.slots.subscribe(a,o);return()=>{s(),n?.(),n=void 0}})}exports.apply=S,exports.inject=x;
return module.exports;}});
//# sourceMappingURL=client.cjs.map