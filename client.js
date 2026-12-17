window.__ModuleLoader__.load({
  id: 'dsh-plugins-updater',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useState, useCallback, useRef, useSyncExternalStore } = React

    const NS = 'pluginUpdater'
    const PANEL_ID = 'plugin-updater'

    /* ------------------------------------------------------------------ copy */

    // The page keeps its own dictionaries, registered with the host locale
    // service under this plugin's namespace, so its copy follows the active
    // language without depending on any other plugin's locale data.
    const zh = {
      panel: '插件更新',
      title: '插件更新',
      subtitle: '一键检查并更新全部插件，也可逐个更新',
      checkAll: '检查更新',
      checking: '正在检查…',
      refresh: '刷新列表',
      totalBundles: '已安装插件',
      updatableCount: '可更新',
      checkedAt: '上次检查：{time}',
      notChecked: '尚未检查更新',
      loading: '正在读取已安装的插件…',
      loadFailed: '读取插件列表失败：{reason}',
      remoteUnavailable: '无法连接 DSH 的插件管理器，请刷新页面后重试。',
      empty: '没有找到可以检查更新的已安装插件。',
      emptyHint: '从插件市场（npm）安装的插件可以检查新版本；从 GitHub 安装并指定了固定版本的插件也能检查。DSH 自带的插件随 DSH 一起更新。',
      colName: '插件',
      colVersion: '当前版本',
      colLatest: '最新版本',
      colStatus: '状态',
      colAction: '操作',
      statusUnknown: '未检查',
      statusLatest: '已是最新',
      statusOutdated: '有新版本',
      statusChecking: '检查中',
      statusError: '检查失败',
      statusNotUpdatable: '不可更新',
      statusBlocked: '有新版本，但当前无法安装',
      recheck: '重新检查',
      update: '更新',
      updating: '正在更新…',
      confirmUpdate: '将“{name}”从 {from} 更新到 {to}。更新期间插件会先卸载再重新安装，完成后可能需要重启 DSH。',
      updateNow: '开始更新',
      cancel: '取消',
      close: '关闭',
      updateApplied: '“{name}”已更新到 {version}。',
      updateRestart: '“{name}”已更新到 {version}，请重启 DSH 使更改生效。',
      updateOverridden: '“{name}”已更新到 {version}，但被更高优先级的配置覆盖，当前未生效。',
      updateFailed: '更新失败：{reason}',
      updateRestored: '已恢复到更新前的版本。',
      updateRestoreFailed: '恢复原版本也失败了，请在「插件」页面手动确认。',
      updateCancelled: '更新已取消。',
      updateLost: '没有收到 DSH 的回应，更新可能仍在后台进行，请在「插件」页面确认结果。',
      retry: '重试',
      updateAll: '一键更新全部',
      updateAllNow: '全部更新',
      confirmUpdateAll: '将一次更新以下 {count} 个插件。每个插件会依次卸载并重新安装，完成后可能需要在 DSH 中确认或重启。',
      bulkProgress: '正在更新 {done}/{total}：{name}',
      bulkUpdated: '已更新 {count} 个：{names}',
      bulkFailed: '{count} 个更新失败：{names}',
      bulkRestart: '其中 {count} 个需要重启 DSH 才生效。',
      bulkCancelled: '{count} 个已取消。',
      bulkNothing: '所有插件都已是最新版本，无需更新。',
      errorNetwork: '无法连接 npm 插件仓库，请检查网络或代理设置。',
      errorNotFound: '在 npm 仓库里没有找到这个插件。',
      errorNotUpdatable: '这个插件不是从插件市场安装的，没有可查询的新版本。',
      errorGeneric: '检查失败',
      hintGitHost: '这个插件来自 GitHub 以外的代码托管网站，暂不支持在这里检查更新。',
      hintGitUnpinned: '这个插件从 GitHub 安装，但安装时没有指定固定版本，所以无法判断有没有新版。想让它能自动检查，可以指定版本重新安装一次。',
      hintNoSource: '读不到这个插件的安装来源，无法判断有没有新版。',
      hintLocalInstall: '这个插件是直接从本地文件夹安装的，没有公开的版本记录可供比较。需要更新时，替换该文件夹中的文件即可。',
      hintGitUnparsed: '无法识别这个插件是从哪里安装的，因此不能自动检查更新。',
      hintManaged: '这是 DSH 自带的插件管理组件，不能卸载或替换。',
      hintUnresolved: '无法识别这个插件的安装方式，因此不能自动检查更新。',
      errorGitLimit: 'GitHub 查询次数暂时用完（每小时 60 次），请稍后再试。',
      errorVersion: '这个插件的版本号不符合常见格式，无法比较新旧，不能自动检查更新。',
      rebootNote: '更新会替换磁盘上的插件文件。正在运行的插件可能需要重启 DSH 后才切换到新版本。',
      notes: '更新说明',
      notesHide: '收起说明',
      notesLoading: '正在获取更新说明…',
      notesEmpty: '作者没有提供这个版本的更新说明。',
      notesNoRepository: '这个插件没有关联公开的代码仓库，无法获取更新说明。',
      notesFailed: '获取更新说明失败。',
      notesLimited: 'GitHub 查询次数暂时用完，请稍后再试。',
      notesRetry: '重试',
      notesSource: '在 GitHub 上查看原文',
      updateBadge: '有 {count} 个插件可更新',
    }

    const en = {
      panel: 'Plugin updates',
      title: 'Plugin updates',
      subtitle: 'Check and update every plugin at once, or one by one',
      checkAll: 'Check for updates',
      checking: 'Checking…',
      refresh: 'Refresh list',
      totalBundles: 'Installed plugins',
      updatableCount: 'Updates available',
      checkedAt: 'Last checked: {time}',
      notChecked: 'Not checked yet',
      loading: 'Reading installed plugins…',
      loadFailed: 'Could not read the plugin list: {reason}',
      remoteUnavailable: "Could not reach DSH's plugin manager. Reload the page and try again.",
      empty: 'No installed plugin can be checked for updates.',
      emptyHint: 'Plugins installed from the plugin market (npm) can be checked for newer versions; so can GitHub plugins installed at a specific version. Plugins shipped with DSH update together with DSH.',
      colName: 'Plugin',
      colVersion: 'Installed',
      colLatest: 'Latest',
      colStatus: 'Status',
      colAction: 'Action',
      statusUnknown: 'Not checked',
      statusLatest: 'Up to date',
      statusOutdated: 'Update available',
      statusChecking: 'Checking',
      statusError: 'Check failed',
      statusNotUpdatable: 'Not updatable',
      statusBlocked: 'A newer version exists but cannot be installed now',
      recheck: 'Check again',
      update: 'Update',
      updating: 'Updating…',
      confirmUpdate: 'Update “{name}” from {from} to {to}. The plugin is removed and reinstalled during the update; DSH may need a restart afterwards.',
      updateNow: 'Start update',
      cancel: 'Cancel',
      close: 'Close',
      updateApplied: '“{name}” was updated to {version}.',
      updateRestart: '“{name}” was updated to {version}. Restart DSH to apply the change.',
      updateOverridden: '“{name}” was updated to {version}, but a higher-priority configuration overrides it, so it is not in effect.',
      updateFailed: 'Update failed: {reason}',
      updateRestored: 'The previous version was restored.',
      updateRestoreFailed: 'Restoring the previous version also failed; check the Plugins page manually.',
      updateCancelled: 'The update was cancelled.',
      updateLost: 'DSH did not answer; the update may still be running. Check the result on the Plugins page.',
      retry: 'Retry',
      updateAll: 'Update all',
      updateAllNow: 'Update all',
      confirmUpdateAll: 'Update these {count} plugins in one go. Each is removed and reinstalled in turn; DSH may need a confirmation or restart afterwards.',
      bulkProgress: 'Updating {done}/{total}: {name}',
      bulkUpdated: 'Updated {count}: {names}',
      bulkFailed: '{count} failed: {names}',
      bulkRestart: '{count} of them need a DSH restart to take effect.',
      bulkCancelled: '{count} cancelled.',
      bulkNothing: 'All plugins are already up to date.',
      errorNetwork: 'Could not reach the npm plugin registry. Check the network or proxy settings.',
      errorNotFound: 'This plugin was not found in the npm registry.',
      errorNotUpdatable: 'This plugin was not installed from the plugin market, so it has no published versions to check.',
      errorGeneric: 'Check failed',
      hintGitHost: 'This plugin comes from a hosting site other than GitHub, so updates cannot be checked here yet.',
      hintGitUnpinned: 'This plugin was installed from GitHub without a fixed version, so there is no way to tell whether a newer release exists. To have it checked automatically, reinstall it at a specific version.',
      hintNoSource: "This plugin's install source cannot be read, so updates cannot be determined.",
      hintLocalInstall: 'This plugin was installed straight from a local folder, so there is no published version to compare against. To update it, replace the files in that folder.',
      hintGitUnparsed: 'Where this plugin was installed from cannot be recognised, so updates cannot be checked automatically.',
      hintManaged: "This is DSH's own plugin management component and cannot be removed or replaced.",
      hintUnresolved: 'How this plugin was installed cannot be recognised, so updates cannot be checked automatically.',
      errorGitLimit: 'The GitHub query limit is used up for now (60 per hour); try again later.',
      errorVersion: "This plugin's version cannot be compared with published ones, so updates cannot be checked automatically.",
      rebootNote: 'An update replaces the plugin files on disk. A plugin that is already running may only switch to the new version after DSH restarts.',
      notes: 'Release notes',
      notesHide: 'Hide notes',
      notesLoading: 'Loading release notes…',
      notesEmpty: 'The author did not provide release notes for this version.',
      notesNoRepository: 'This plugin is not linked to a public code repository, so release notes are unavailable.',
      notesFailed: 'Could not load the release notes.',
      notesLimited: 'The GitHub query limit is used up for now; try again later.',
      notesRetry: 'Retry',
      notesSource: 'View the original on GitHub',
      updateBadge: '{count} plugins can be updated',
    }

    function fill(template, params) {
      if (typeof template !== 'string') return ''
      if (params === undefined) return template
      return template.replace(/\{(\w+)\}/g, (whole, key) => {
        const value = params[key]
        return value === undefined ? whole : String(value)
      })
    }

    /**
     * A request id for one installation.
     *
     * `crypto.randomUUID` exists only in a secure context. A plain-HTTP page
     * served to a LAN address does not have one, and calling it there throws
     * before the update starts; the fallback keeps the update working and only
     * makes the id less random, which is all this id needs to be.
     */
    function requestId() {
      const crypto = globalThis.crypto
      if (crypto !== undefined && typeof crypto.randomUUID === 'function') {
        try { return crypto.randomUUID() } catch { /* fall through to the fallback */ }
      }
      return `pu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    }

    /* ----------------------------------------------------------------- style */

    const CSS = `
/* Every selector is scoped under this plugin's own root class and uses only
   --dsw-alias-* theme tokens for color, so light/dark follows the host. */
.dsh-pu-root {
  --pu-inset: clamp(24px, 4vw, 48px);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  padding: 0 var(--pu-inset);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
}

@media (max-width: 767px) {
  .dsh-pu-root { --pu-inset: 20px; }
}

.dsh-pu-root > * { flex: none; width: 100%; max-width: 960px; }

.dsh-pu-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  box-sizing: border-box;
  padding-top: 28px;
  padding-bottom: 16px;
}

.dsh-pu-heading { min-width: 0; max-width: 100%; display: flex; flex-direction: column; gap: 2px; }
.dsh-pu-title { margin: 0; font-size: 20px; font-weight: 500; line-height: 28px; }
.dsh-pu-subtitle { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-pu-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.dsh-pu-body {
  flex: 1;
  min-height: 0;
  width: calc(100% + 2 * var(--pu-inset));
  max-width: none;
  margin-inline: calc(-1 * var(--pu-inset));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  padding: 0 var(--pu-inset) 48px;
  overflow-y: auto;
  overflow-x: hidden;
}

.dsh-pu-body > * { flex: none; width: 100%; max-width: 960px; }

.dsh-pu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-pu-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dsh-pu-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-pu-btn:disabled { opacity: 0.45; cursor: default; }

.dsh-pu-btn[data-variant='primary'] {
  background: var(--dsw-alias-brand-primary);
  border-color: transparent;
  /* The brand colour is near-black in the light theme and near-white in the
     dark one, so a literal white label is invisible in dark mode (contrast
     about 1.05:1). The inverted-label token flips with the theme: white on the
     dark brand, near-black on the light one (about 9.95:1). */
  color: var(--dsw-alias-label-primary-inverted, var(--dsw-alias-bg-base));
}

.dsh-pu-btn[data-variant='primary']:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, #000);
}

.dsh-pu-btn[data-size='sm'] { height: 26px; padding: 0 10px; font-size: 12px; }

.dsh-pu-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  padding: 12px 16px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-pu-metric { display: flex; align-items: baseline; gap: 6px; font-size: 13px; color: var(--dsw-alias-label-secondary); }
.dsh-pu-metric strong { font-size: 18px; font-weight: 500; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.dsh-pu-metric[data-tone='warn'] strong { color: var(--dsw-alias-state-warn-primary); }
.dsh-pu-spacer { flex: 1; }
.dsh-pu-stamp { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }

.dsh-pu-table {
  display: flex;
  flex-direction: column;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-pu-thead,
.dsh-pu-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 110px 190px 264px;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
}

.dsh-pu-thead {
  height: 34px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}

.dsh-pu-row {
  min-height: 58px;
  padding-block: 10px;
  row-gap: 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}

.dsh-pu-row:last-child { border-bottom: 0; }
.dsh-pu-ident { min-width: 0; display: flex; flex-direction: column; gap: 2px; }

.dsh-pu-name {
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-pu-desc {
  font-size: 12px;
  line-height: 16px;
  color: var(--dsw-alias-label-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-pu-ver { font-size: 13px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-pu-ver[data-latest='true'] { color: var(--dsw-alias-state-success-primary); font-weight: 500; }

.dsh-pu-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  box-sizing: border-box;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 12px;
  line-height: 1;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}

.dsh-pu-chip[data-tone='ok'] { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); }
.dsh-pu-chip[data-tone='warn'] { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, transparent); }
.dsh-pu-chip[data-tone='error'] { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); }
.dsh-pu-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }

.dsh-pu-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
.dsh-pu-status { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; }
.dsh-pu-reason {
  max-width: 100%;
  font-size: 11px;
  line-height: 15px;
  /* A "not updatable" hint is normal, not a failure; only a failed check is
     drawn in the error colour. */
  color: var(--dsw-alias-label-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-pu-reason[data-tone='error'] { color: var(--dsw-alias-state-error-primary); }

.dsh-pu-message {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 13px;
  line-height: 20px;
}

.dsh-pu-message[data-tone='error'] { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }
.dsh-pu-message[data-tone='ok'] { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, transparent); }
.dsh-pu-message[data-tone='warn'] { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); }
.dsh-pu-message-text { flex: 1; min-width: 200px; }

.dsh-pu-empty { padding: 28px 16px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-pu-empty p { margin: 0; }

.dsh-pu-detail {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding-top: 10px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-pu-detail-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dsh-pu-detail-text { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }

.dsh-pu-confirm {
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  padding: 14px 16px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-pu-confirm-lead { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }
.dsh-pu-confirm-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  max-height: 320px;
  overflow-y: auto;
}
.dsh-pu-confirm-list li {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-pu-confirm-list li:first-child { padding-top: 0; }
.dsh-pu-confirm-list li:last-child { padding-bottom: 0; border-bottom: 0; }
.dsh-pu-confirm-item { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.dsh-pu-confirm-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-pu-confirm-ver { flex: none; font-size: 13px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsh-pu-confirm-foot { display: flex; justify-content: flex-end; gap: 8px; }

.dsh-pu-link {
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 12px;
  line-height: inherit;
  color: var(--dsw-alias-label-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.dsh-pu-link:hover { opacity: 0.72; }
.dsh-pu-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-pu-notes-section { display: flex; flex-direction: column; gap: 6px; }
.dsh-pu-notes-label { margin: 0; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-pu-notes {
  max-height: 240px;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.dsh-pu-notes[data-state='muted'] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-pu-notes p { margin: 0 0 8px; white-space: pre-wrap; }
.dsh-pu-notes ul, .dsh-pu-notes ol { margin: 0 0 8px; padding-left: 20px; }
.dsh-pu-notes li { margin: 2px 0; }
.dsh-pu-notes h3, .dsh-pu-notes h4 { margin: 10px 0 6px; font-size: 13px; font-weight: 600; line-height: 20px; }
.dsh-pu-notes > :first-child { margin-top: 0; }
.dsh-pu-notes > :last-child { margin-bottom: 0; }
.dsh-pu-notes code {
  padding: 1px 3px;
  border-radius: 3px;
  background: var(--dsw-alias-bg-layer-2);
  font-family: var(--dsw-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
}
.dsh-pu-notes pre {
  margin: 0 0 8px;
  padding: 8px 10px;
  overflow-x: auto;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11.5px;
  line-height: 17px;
}
.dsh-pu-notes pre code { padding: 0; background: none; }
.dsh-pu-notes a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.dsh-pu-notes p.dsh-pu-notes-source { margin: 8px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.dsh-pu-badge { display: inline-flex; align-items: center; }
.dsh-pu-badge-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-state-warn-primary);
  /* A ring in the sidebar fill keeps the dot legible where it overlaps the
     panel icon in the collapsed rail. */
  box-shadow: 0 0 0 2px var(--dsw-specific-sidebar-fill, transparent);
}
.dsh-pu-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 880px) {
  .dsh-pu-thead { display: none; }
  .dsh-pu-row { grid-template-columns: minmax(0, 1fr) auto; row-gap: 8px; }
  .dsh-pu-actions { grid-column: 1 / -1; grid-row: auto; justify-content: flex-start; }
  .dsh-pu-cell-version { display: none; }
}
`

    /* ----------------------------------------------------------------- icons */

    function IconRefresh({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false',
      },
        h('path', { d: 'M3.5 12a8.5 8.5 0 0 1 14.4-6.1L21 9', key: 'a' }),
        h('path', { d: 'M21 4v5h-5', key: 'b' }),
        h('path', { d: 'M20.5 12a8.5 8.5 0 0 1-14.4 6.1L3 15', key: 'c' }),
        h('path', { d: 'M3 20v-5h5', key: 'd' }))
    }

    function PanelIcon({ size = 18 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false',
      },
        h('path', { d: 'M12 3.5a8.5 8.5 0 1 1-8.06 5.77', key: 'a' }),
        h('path', { d: 'M3.5 4.6v4.4h4.4', key: 'b' }),
        h('path', { d: 'M12 8.2v4.4l2.9 1.7', key: 'c' }))
    }

    /* ------------------------------------------------------------ presentation */

    // Only a Host that says "network" failed on the network; an unknown
    // problem must not be reported as a proxy misconfiguration.
    const NETWORK_PROBLEMS = new Set(['network'])

    const STATUS_COPY = {
      unknown: ['statusUnknown', 'normal'],
      latest: ['statusLatest', 'ok'],
      outdated: ['statusOutdated', 'warn'],
      checking: ['statusChecking', 'normal'],
      error: ['statusError', 'error'],
      notUpdatable: ['statusNotUpdatable', 'normal'],
      blocked: ['statusBlocked', 'warn'],
      updating: ['updating', 'normal'],
    }

    /**
     * Whether the Host can install a listed version in place of the installed
     * one, mirroring the Plugins page: it must declare a bundle and accept the
     * running DSH version. `bundle` is treated as satisfied when the Host omits
     * it, so a Host that stops sending the flag does not hide every update.
     */
    function installable(version) {
      return version.bundle !== false && version.incompatible === undefined
    }

    /**
     * The version an update would install, chosen exactly as the Plugins page
     * chooses it: the newest listed version that is installable, not
     * deprecated, and not a prerelease. Taking `versions[0]` instead would
     * offer a prerelease, a deprecated release, or a build this DSH refuses,
     * and the update would then fail after the user confirmed it.
     */
    function updateCandidate(list) {
      if (list === undefined || list === null || list.status !== 'listed') return undefined
      const versions = Array.isArray(list.versions) ? list.versions : []
      return versions.find(version => version !== null && typeof version === 'object'
        && typeof version.version === 'string'
        && installable(version) && version.deprecated === undefined && !version.prerelease)
    }

    /**
     * Whether the Host can replace this bundle with a newer registry version.
     *
     * `BundleInfo.update` is authoritative when the Host sends it. This Host
     * version omits the field for every bundle, so the decision falls back to
     * the same facts the Host's own eligibility check reads: a third-party
     * bundle installed in this profile, whose saved source is a plain registry
     * spec under its own name. A `link:` path, a `git+…` URL, and an `npm:`
     * alias are not updatable this way, and a bundle carrying plugin
     * management cannot be removed, so it cannot be replaced either.
     */
    function updateKind(bundle) {
      if (bundle.update === 'registry' || bundle.update === 'git') return bundle.update
      if (bundle.installed !== true || bundle.availability !== 'profile' || bundle.official === true) return undefined
      if (bundle.readOnlyReason !== undefined) return undefined
      const source = bundle.source
      if (typeof source !== 'string' || source.length === 0) return undefined
      if (/^(?:link:|file:|portal:|git\+|git:|https?:\/\/|github:)/i.test(source)) {
        return /^git[+:]|^https?:\/\/.*\.git(?:#|$)/i.test(source) && /[#@][0-9a-f]{40}\b/i.test(source) ? 'git' : undefined
      }
      // A registry spec names `name@range`; an `npm:`-aliased range is another package.
      const at = source.startsWith('@') ? source.indexOf('@', source.indexOf('/')) : source.indexOf('@')
      if (at <= 0) return undefined
      const packageName = source.slice(0, at)
      const range = source.slice(at + 1)
      if (packageName !== bundle.name) return undefined
      if (range.length > 0 && range.includes(':')) return undefined
      return 'registry'
    }

    /** A commit the Host accepts as a pinned Git target. */
    const FULL_COMMIT = /^[0-9a-f]{40}$/i

    /**
     * Read a saved Git source into repository coordinates.
     *
     * The normalisation mirrors the Host's own `pinnedGitOrigin`, so a spec
     * rebuilt from these parts names the same repository directory the copy was
     * installed from — the Host refuses a spec that does not.
     * @param source - `BundleInfo.source`.
     * @returns the parts, or undefined when the source is not a Git install.
     */
    function gitInstall(source) {
      if (typeof source !== 'string' || source.length === 0) return undefined
      const hash = source.indexOf('#')
      if (hash === -1) return undefined
      const location = source.slice(0, hash)
        .replace(/^(github|gitlab|bitbucket|gist):/i, (_prefix, shorthand) => `${shorthand.toLowerCase()}.com/`)
        .replace(/^git\+/i, '')
        .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
        .replace(/^[^@/]+@/, '')
        .replace(/^([^/:]+):(?!\d)/, '$1/')
        .replace(/\/+$/, '')
        .replace(/\.git$/i, '')
        .replace(/^[^/]+/, host => host.toLowerCase())
      const parts = location.split('/')
      if (parts.length !== 3 || parts.some(part => part.length === 0)) return undefined
      const [host, owner, repo] = parts
      const params = source.slice(hash + 1).split('&').filter(Boolean)
      return {
        host,
        owner,
        repo,
        commit: params.find(part => !part.startsWith('path:')),
        pathParam: params.find(part => part.startsWith('path:')),
      }
    }

    /** Rebuild the Git spec that installs `commit` from the same repository. */
    function buildGitSpec(info, commit) {
      const base = `git+https://${info.host}/${info.owner}/${info.repo}.git#${commit}`
      return info.pathParam === undefined ? base : `${base}&${info.pathParam}`
    }

    /**
     * Parse a release tag into a version.
     *
     * Only plain `x.y.z` and `vx.y.z` tags count: the Host compares the target
     * against the installed version with semver, so a tag it cannot read as a
     * version would be refused after the user confirmed the update.
     */
    function parseVersion(text) {
      if (typeof text !== 'string') return undefined
      const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(text.trim())
      if (match === null) return undefined
      return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) }
    }

    function formatVersion(version) {
      return `${version.major}.${version.minor}.${version.patch}`
    }

    /** Positive when `a` is newer than `b`; 0 when either is unreadable. */
    function compareVersion(a, b) {
      const left = typeof a === 'string' ? parseVersion(a) : a
      const right = typeof b === 'string' ? parseVersion(b) : b
      if (left === undefined || right === undefined) return 0
      return (left.major - right.major) || (left.minor - right.minor) || (left.patch - right.patch)
    }

    /**
     * How this bundle can be checked for a newer version.
     *
     * Registry copies are asked through the Host. A Git copy is checked here by
     * listing its repository's tags, because the Host lists no versions for a
     * Git install and only accepts an exact pinned commit. Only public GitHub
     * repositories are supported: no token is sent, so private ones are skipped.
     * @returns the route, or undefined when this bundle cannot be checked.
     */
    function checkTarget(bundle) {
      const kind = updateKind(bundle)
      if (kind === 'registry') return { kind: 'registry' }
      if (kind !== 'git') return undefined
      const info = gitInstall(bundle.source)
      if (info === undefined || info.host !== 'github.com') return undefined
      if (info.commit === undefined || !FULL_COMMIT.test(info.commit)) return undefined
      return { kind: 'git', info }
    }

    /** Why a bundle cannot be checked here, for the rows that show a reason. */
    /**
     * Why a bundle cannot be checked here, for the rows that show a reason.
     *
     * Every bundle that reaches a "not updatable" row gets an explanation:
     * a bare badge leaves the reader unable to tell a normal local install
     * from a broken one. The Git checks read the source directly rather than
     * `updateKind`, which already answers `undefined` for an unpinned install.
     */
    function notUpdatableReason(bundle, t) {
      const source = typeof bundle.source === 'string' ? bundle.source : ''
      if (source.length === 0) return t('hintNoSource')
      if (/^(?:link:|file:|portal:)/i.test(source)) return t('hintLocalInstall')
      const info = gitInstall(source)
      if (info !== undefined) {
        if (info.host !== 'github.com') return t('hintGitHost')
        if (info.commit === undefined || !FULL_COMMIT.test(info.commit)) return t('hintGitUnpinned')
        // A pinned GitHub copy is checkable, so this row should not exist.
        return t('hintUnresolved')
      }
      const gitLike = /^(?:git\+|git:|github:|gitlab:|bitbucket:|gist:|ssh:)/i.test(source)
        || /^[^@/]+@[^:/]+:/i.test(source)
      if (gitLike) return t('hintGitUnparsed')
      if (bundle.readOnlyReason !== undefined) return t('hintManaged')
      return t('hintUnresolved')
    }

    /**
     * List the newer releases of a public GitHub repository.
     *
     * The answer is shaped like the Host's own `PluginVersionList` so one
     * candidate rule serves both routes.
     * @param info - repository coordinates from {@link gitInstall}.
     * @param installed - the installed version, compared with semver.
     * @returns either a listed answer or a refused one naming the cause.
     */
    async function gitVersionList(info, installed) {
      const base = parseVersion(installed)
      if (base === undefined) {
        return { status: 'refused', problem: 'not-updatable', attempts: [], reason: '', gitReason: 'version' }
      }
      let tags
      try {
        const response = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(info.owner)}/${encodeURIComponent(info.repo)}/tags?per_page=100`,
          { headers: { accept: 'application/vnd.github+json' } },
        )
        if (!response.ok) throw Object.assign(new Error(`github/${response.status}`), { status: response.status })
        const body = await response.json()
        tags = Array.isArray(body) ? body : []
      } catch (error) {
        const status = error?.status
        return {
          status: 'refused',
          problem: status === 404 ? 'not-found' : 'network',
          attempts: [],
          reason: String(error?.message ?? error),
          gitReason: status === 403 ? 'limit' : undefined,
        }
      }
      const versions = []
      for (const tag of tags) {
        const name = tag?.name
        const commit = tag?.commit?.sha
        if (typeof name !== 'string' || typeof commit !== 'string' || !FULL_COMMIT.test(commit)) continue
        const parsed = parseVersion(name)
        if (parsed === undefined || compareVersion(parsed, base) <= 0) continue
        versions.push({
          version: formatVersion(parsed),
          bundle: true,
          prerelease: false,
          tag: name,
          commit,
          spec: buildGitSpec(info, commit),
        })
      }
      versions.sort((a, b) => compareVersion(b.version, a.version))
      return { status: 'listed', installed, registry: null, attempts: [], versions, omitted: 0 }
    }

    /* ---------------------------------------------------------- release notes */

    // Only public GitHub repositories are read, without a token, so the notes
    // share the anonymous hourly allowance with the Git tag lookups above.
    const NPM_DEFAULT_REGISTRY = 'https://registry.npmjs.org'
    const GITHUB_API = 'https://api.github.com'

    /**
     * The registry URL path segment for a package name: the scope's `@` stays
     * literal and only the slash between scope and name is encoded, which is
     * the form every npm-compatible registry serves.
     */
    function registryName(name) {
      return name.startsWith('@')
        ? `@${encodeURIComponent(name.slice(1))}`
        : encodeURIComponent(name)
    }

    /**
     * Read `owner`/`repo` out of a manifest `repository` field (or a homepage),
     * accepting npm's shorthands and the Git URL spellings packages use.
     * Repositories on other hosts are left alone: only GitHub's release API is
     * read here.
     * @returns `{ owner, repo }`, or undefined when it does not name a GitHub repository.
     */
    function repositoryCoordinates(value, shorthandAllowed = true) {
      let url = typeof value === 'string' ? value
        : value !== null && typeof value === 'object' && typeof value.url === 'string' ? value.url
          : undefined
      if (url === undefined) return undefined
      url = url.trim()
      if (url.length === 0) return undefined
      const shorthand = /^(?:github:)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/i.exec(url)
      if (shorthandAllowed && shorthand !== null) return { owner: shorthand[1], repo: shorthand[2] }
      let parsed
      try {
        parsed = new URL(
          url
            .replace(/^git\+/i, '')
            .replace(/^git:\/\//i, 'https://')
            .replace(/^ssh:\/\/git@/i, 'https://')
            .replace(/^git@([^:]+):/i, 'https://$1/'),
        )
      } catch {
        return undefined
      }
      const host = parsed.hostname.toLowerCase()
      if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || (host !== 'github.com' && host !== 'www.github.com')) {
        return undefined
      }
      const parts = parsed.pathname.replace(/^\/+/, '').split('/')
      if (parts.length < 2) return undefined
      const owner = parts[0]
      const repo = parts[1].replace(/\.git$/i, '')
      if (owner.length === 0 || repo.length === 0) return undefined
      return { owner, repo }
    }

    /**
     * The version a release tag names.
     *
     * Release tags are usually `v1.2.3` or `1.2.3`; a repository with several
     * packages writes `name@1.2.3` or `packages/name/v1.2.3`. Only the last
     * path segment is read, and only a plain three-part version counts.
     */
    function versionFromTag(tag) {
      if (typeof tag !== 'string') return undefined
      const tail = tag.trim().replace(/^.*[/@]/, '')
      const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tail)
      return match === null ? undefined : `${Number(match[1])}.${Number(match[2])}.${Number(match[3])}`
    }

    function targetVersion(version) {
      return String(version).trim().replace(/^v/i, '').split('+')[0]
    }

    async function githubGet(url) {
      const response = await fetch(url, { headers: { accept: 'application/vnd.github+json' } })
      if (response.status === 403 || response.status === 429) return { status: 'limit' }
      if (response.status === 404) return { status: 'missing' }
      if (!response.ok) return { status: 'error' }
      return { status: 'ok', body: await response.json() }
    }

    function releaseNotesFrom(release) {
      if (release === null || typeof release !== 'object' || release.draft === true) {
        return { status: 'none', reason: 'no-release' }
      }
      const body = typeof release.body === 'string' ? release.body.trim() : ''
      if (body.length === 0) return { status: 'none', reason: 'no-release' }
      return {
        status: 'ok',
        body,
        url: typeof release.html_url === 'string' ? release.html_url : undefined,
      }
    }

    /**
     * Ask the registry that answered for the target version's manifest and
     * read its repository. The public npm registry is the fallback, because a
     * configured mirror may not serve per-version manifests.
     */
    async function repositoryForRegistry(note) {
      const registries = []
      if (typeof note.registry === 'string' && note.registry.length > 0) registries.push(note.registry)
      if (!registries.includes(NPM_DEFAULT_REGISTRY)) registries.push(NPM_DEFAULT_REGISTRY)
      for (const base of registries) {
        try {
          const url = `${base.replace(/\/+$/, '')}/${registryName(note.name)}/${encodeURIComponent(note.version)}`
          const response = await fetch(url, { headers: { accept: 'application/json' } })
          if (!response.ok) continue
          const manifest = await response.json()
          const coordinates = repositoryCoordinates(manifest?.repository)
            ?? repositoryCoordinates(manifest?.homepage, false)
          if (coordinates !== undefined) return coordinates
        } catch { /* try the next registry */ }
      }
      return undefined
    }

    /**
     * Read the release notes a plugin author published for one version.
     *
     * `note.route` is the same route the version check took: a Git install
     * already knows its repository and tag, while a registry install has its
     * repository read from the target version's manifest. Notes are the body
     * of a published GitHub release; nothing is inferred from tags or commit
     * messages, and a package without a public repository simply has none.
     * @returns a result whose `status` is `ok`, `none`, `limit` or `error`.
     */
    async function fetchReleaseNotes(note) {
      let coordinates
      try {
        coordinates = note.route === 'git' && note.info !== undefined
          ? { owner: note.info.owner, repo: note.info.repo }
          : await repositoryForRegistry(note)
      } catch {
        return { status: 'error' }
      }
      if (coordinates === undefined) return { status: 'none', reason: 'no-repository' }
      const base = `${GITHUB_API}/repos/${encodeURIComponent(coordinates.owner)}/${encodeURIComponent(coordinates.repo)}`
      try {
        if (note.route === 'git' && typeof note.tag === 'string' && note.tag.length > 0) {
          const exact = await githubGet(`${base}/releases/tags/${encodeURIComponent(note.tag)}`)
          if (exact.status === 'ok') return releaseNotesFrom(exact.body)
          if (exact.status === 'limit') return { status: 'limit' }
          if (exact.status === 'error') return { status: 'error' }
          // A missing exact tag falls through to the recent releases, whose
          // tags may spell the version differently.
        }
        const list = await githubGet(`${base}/releases?per_page=100`)
        if (list.status === 'limit') return { status: 'limit' }
        if (list.status === 'missing') return { status: 'none', reason: 'no-release' }
        if (list.status !== 'ok') return { status: 'error' }
        const releases = Array.isArray(list.body) ? list.body : []
        const wanted = targetVersion(note.version)
        const match = releases.find(release => release !== null && typeof release === 'object'
          && release.draft !== true && versionFromTag(release.tag_name) === wanted)
        return match === undefined ? { status: 'none', reason: 'no-release' } : releaseNotesFrom(match)
      } catch {
        return { status: 'error' }
      }
    }

    /**
     * Everything a notes request needs, captured when the update was offered,
     * keyed so the same package and version is fetched only once.
     */
    function noteTargetFor(bundle, target, registry) {
      const route = checkTarget(bundle)
      if (route === undefined || target === undefined) return undefined
      return {
        key: `${bundle.name}@${target.version}`,
        name: bundle.name,
        version: target.version,
        registry: registry ?? null,
        tag: target.tag,
        route: route.kind,
        info: route.info,
      }
    }

    /**
     * One row's status, derived only from what the Host answered.
     * `check` is the page's per-package record of the last version query.
     */
    function rowState(bundle, check, updating) {
      if (updating) return { kind: 'updating' }
      if (checkTarget(bundle) === undefined) return { kind: 'notUpdatable' }
      if (check === undefined) return { kind: 'unknown' }
      if (check.phase === 'checking') return { kind: 'checking' }
      const list = check.list
      if (list === undefined || list.status !== 'listed') {
        return { kind: 'error', problem: list === undefined ? 'unknown' : list.problem, reason: list?.reason }
      }
      const target = updateCandidate(list)
      if (target !== undefined) return { kind: 'outdated', target, registry: list.registry }
      // Newer versions exist, but none is installable here (prerelease only,
      // deprecated, or refused by this DSH). Say so instead of "up to date".
      const newer = Array.isArray(list.versions) ? list.versions.length : 0
      return newer > 0 ? { kind: 'blocked', list } : { kind: 'latest' }
    }

    /**
     * Drop check answers that no longer describe a listed package.
     *
     * A check answers for the version it read at the time. When a package's
     * installed version changes elsewhere — the Plugins page, another browser,
     * or the CLI — that answer is about a version that is no longer installed,
     * so keeping it would offer an update the Host then refuses.
     * @param current - the per-package check records.
     * @param rows - the freshly listed bundles.
     * @returns the same object when nothing is stale, so React can skip a render.
     */
    function pruneChecks(current, rows) {
      const byName = new Map(rows.map(row => [row.name, row]))
      let changed = false
      const next = {}
      for (const [name, record] of Object.entries(current)) {
        const bundle = byName.get(name)
        const installed = record?.list?.installed
        const stale = bundle === undefined
          || (record.phase === 'done' && typeof installed === 'string' && installed !== bundle.version)
        if (stale) { changed = true; continue }
        next[name] = record
      }
      return changed ? next : current
    }

    /* ------------------------------------------------------- shared update state */

    // How often the background check runs while DSH is open, how long after
    // startup the first one starts, and how soon a failed pass is retried.
    // Plugin releases are infrequent, so the interval stays in hours; every
    // pass still costs registry lookups and the anonymous GitHub allowance.
    const AUTO_CHECK_INTERVAL = 4 * 60 * 60 * 1000
    const AUTO_CHECK_START_DELAY = 15 * 1000
    const AUTO_CHECK_RETRY_DELAY = 5 * 60 * 1000
    // A manager that is not mounted yet is a startup ordering matter, not a
    // failure of the check, so it is retried much sooner than a failed pass.
    const AUTO_CHECK_UNAVAILABLE_RETRY = 30 * 1000

    /**
     * The observable behind both the page and the sidebar dot.
     *
     * One object holds the bundles, their version checks and the last check
     * time, so a background pass and checks started from the page write to the
     * same place; the dot therefore always agrees with the page, whichever of
     * them last checked. A snapshot changes only when one of those values
     * changes, as `useSyncExternalStore` requires.
     */
    function createUpdateStore() {
      let snapshot = { bundles: [], checks: {}, checkedAt: undefined }
      const listeners = new Set()
      const emit = () => { for (const listener of [...listeners]) listener() }
      const setSnapshot = (next) => { snapshot = next; emit() }
      return {
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot: () => snapshot,
        /** Replace the bundle list, dropping checks that no longer describe it. */
        setBundles(rows) {
          const checks = pruneChecks(snapshot.checks, rows)
          setSnapshot({ ...snapshot, bundles: rows, checks })
        },
        updateChecks(updater) {
          const checks = typeof updater === 'function' ? updater(snapshot.checks) : updater
          if (checks === snapshot.checks) return
          setSnapshot({ ...snapshot, checks })
        },
        setCheckedAt(time) {
          setSnapshot({ ...snapshot, checkedAt: time })
        },
      }
    }

    /**
     * The release-notes cache, shared by row expansion, batch confirmation and
     * the prefetch that runs with a version check, so the same package and
     * version is fetched only once per page load.
     */
    function createNotesStore() {
      let snapshot = {}
      const listeners = new Set()
      const emit = () => { for (const listener of [...listeners]) listener() }
      const setSnapshot = (next) => { snapshot = next; emit() }
      return {
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot: () => snapshot,
        /** Load once per key; `force` retries a failed read. */
        async load(note, force) {
          if (note === undefined || note === null || typeof note.key !== 'string') return
          const existing = snapshot[note.key]
          if (existing !== undefined && (existing.phase === 'loading' || !force)) return
          setSnapshot({ ...snapshot, [note.key]: { phase: 'loading' } })
          let result
          try {
            result = await fetchReleaseNotes(note)
          } catch {
            result = { status: 'error' }
          }
          setSnapshot({ ...snapshot, [note.key]: { phase: 'done', result } })
        },
      }
    }

    const updateStore = createUpdateStore()
    const notesStore = createNotesStore()

    /** The installed third-party bundles a version check can address, in name order. */
    function listedBundles(value) {
      const rows = Array.isArray(value) ? value : []
      return rows
        .filter(bundle => bundle !== null && typeof bundle === 'object' && typeof bundle.name === 'string')
        .filter(bundle => bundle.installed === true && bundle.official !== true)
        .sort((a, b) => a.name.localeCompare(b.name))
    }

    /**
     * Check one bundle's newer versions and record the answer in the shared
     * store, prefetching the target version's notes when there is one. Both
     * the page's check buttons and the background schedule come through here.
     */
    async function checkBundle(manager, bundle) {
      const route = checkTarget(bundle)
      if (route === undefined) return undefined
      updateStore.updateChecks(current => ({
        ...current,
        [bundle.name]: { phase: 'checking', list: current[bundle.name]?.list },
      }))
      let list
      if (route.kind === 'git') {
        // A Git copy has no Host-side version listing; its release tags are
        // read from the public repository instead.
        list = await gitVersionList(route.info, bundle.version)
      } else {
        try {
          const answer = await manager.listVersions(bundle.name, {})
          list = answer?.ok === true
            ? answer.value
            : { status: 'refused', problem: 'unknown', attempts: [], reason: answer?.error?.message ?? 'unknown' }
        } catch (error) {
          list = { status: 'refused', problem: 'unknown', attempts: [], reason: String(error?.message ?? error) }
        }
      }
      // An update or removal that finished while this check was in flight
      // makes the answer describe a version that is no longer installed; drop
      // it instead of offering that version again.
      const currentBundle = updateStore.getSnapshot().bundles.find(item => item.name === bundle.name)
      if (currentBundle === undefined || currentBundle.version !== bundle.version) {
        updateStore.updateChecks(current => {
          if (current[bundle.name]?.phase !== 'checking') return current
          const next = { ...current }
          delete next[bundle.name]
          return next
        })
        return list
      }
      updateStore.updateChecks(current => ({
        ...current,
        [bundle.name]: { phase: 'done', list },
      }))
      updateStore.setCheckedAt(Date.now())
      const candidate = updateCandidate(list)
      if (candidate !== undefined) {
        const note = noteTargetFor(bundle, candidate, list.registry ?? null)
        if (note !== undefined) void notesStore.load(note)
      }
      return list
    }

    /**
     * One complete background pass: list the installed bundles, then check
     * every checkable one. Returns false only when the list itself could not
     * be read, so the scheduler retries sooner than the usual interval.
     */
    async function autoCheckOnce(manager) {
      let answer
      try {
        answer = await manager.listBundles({})
      } catch {
        return false
      }
      if (answer?.ok !== true) return false
      updateStore.setBundles(listedBundles(answer.value))
      const bundles = updateStore.getSnapshot().bundles
      for (const bundle of bundles) {
        if (checkTarget(bundle) === undefined) continue
        // One package at a time, as a page-wide check does.
        // eslint-disable-next-line no-await-in-loop
        await checkBundle(manager, bundle)
      }
      return true
    }

    /** How many installed plugins currently have an installable newer version. */
    function countAvailableUpdates(snapshot) {
      let count = 0
      for (const bundle of snapshot.bundles) {
        if (checkTarget(bundle) === undefined) continue
        // A check in flight keeps the list it read last time, so the dot does
        // not disappear during the few seconds a periodic recheck takes.
        const list = snapshot.checks[bundle.name]?.list
        if (list !== undefined && updateCandidate(list) !== undefined) count++
      }
      return count
    }

    /**
     * Schedule the automatic checks. The first runs shortly after DSH starts
     * and later ones every {@link AUTO_CHECK_INTERVAL}; a failed pass or a
     * manager that is not mounted yet retries in minutes instead. The page
     * calls `requestIfStale` on open so a fresh answer is never thrown away
     * and a missing or old one is obtained without a click.
     */
    function createAutoCheck(getManager) {
      let disposed = false
      let timer = null
      let running = false
      let lastSuccess = 0
      const clear = () => {
        if (timer !== null) {
          clearTimeout(timer)
          timer = null
        }
      }
      const schedule = (delay) => {
        if (disposed) return
        clear()
        timer = setTimeout(() => {
          timer = null
          void run()
        }, Math.max(0, delay))
      }
      const run = async () => {
        if (disposed || running) return
        running = true
        let ok = false
        let unavailable = false
        try {
          const manager = getManager()
          if (manager === undefined) unavailable = true
          else ok = await autoCheckOnce(manager)
        } catch {
          ok = false
        }
        running = false
        if (disposed) return
        if (ok) lastSuccess = Date.now()
        schedule(ok ? AUTO_CHECK_INTERVAL : unavailable ? AUTO_CHECK_UNAVAILABLE_RETRY : AUTO_CHECK_RETRY_DELAY)
      }
      return {
        start() { schedule(AUTO_CHECK_START_DELAY) },
        requestIfStale() {
          if (disposed || running) return
          const recent = Math.max(lastSuccess, updateStore.getSnapshot().checkedAt ?? 0)
          if (recent > 0 && Date.now() - recent < AUTO_CHECK_INTERVAL) return
          schedule(0)
        },
        dispose() {
          disposed = true
          clear()
        },
      }
    }

    function StatusChip({ state, t, title }) {
      const copy = STATUS_COPY[state.kind] ?? STATUS_COPY.unknown
      // The same explanation the row prints is offered on the badge itself, so
      // a hover answers "why" without hunting for the truncated line below.
      return h('span', {
        className: 'dsh-pu-chip',
        'data-tone': copy[1],
        title: typeof title === 'string' && title.length > 0 ? title : undefined,
      },
        h('span', { className: 'dsh-pu-dot', 'aria-hidden': true }),
        t(copy[0]))
    }

    function errorText(problem, t, gitReason) {
      if (gitReason === 'limit') return t('errorGitLimit')
      if (gitReason === 'version') return t('errorVersion')
      if (problem === 'not-updatable') return t('errorNotUpdatable')
      if (problem === 'not-found') return t('errorNotFound')
      if (NETWORK_PROBLEMS.has(problem)) return t('errorNetwork')
      return t('errorGeneric')
    }

    function formatTime(ms, locale) {
      try {
        return new Date(ms).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
      } catch {
        return new Date(ms).toLocaleTimeString()
      }
    }

    /**
     * Read a `LocalizedText` (`string | { en, [locale] }`) in the active locale.
     *
     * The fallback is English before Chinese: `LocalizedText` guarantees an
     * `en` entry, so a user whose language neither variant covers must see the
     * English text rather than Chinese.
     */
    function localizedText(value, locale) {
      if (value === undefined || value === null) return undefined
      if (typeof value === 'string') return value.length > 0 ? value : undefined
      if (typeof value !== 'object') return undefined
      const prefix = String(locale ?? 'en').split('-')[0].toLowerCase()
      const candidates = [locale, prefix, 'en', 'zh']
      for (const key of candidates) {
        if (key !== undefined && typeof value[key] === 'string' && value[key].length > 0) return value[key]
      }
      const first = Object.values(value).find(item => typeof item === 'string' && item.length > 0)
      return typeof first === 'string' ? first : undefined
    }

    /* ----------------------------------------------------------- release notes UI */

    // Release notes are Markdown written by each plugin's author. Only the
    // handful of constructs release notes actually use are rendered, at most
    // two levels deep, and every string becomes text nodes rather than markup.
    const INLINE_NOTES = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g

    function renderNotesInline(text, keyBase) {
      const nodes = []
      let last = 0
      let index = 0
      INLINE_NOTES.lastIndex = 0
      let match
      while ((match = INLINE_NOTES.exec(text)) !== null) {
        if (match.index > last) nodes.push(text.slice(last, match.index))
        const key = `${keyBase}-${index++}`
        if (match[1] !== undefined) nodes.push(h('code', { key }, match[1]))
        else if (match[2] !== undefined) nodes.push(h('strong', { key }, match[2]))
        // Only http(s) links are made clickable; a relative or other-scheme
        // target stays visible as plain text.
        else nodes.push(h('a', { key, href: match[4], target: '_blank', rel: 'noopener noreferrer' }, match[3]))
        last = INLINE_NOTES.lastIndex
      }
      if (last < text.length) nodes.push(text.slice(last))
      return nodes
    }

    function parseNotesBlocks(text) {
      const lines = String(text).replace(/\r\n?/g, '\n').split('\n')
      const blocks = []
      let paragraph = []
      const flush = () => {
        if (paragraph.length > 0) {
          blocks.push({ type: 'p', text: paragraph.join('\n') })
          paragraph = []
        }
      }
      let index = 0
      const listItem = /^\s{0,3}([-*+]|\d+[.)])\s+(.*)$/
      while (index < lines.length) {
        const line = lines[index]
        if (/^\s*```/.test(line)) {
          flush()
          const code = []
          index++
          while (index < lines.length && !/^\s*```/.test(lines[index])) {
            code.push(lines[index])
            index++
          }
          if (index < lines.length) index++
          blocks.push({ type: 'code', text: code.join('\n') })
          continue
        }
        const heading = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
        if (heading !== null) {
          flush()
          blocks.push({ type: 'heading', level: Math.min(heading[1].length, 4), text: heading[2] })
          index++
          continue
        }
        const item = listItem.exec(line)
        if (item !== null) {
          flush()
          const ordered = /\d/.test(item[1])
          const items = []
          while (index < lines.length) {
            const next = listItem.exec(lines[index])
            if (next === null || /\d/.test(next[1]) !== ordered) break
            items.push(next[2])
            index++
          }
          blocks.push({ type: ordered ? 'ol' : 'ul', items })
          continue
        }
        if (/^\s*$/.test(line)) {
          flush()
          index++
          continue
        }
        if (/^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/.test(line)) {
          flush()
          index++
          continue
        }
        paragraph.push(line)
        index++
      }
      flush()
      return blocks
    }

    function NotesMarkdown({ text }) {
      const blocks = useMemo(() => parseNotesBlocks(text), [text])
      return h(React.Fragment, null, blocks.map((block, index) => {
        const key = `b${index}`
        if (block.type === 'heading') {
          // Release notes usually open with a level-2 heading; start them at
          // level 3 so they stay below the page title.
          return h(block.level <= 2 ? 'h3' : 'h4', { key }, renderNotesInline(block.text, key))
        }
        if (block.type === 'p') return h('p', { key }, renderNotesInline(block.text, key))
        if (block.type === 'code') return h('pre', { key }, h('code', null, block.text))
        return h(block.type, { key }, block.items.map((item, itemIndex) =>
          h('li', { key: `i${itemIndex}` }, renderNotesInline(item, `${key}-i${itemIndex}`))))
      }))
    }

    /**
     * The notes box for one target version: loading, the published release, or
     * a plain explanation of why there is none. A failed read offers a retry.
     */
    function NotesBody({ record, t, onRetry }) {
      if (record === undefined || record.phase === 'loading') {
        return h('div', { className: 'dsh-pu-notes', 'data-state': 'muted', role: 'status' },
          h('span', null, t('notesLoading')))
      }
      const result = record.result ?? { status: 'error' }
      if (result.status === 'ok') {
        return h('div', { className: 'dsh-pu-notes' },
          h(NotesMarkdown, { text: result.body }),
          typeof result.url === 'string' && result.url.length > 0
            ? h('p', { className: 'dsh-pu-notes-source' },
              h('a', { href: result.url, target: '_blank', rel: 'noopener noreferrer' }, t('notesSource')))
            : null)
      }
      const message = result.status === 'none'
        ? t(result.reason === 'no-repository' ? 'notesNoRepository' : 'notesEmpty')
        : result.status === 'limit' ? t('notesLimited') : t('notesFailed')
      return h('div', { className: 'dsh-pu-notes', 'data-state': 'muted' },
        h('span', null, message),
        result.status === 'none'
          ? null
          : h('button', { type: 'button', className: 'dsh-pu-link', onClick: onRetry }, t('notesRetry')))
    }

    /* ------------------------------------------------------------------- page */

    /**
     * The host's active locale id, kept live through the locale service.
     *
     * A snapshot read once at registration time froze the language: switching
     * languages left every plugin title and timestamp in the old one. The
     * service publishes an immutable snapshot, so it can feed
     * `useSyncExternalStore` directly.
     */
    function useLocaleId(localeService, fallback) {
      const subscribe = useCallback((onChange) => {
        if (localeService === undefined || typeof localeService.subscribe !== 'function') return () => {}
        try { return localeService.subscribe(onChange) } catch { return () => {} }
      }, [localeService])
      const read = useCallback(() => {
        try {
          const active = localeService?.getSnapshot?.()?.active
          if (typeof active === 'string' && active.length > 0) return active
        } catch { /* fall through to the fallback */ }
        if (typeof fallback === 'string' && fallback.length > 0) return fallback
        // `LocalizedText` always carries English, so English is the safe default.
        return 'en'
      }, [localeService, fallback])
      return useSyncExternalStore(subscribe, read, read)
    }

    /**
     * The sidebar row's notification dot. It renders only while at least one
     * installed plugin has an installable newer version; the sentence beside
     * the dot describes the row for assistive technology. The content is
     * non-interactive by contract: activating the row opens the page, where
     * the same result is already checked and can be updated directly.
     */
    function UpdateBadge(props) {
      const snapshot = useSyncExternalStore(props.subscribe, props.getSnapshot, props.getSnapshot)
      const localeId = useLocaleId(props.localeService, 'en')
      const count = countAvailableUpdates(snapshot)
      if (count === 0) return null
      const dict = String(localeId).toLowerCase().startsWith('zh') ? zh : en
      const text = fill(dict.updateBadge ?? en.updateBadge, { count: String(count) })
      return h('span', { className: 'dsh-pu-badge', title: text },
        h('span', { className: 'dsh-pu-badge-dot', 'aria-hidden': true }),
        h('span', { className: 'dsh-pu-visually-hidden' }, text))
    }

    /**
     * The update page. `manager` is the Host's `pluginManager` Remote namespace
     * injected by `apply`; `t` prefers the host binding from the registration's
     * `locale` option and falls back to this plugin's own dictionaries.
     */
    function PluginUpdatesPage(props) {
      const localeId = useLocaleId(props.localeService, props.localeId)
      const t = useMemo(() => {
        const host = typeof props.t === 'function' ? props.t : undefined
        return (key, params) => {
          if (host !== undefined) {
            try {
              const text = host(key, params)
              if (typeof text === 'string' && text !== key) return text
            } catch { /* fall through to the local dictionaries */ }
          }
          // The host answers with the key itself when the active language has
          // no entry; fall back to our dictionaries rather than showing a key.
          const dict = String(localeId).toLowerCase().startsWith('zh') ? zh : en
          return fill(dict[key] ?? en[key] ?? zh[key] ?? key, params)
        }
      }, [props.t, localeId])
      const manager = props.manager
      // Read the Remote namespace at call time rather than keeping the object
      // captured when the plugin applied: DSH may mount the generated
      // namespaces after activation, and a replaced namespace would otherwise
      // leave this page calling a stale copy.
      const resolveManager = useCallback(
        () => (typeof props.getManager === 'function' ? props.getManager() : props.manager),
        [props.getManager, props.manager],
      )

      // The bundles, version checks and notes live in the shared stores, so a
      // background check, the sidebar dot and this page all see the same data.
      const snapshot = useSyncExternalStore(updateStore.subscribe, updateStore.getSnapshot, updateStore.getSnapshot)
      const notes = useSyncExternalStore(notesStore.subscribe, notesStore.getSnapshot, notesStore.getSnapshot)
      const bundles = snapshot.bundles
      const checks = snapshot.checks
      const checkedAt = snapshot.checkedAt
      const loadNotes = notesStore.load

      const [listState, setListState] = useState({ phase: 'loading', reason: undefined })
      const [notice, setNotice] = useState(null)
      const [updatingName, setUpdatingName] = useState(null)
      const [subject, setSubject] = useState(null)
      const [batch, setBatch] = useState(null)
      const [batchOpen, setBatchOpen] = useState(null)
      const [notesView, setNotesView] = useState(null)

      const aliveRef = useRef(true)
      const busyRef = useRef(false)
      // The packages the batch confirmation was opened for, read by the
      // handler after `setBatch(null)` has cleared the visible list.
      const batchRef = useRef(null)
      // A read that returns after a newer read started carries older state;
      // the sequence lets it drop itself instead of overwriting the newer list.
      const readSeq = useRef(0)

      useEffect(() => {
        aliveRef.current = true
        return () => { aliveRef.current = false }
      }, [])

      // Row elements, so a row's inline confirmation can be scrolled into view.
      const rowRefs = useRef(new Map())
      // The scrolling body, scrolled to its top when a batch confirmation opens.
      const bodyRef = useRef(null)

      // A row confirmation shows the target version's notes; load them as soon
      // as the confirmation opens, not before the user asks for them.
      useEffect(() => {
        if (subject !== null && subject.note !== undefined) void loadNotes(subject.note)
      }, [subject, loadNotes])

      // The confirmation expands below its row; bring it into view when the
      // row sits at the bottom edge of the scrolling area.
      useEffect(() => {
        if (subject === null) return
        const row = rowRefs.current.get(subject.name)
        const detail = row?.querySelector?.('.dsh-pu-detail')
        if (detail !== undefined && detail !== null && typeof detail.scrollIntoView === 'function') {
          detail.scrollIntoView({ block: 'nearest' })
        }
      }, [subject])

      // A batch confirmation sits above the table; the body may be scrolled to
      // its lower rows when it opens, so return to the top.
      useEffect(() => {
        if (batch === null) return
        setBatchOpen(null)
        const body = bodyRef.current
        if (body !== null && typeof body.scrollTo === 'function') body.scrollTo({ top: 0 })
      }, [batch])

      const updatable = useMemo(
        () => bundles.filter(bundle => checkTarget(bundle) !== undefined),
        [bundles],
      )

      const readBundles = useCallback(async () => {
        const manager = resolveManager()
        if (manager === undefined) {
          setListState({ phase: 'failed', reason: 'remote-unavailable' })
          return
        }
        const seq = ++readSeq.current
        const isCurrent = () => aliveRef.current && seq === readSeq.current
        setListState(previous => (previous.phase === 'ready' ? previous : { phase: 'loading', reason: undefined }))
        let answer
        try {
          // DSH 0.3.0 added an optional `options` argument to listBundles; the
          // generated Remote client checks the argument count, so a zero-argument
          // call is rejected outright ("expected 1 argument(s), got 0"). An empty
          // object asks for the full listing and is ignored by older hosts.
          answer = await manager.listBundles({})
        } catch (error) {
          if (!isCurrent()) return
          setListState({ phase: 'failed', reason: String(error?.message ?? error) })
          return
        }
        if (!isCurrent()) return
        if (answer?.ok !== true) {
          setListState({ phase: 'failed', reason: answer?.error?.message ?? 'unknown' })
          return
        }
        updateStore.setBundles(listedBundles(answer.value))
        setListState({ phase: 'ready', reason: undefined })
      }, [resolveManager])

      /**
       * Query one package's newer versions through the shared check path.
       * @param name - the installed package name.
       * @returns the Host's answer, or undefined when no manager or bundle is available.
       */
      const checkOne = useCallback(async (name) => {
        const manager = resolveManager()
        if (manager === undefined) return undefined
        const bundle = updateStore.getSnapshot().bundles.find(item => item.name === name)
        if (bundle === undefined) return undefined
        return checkBundle(manager, bundle)
      }, [resolveManager])

      const checkAll = useCallback(async () => {
        if (busyRef.current) return
        busyRef.current = true
        setNotice(null)
        try {
          // One package's registry lookups at a time, so a single click does
          // not fan out into many simultaneous network requests.
          for (const bundle of updatable) {
            if (!aliveRef.current) return
            await checkOne(bundle.name)
          }
        } finally {
          busyRef.current = false
        }
      }, [updatable, checkOne])

      useEffect(() => {
        void readBundles()
        // Opening the page is a good moment to obtain a fresh result without
        // waiting for the background timer; a recent answer is kept as is.
        if (typeof props.requestCheckIfStale === 'function') props.requestCheckIfStale()
      }, [readBundles, props.requestCheckIfStale])

      // A change from this page, the Plugins page, or the CLI makes the list
      // worth reading again; the forwarded event carries no payload.
      useEffect(() => {
        const remote = props.remote
        if (remote === undefined || typeof remote.$on !== 'function') return undefined
        try {
          return remote.$on('plugin-manager/changed', () => { void readBundles() })
        } catch {
          return undefined
        }
      }, [props.remote, readBundles])

      // A reconnect delivers no replay of the changes made while the page was
      // disconnected, so the list is re-read once the connection settles.
      useEffect(() => {
        const subscribe = props.onConnectionReset
        if (typeof subscribe !== 'function') return undefined
        try {
          return subscribe(() => { void readBundles() })
        } catch {
          return undefined
        }
      }, [props.onConnectionReset, readBundles])

      /**
       * Update one package and report what the Host said.
       * @returns `{ tone, text }` for the notice, or `{ ok: true }` when the
       *   caller collects the outcomes itself.
       */
      const updateOne = useCallback(async (target) => {
        const manager = resolveManager()
        if (manager === undefined) return { ok: false, tone: 'error', text: t('updateLost') }
        setUpdatingName(target.name)
        let answer
        try {
          answer = await manager.updateBundle(target.name, target.to, {
            // A Git copy updates only to a spec pinned to a full commit of the
            // same repository; the registry is not asked for it at all.
            ...target.spec === undefined ? {} : { spec: target.spec },
            // Omit an unknown registry rather than sending `null`: the Host
            // treats a named registry as "ask this one", so `null` would pin
            // the update to a registry literal, while an absent option falls
            // back to the registry the package was installed from.
            ...target.spec !== undefined || target.registry === undefined || target.registry === null
              ? {} : { registry: target.registry },
            requestId: requestId(),
          })
        } catch (error) {
          // A lost answer is not a failed update: the Host may still be
          // installing, so the copy must not claim the update did not happen.
          return { ok: false, tone: 'error', text: `${t('updateLost')} ${String(error?.message ?? error)}` }
        }
        if (!aliveRef.current) return { ok: false, tone: 'error', text: t('updateLost') }
        // The Host answered with an error rather than losing the call; report
        // what it said instead of claiming no answer arrived.
        if (answer?.ok !== true) {
          const reason = answer?.error?.message
          return {
            ok: false,
            tone: 'error',
            text: typeof reason === 'string' && reason.length > 0 ? t('updateFailed', { reason }) : t('updateLost'),
          }
        }
        const result = answer.value
        const change = result.result ?? {}
        if (change.application === 'failed') {
          const restored = result.restore === undefined
            ? ''
            : ` ${result.restore.result?.application === 'failed' ? t('updateRestoreFailed') : t('updateRestored')}`
          const reason = change.error?.diagnostic ?? change.error?.code ?? ''
          return { ok: false, tone: 'error', text: t('updateFailed', { reason }) + restored }
        }
        if (change.application === 'cancelled') return { ok: false, cancelled: true, tone: 'warn', text: t('updateCancelled') }
        if (change.application === 'restart-required') {
          return { ok: true, tone: 'warn', text: t('updateRestart', { name: target.name, version: result.to }) }
        }
        if (change.application === 'overridden') {
          return { ok: true, tone: 'warn', text: t('updateOverridden', { name: target.name, version: result.to }) }
        }
        return { ok: true, tone: 'ok', text: t('updateApplied', { name: target.name, version: result.to }) }
      }, [resolveManager, t])

      const runUpdate = useCallback(async () => {
        const target = subject
        if (target === null) return
        setNotice(null)
        const outcome = await updateOne(target)
        if (!aliveRef.current) return
        setUpdatingName(null)
        setSubject(null)
        setNotice({ tone: outcome.tone, text: outcome.text })
        await readBundles()
        if (aliveRef.current) await checkOne(target.name)
      }, [subject, updateOne, readBundles, checkOne])

      /**
       * Update every package that currently offers a newer version, one after
       * another so each reinstallation settles before the next begins, and
       * report one combined outcome instead of a notice per package.
       */
      const runUpdateAll = useCallback(async () => {
        const targets = batchRef.current
        if (targets === null || targets.length === 0) return
        batchRef.current = null
        setNotice(null)
        const updated = []
        const failed = []
        const cancelled = []
        const restarts = []
        try {
          for (const target of targets) {
            if (!aliveRef.current) return
            // eslint-disable-next-line no-await-in-loop -- one reinstallation at a time
            const outcome = await updateOne(target)
            if (!aliveRef.current) return
            // A cancellation is neither an update nor a failure; counting it as
            // failed would make the summary claim a failure that did not happen.
            if (outcome.cancelled === true) cancelled.push(target.name)
            else if (!outcome.ok) failed.push(target.name)
            else {
              updated.push(target.name)
              if (outcome.tone === 'warn') restarts.push(target.name)
            }
            // Reflect each finished package while the rest keep running.
            setNotice({
              tone: failed.length > 0 ? 'warn' : 'ok',
              text: t('bulkProgress', {
                done: String(updated.length + failed.length + cancelled.length),
                total: String(targets.length),
                name: target.name,
              }),
            })
          }
        } finally {
          if (aliveRef.current) {
            setUpdatingName(null)
            setBatch(null)
          }
        }
        if (!aliveRef.current) return
        const parts = []
        // Join package names in the active language's list punctuation; an
        // English reader should not meet a Chinese enumeration comma.
        const separator = String(localeId).toLowerCase().startsWith('zh') ? '、' : ', '
        if (updated.length > 0) parts.push(t('bulkUpdated', { count: String(updated.length), names: updated.join(separator) }))
        if (failed.length > 0) parts.push(t('bulkFailed', { count: String(failed.length), names: failed.join(separator) }))
        if (restarts.length > 0) parts.push(t('bulkRestart', { count: String(restarts.length) }))
        if (cancelled.length > 0) parts.push(t('bulkCancelled', { count: String(cancelled.length) }))
        setNotice({
          tone: failed.length > 0 ? 'error' : restarts.length > 0 || cancelled.length > 0 ? 'warn' : 'ok',
          text: parts.join(' ') || t('bulkNothing'),
        })
        await readBundles()
        if (!aliveRef.current) return
        for (const name of updated) {
          if (!aliveRef.current) return
          // eslint-disable-next-line no-await-in-loop -- keep registry lookups sequential
          await checkOne(name)
        }
      }, [updateOne, readBundles, checkOne, t, localeId])

      /**
       * The one-click path: check every registry package that has not been
       * checked yet, then confirm the whole set of newer versions at once.
       */
      const checkAndUpdateAll = useCallback(async () => {
        if (busyRef.current) return
        busyRef.current = true
        setNotice(null)
        // Answers collected in this run, so the batch never depends on when
        // React publishes the state this loop sets.
        const lists = new Map()
        try {
          for (const bundle of updatable) {
            if (!aliveRef.current) return
            const known = updateStore.getSnapshot().checks[bundle.name]
            if (known?.phase === 'done') { lists.set(bundle.name, known.list); continue }
            lists.set(bundle.name, await checkOne(bundle.name))
          }
        } finally {
          busyRef.current = false
        }
        if (!aliveRef.current) return
        const targets = []
        for (const bundle of updatable) {
          const list = lists.get(bundle.name)
          const candidate = updateCandidate(list)
          if (candidate === undefined) continue
          targets.push({
            name: bundle.name,
            title: localizedText(bundle.meta?.title, localeId) ?? bundle.name,
            from: bundle.version,
            to: candidate.version,
            registry: list.registry,
            spec: candidate.spec,
            note: noteTargetFor(bundle, candidate, list.registry ?? null),
          })
        }
        if (targets.length === 0) {
          setNotice({ tone: 'ok', text: t('bulkNothing') })
          return
        }
        // A batch replaces any single-row confirmation or open notes panel, so
        // only one decision is ever on screen.
        setSubject(null)
        setNotesView(null)
        batchRef.current = targets
        setBatch(targets)
      }, [updatable, checkOne, t, localeId])

      const updateCount = useMemo(() => updatable.filter((bundle) => {
        const check = checks[bundle.name]
        return check?.phase === 'done' && updateCandidate(check.list) !== undefined
      }).length, [updatable, checks])

      const checking = updatable.some(bundle => checks[bundle.name]?.phase === 'checking')

      const renderRow = (bundle) => {
        const check = checks[bundle.name]
        const rowBusy = updatingName === bundle.name
        const state = rowState(bundle, check, rowBusy)
        const target = state.kind === 'outdated' ? state.target : undefined
        const title = localizedText(bundle.meta?.title, localeId) ?? bundle.name
        const description = localizedText(bundle.meta?.description, localeId) ?? bundle.description
        const notesTarget = target === undefined ? undefined : noteTargetFor(bundle, target, state.registry ?? null)
        const confirming = subject !== null && subject.name === bundle.name
        const showingNotes = notesView !== null && notesView.name === bundle.name
        // A failed check used to render only "check failed"; the cause is shown
        // instead. A row that cannot be checked explains why, too.
        const note = state.kind === 'error'
          ? errorText(state.problem, t, check?.list?.gitReason)
          : state.kind === 'notUpdatable' ? notUpdatableReason(bundle, t) : undefined
        // The Host's own words are richer than the mapped sentence, so they win
        // as the hover text when it sent any.
        const tip = typeof state.reason === 'string' && state.reason.length > 0 ? state.reason : note

        // The row's own buttons carry the confirmation, so no dialog covers the
        // page: updating shows progress, confirming offers cancel and start,
        // and the default state keeps check, notes and update.
        let actions
        if (rowBusy) {
          actions = [
            h('button', {
              key: 'busy',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-variant': 'primary',
              'data-size': 'sm',
              disabled: true,
            }, t('updating')),
          ]
        } else if (confirming) {
          actions = [
            h('button', {
              key: 'cancel',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-size': 'sm',
              disabled: updatingName !== null,
              onClick: () => { setSubject(null) },
            }, t('cancel')),
            h('button', {
              key: 'confirm',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-variant': 'primary',
              'data-size': 'sm',
              disabled: updatingName !== null,
              onClick: () => { void runUpdate() },
            }, t('updateNow')),
          ]
        } else {
          actions = [
            h('button', {
              key: 'recheck',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-size': 'sm',
              disabled: checking || updatingName !== null || check?.phase === 'checking' || batch !== null,
              onClick: () => { void checkOne(bundle.name) },
            }, check === undefined ? t('checkAll') : t('recheck')),
            notesTarget === undefined ? null : h('button', {
              key: 'notes',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-size': 'sm',
              'aria-expanded': showingNotes,
              onClick: () => {
                if (showingNotes) {
                  setNotesView(null)
                  return
                }
                setNotesView({ name: bundle.name, note: notesTarget })
                void loadNotes(notesTarget)
              },
            }, showingNotes ? t('notesHide') : t('notes')),
            h('button', {
              key: 'update',
              type: 'button',
              className: 'dsh-pu-btn',
              'data-variant': 'primary',
              'data-size': 'sm',
              disabled: target === undefined || updatingName !== null,
              onClick: () => {
                // Starting a single confirmation supersedes any pending batch
                // or open notes panel, so only one decision is on screen.
                batchRef.current = null
                setBatch(null)
                setBatchOpen(null)
                setNotesView(null)
                setSubject({
                  name: bundle.name,
                  title,
                  from: bundle.version,
                  to: target.version,
                  registry: state.registry ?? null,
                  spec: target.spec,
                  note: notesTarget,
                })
              },
            }, t('update')),
          ]
        }

        // The detail sits inside the row's grid, spanning every column, and
        // pushes the following rows down instead of covering them.
        let detail
        if (confirming) {
          detail = h('div', { className: 'dsh-pu-detail', role: 'cell' },
            h('p', { className: 'dsh-pu-detail-text' },
              t('confirmUpdate', { name: subject.title ?? subject.name, from: subject.from ?? '—', to: subject.to })),
            subject.note === undefined
              ? null
              : h('div', { className: 'dsh-pu-notes-section' },
                h('p', { className: 'dsh-pu-notes-label' }, t('notes')),
                h(NotesBody, {
                  record: notes[subject.note.key],
                  t,
                  onRetry: () => { void loadNotes(subject.note, true) },
                })))
        } else if (showingNotes && notesView !== null) {
          detail = h('div', { className: 'dsh-pu-detail', role: 'cell' },
            h('div', { className: 'dsh-pu-detail-head' },
              h('p', { className: 'dsh-pu-notes-label' }, t('notes')),
              h('button', {
                type: 'button',
                className: 'dsh-pu-link',
                onClick: () => { setNotesView(null) },
              }, t('notesHide'))),
            h(NotesBody, {
              record: notes[notesView.note.key],
              t,
              onRetry: () => { void loadNotes(notesView.note, true) },
            }))
        }

        return h('div', {
          className: 'dsh-pu-row',
          key: bundle.name,
          role: 'row',
          'data-plugin': bundle.name,
          ref: (node) => {
            if (node === null) rowRefs.current.delete(bundle.name)
            else rowRefs.current.set(bundle.name, node)
          },
        },
        h('div', { className: 'dsh-pu-ident', role: 'cell' },
          h('div', { className: 'dsh-pu-name', title: bundle.name }, title),
          description === undefined ? null : h('div', { className: 'dsh-pu-desc', title: description }, description)),
        h('div', { className: 'dsh-pu-ver dsh-pu-cell-version', role: 'cell' }, bundle.version ?? '—'),
        h('div', { className: 'dsh-pu-ver', role: 'cell', 'data-latest': target !== undefined ? 'true' : 'false' },
          target === undefined ? '—' : target.version),
        h('div', { role: 'cell', className: 'dsh-pu-status' },
          h(StatusChip, { state, t, title: tip }),
          note === undefined
            ? null
            : h('span', {
              className: 'dsh-pu-reason',
              'data-tone': state.kind === 'error' ? 'error' : 'hint',
              title: tip ?? '',
            }, note)),
        h('div', { className: 'dsh-pu-actions', role: 'cell' }, actions),
        detail)
      }

      const head = h('div', { className: 'dsh-pu-head' },
        h('div', { className: 'dsh-pu-heading' },
          h('h1', { className: 'dsh-pu-title' }, t('title')),
          h('p', { className: 'dsh-pu-subtitle' }, t('subtitle'))),
        h('div', { className: 'dsh-pu-head-actions' },
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            disabled: listState.phase !== 'ready' || checking || updatingName !== null,
            onClick: () => { void readBundles() },
          }, t('refresh')),
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            disabled: listState.phase !== 'ready' || updatable.length === 0 || checking || updatingName !== null
              || subject !== null || batch !== null,
            onClick: () => { void checkAll() },
          }, checking ? t('checking') : t('checkAll')),
          // The one-click path: check what is stale, then offer every newer
          // version as a single confirmed batch.
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-variant': 'primary',
            disabled: listState.phase !== 'ready' || updatable.length === 0 || checking || updatingName !== null
              || subject !== null || batch !== null,
            onClick: () => { void checkAndUpdateAll() },
          },
          h(IconRefresh, { size: 14 }),
          updatingName === null ? t('updateAll') : t('updating'))))

      const summary = h('div', { className: 'dsh-pu-summary' },
        h('div', { className: 'dsh-pu-metric' },
          // Every listed third-party bundle, including the local and Git
          // installs that cannot be checked — the label says "installed".
          h('strong', null, String(bundles.length)),
          h('span', null, t('totalBundles'))),
        h('div', { className: 'dsh-pu-metric', 'data-tone': updateCount > 0 ? 'warn' : 'normal' },
          h('strong', null, String(updateCount)),
          h('span', null, t('updatableCount'))),
        h('div', { className: 'dsh-pu-spacer' }),
        h('p', { className: 'dsh-pu-stamp' },
          checkedAt === undefined ? t('notChecked') : t('checkedAt', { time: formatTime(checkedAt, localeId) })))

      // The batch confirmation is a panel between the summary and the table:
      // every target version is listed, notes expand item by item, and the
      // rows below stay visible instead of being covered by a scrim.
      const toggleBatchNote = (item) => {
        const note = item.note
        if (note === undefined) return
        if (batchOpen === note.key) {
          setBatchOpen(null)
          return
        }
        setBatchOpen(note.key)
        void loadNotes(note)
      }

      const batchPanel = batch === null ? null : h('div', { className: 'dsh-pu-confirm' },
        h('p', { className: 'dsh-pu-confirm-lead' }, t('confirmUpdateAll', { count: String(batch.length) })),
        h('ul', { className: 'dsh-pu-confirm-list' },
          batch.map((item) => {
            const note = item.note
            const isOpen = note !== undefined && batchOpen === note.key
            return h('li', { key: item.name },
              h('div', { className: 'dsh-pu-confirm-item' },
                h('span', { className: 'dsh-pu-confirm-name', title: item.name }, item.title ?? item.name),
                h('span', { className: 'dsh-pu-confirm-ver' }, `${item.from ?? '—'} → ${item.to}`),
                note === undefined ? null : h('button', {
                  type: 'button',
                  className: 'dsh-pu-link',
                  'aria-expanded': isOpen,
                  onClick: () => toggleBatchNote(item),
                }, isOpen ? t('notesHide') : t('notes'))),
              isOpen
                ? h(NotesBody, {
                  record: notes[note.key],
                  t,
                  onRetry: () => { void loadNotes(note, true) },
                })
                : null)
          })),
        h('div', { className: 'dsh-pu-confirm-foot' },
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            disabled: updatingName !== null,
            onClick: () => {
              batchRef.current = null
              setBatch(null)
            },
          }, t('cancel')),
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-variant': 'primary',
            disabled: updatingName !== null,
            onClick: () => { void runUpdateAll() },
          }, updatingName !== null ? t('updating') : t('updateAllNow'))))

      let content
      if (listState.phase === 'loading') {
        content = h('div', { className: 'dsh-pu-table' },
          h('div', { className: 'dsh-pu-empty', role: 'status' }, t('loading')))
      } else if (listState.phase === 'failed') {
        content = h('div', { className: 'dsh-pu-message', 'data-tone': 'error', role: 'alert' },
          h('span', { className: 'dsh-pu-message-text' },
            listState.reason === 'remote-unavailable'
              ? t('remoteUnavailable')
              : t('loadFailed', { reason: listState.reason ?? '' })),
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-size': 'sm',
            onClick: () => { void readBundles() },
          }, t('retry')))
      } else if (bundles.length === 0) {
        content = h('div', { className: 'dsh-pu-table' },
          h('div', { className: 'dsh-pu-empty' },
            h('p', null, t('empty')),
            h('p', null, t('emptyHint'))))
      } else {
        content = h('div', { className: 'dsh-pu-table', role: 'table', 'aria-label': t('title') },
          h('div', { className: 'dsh-pu-thead', role: 'row' },
            h('span', { role: 'columnheader', key: 'n' }, t('colName')),
            h('span', { role: 'columnheader', className: 'dsh-pu-cell-version', key: 'v' }, t('colVersion')),
            h('span', { role: 'columnheader', key: 'l' }, t('colLatest')),
            h('span', { role: 'columnheader', key: 's' }, t('colStatus')),
            h('span', { role: 'columnheader', key: 'a' }, t('colAction'))),
          bundles.map(renderRow))
      }

      return h('div', { className: 'dsh-pu-root' },
        head,
        h('div', { className: 'dsh-pu-body', ref: bodyRef },
          summary,
          notice === null
            ? null
            : h('div', {
              className: 'dsh-pu-message',
              'data-tone': notice.tone,
              role: notice.tone === 'error' ? 'alert' : 'status',
            },
            h('span', { className: 'dsh-pu-message-text' }, notice.text),
            h('button', {
              type: 'button',
              className: 'dsh-pu-btn',
              'data-size': 'sm',
              onClick: () => { setNotice(null) },
            }, t('close'))),
          batchPanel,
          content,
          // Every installed plugin may be a local or Git install, which leaves
          // the table full of "not updatable" with no reason on screen.
          listState.phase === 'ready' && bundles.length > 0 && updatable.length === 0
            ? h('p', { className: 'dsh-pu-stamp' }, t('emptyHint'))
            : null,
          h('p', { className: 'dsh-pu-stamp' }, t('rebootNote'))))
    }

    /* ------------------------------------------------------------------ apply */

    return {
      // `remote.pluginManager` is the Host capability this page drives; listed
      // in `inject` so the plugin stays inactive in a composition without it
      // instead of registering a page that could never do anything.
      inject: ['slots', 'locale', 'remote', 'remote.pluginManager'],
      apply(ctx) {
        // One stylesheet owned by this plugin instance. The effect captures the
        // node it created and removes exactly that node; removing by selector
        // would delete a stylesheet another live instance still needs.
        ctx.effect(() => {
          const doc = globalThis.document
          if (doc === undefined) return () => {}
          const style = doc.createElement('style')
          style.setAttribute('data-dsh-plugin-updater', '')
          style.textContent = CSS
          doc.head.appendChild(style)
          return () => { style.remove() }
        }, 'plugin-updater: page styles')

        const locale = ctx.get('locale')
        if (locale !== undefined && typeof locale.register === 'function') {
          ctx.effect(
            () => locale.register(NS, { zh, en }),
            'plugin-updater: dictionaries',
          )
        }

        const manager = ctx.get('remote')?.pluginManager
        const remote = ctx.get('remote')
        // The generated Remote namespaces can be mounted after this apply runs,
        // and a replaced namespace must not leave the page holding a stale copy.
        const getManager = () => ctx.get('remote')?.pluginManager

        // The background check runs while the client is loaded, whether or not
        // the page is open: the sidebar dot and the page both read its results.
        const autoCheck = createAutoCheck(getManager)
        ctx.effect(() => {
          autoCheck.start()
          let stopReset
          try {
            // A reconnect means the last attempt may have failed offline; the
            // scheduler checks whether a fresh answer is actually missing.
            stopReset = ctx.on('connection/reset', () => { autoCheck.requestIfStale() })
          } catch {
            stopReset = undefined
          }
          return () => {
            autoCheck.dispose()
            if (typeof stopReset === 'function') stopReset()
          }
        }, 'plugin-updater: background checks')

        /**
         * Copy for the sidebar label. `label` is a thunk the host re-reads on
         * every projection, so resolving the language here keeps the entry
         * following a locale switch; English is the fallback for a language
         * this plugin does not carry.
         */
        const copy = (key, params) => {
          let active
          try {
            active = locale?.getSnapshot?.()?.active
          } catch { /* stay with the fallback */ }
          const dict = typeof active === 'string' && active.toLowerCase().startsWith('zh') ? zh : en
          return fill(dict[key] ?? en[key] ?? zh[key] ?? key, params)
        }
        const activeLocale = () => {
          try {
            const active = locale?.getSnapshot?.()?.active
            if (typeof active === 'string' && active.length > 0) return active
          } catch { /* stay with the fallback */ }
          return 'en'
        }

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 35,
          label: () => copy('panel'),
          locale: NS,
        }, PanelIcon))

        ctx.slots.inject('sidebar.panellist.trailing', () => ctx.slots.register({
          name: 'sidebar.panellist.trailing',
          id: PANEL_ID,
          order: 35,
          locale: NS,
          inject: () => ({
            subscribe: updateStore.subscribe,
            getSnapshot: updateStore.getSnapshot,
            localeService: locale,
          }),
        }, UpdateBadge))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            manager,
            getManager,
            remote,
            localeService: locale,
            localeId: activeLocale(),
            // The client connection announces a reset after it reconnects; a
            // change made while the page was disconnected reached no event, so
            // the page re-reads the list then instead of showing stale data.
            onConnectionReset: (callback) => ctx.on('connection/reset', callback),
            requestCheckIfStale: autoCheck.requestIfStale,
          }),
        }, PluginUpdatesPage))
      },
    }
  },
})
