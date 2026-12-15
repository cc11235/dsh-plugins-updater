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
  grid-template-columns: minmax(0, 1fr) 110px 110px 190px 178px;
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

.dsh-pu-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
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

.dsh-pu-modal-scrim {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  background: color-mix(in srgb, #000 42%, transparent);
}

.dsh-pu-modal {
  width: 100%;
  max-width: 460px;
  box-sizing: border-box;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-radius: var(--dsw-radius-lg);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 12px 32px color-mix(in srgb, #000 28%, transparent);
  font-family: var(--dsw-font-family);
}

.dsh-pu-modal-title { margin: 0; font-size: 16px; font-weight: 500; line-height: 24px; }
.dsh-pu-modal-text { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-pu-modal-foot { display: flex; justify-content: flex-end; gap: 8px; }
.dsh-pu-modal-lead { margin: 0 0 8px; }
.dsh-pu-modal-list {
  margin: 0; padding: 8px 10px; list-style: none;
  max-height: 240px; overflow-y: auto;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
  display: flex; flex-direction: column; gap: 6px;
}
.dsh-pu-modal-list li { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: 12px; line-height: 18px; }
.dsh-pu-modal-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); }
.dsh-pu-modal-ver { flex: none; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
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
  .dsh-pu-actions { grid-column: 2; grid-row: 1 / span 2; }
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

    /* ---------------------------------------------------------------- dialog */

    /**
     * Confirmation for one package (`subject`) or a whole batch (`batch`).
     * A batch lists every package and its target version, so one click can
     * still be reviewed before it replaces that many installations.
     */
    function ConfirmDialog({ open, subject, batch, t, busy, onConfirm, onCancel }) {
      const boxRef = useRef(null)
      // The page passes a fresh `onCancel` arrow on every render. Holding the
      // latest one in a ref keeps the key handler subscribed for the dialog's
      // lifetime instead of unsubscribing and resubscribing on each render —
      // the page renders on every progress notice while a batch runs.
      const cancelRef = useRef(onCancel)
      cancelRef.current = onCancel

      useEffect(() => {
        if (!open) return undefined
        const doc = globalThis.document
        const onKey = (event) => {
          if (event.key === 'Escape' && !busy) {
            event.preventDefault()
            cancelRef.current()
            return
          }
          if (event.key !== 'Tab') return
          // The page behind the scrim is only unreachable by pointer; without
          // this, Tab walks out of the dialog and into that page.
          const box = boxRef.current
          if (box === null) return
          const focusable = box.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )
          if (focusable.length === 0) {
            event.preventDefault()
            box.focus()
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = doc.activeElement
          if (event.shiftKey && (active === first || active === box)) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        doc?.addEventListener('keydown', onKey)
        return () => { doc?.removeEventListener('keydown', onKey) }
      }, [open, busy])

      useEffect(() => {
        if (!open) return undefined
        const doc = globalThis.document
        const previous = doc?.activeElement
        boxRef.current?.focus()
        return () => {
          if (previous !== undefined && previous !== null && typeof previous.focus === 'function') previous.focus()
        }
      }, [open])

      if (!open) return null
      const single = subject !== null && subject !== undefined
      const many = Array.isArray(batch) ? batch : []
      if (!single && many.length === 0) return null

      const body = single
        ? h('p', { className: 'dsh-pu-modal-text', id: 'dsh-pu-modal-text' },
          t('confirmUpdate', { name: subject.name, from: subject.from ?? '—', to: subject.to }))
        : h('div', { className: 'dsh-pu-modal-text', id: 'dsh-pu-modal-text' },
          h('p', { className: 'dsh-pu-modal-lead' }, t('confirmUpdateAll', { count: String(many.length) })),
          h('ul', { className: 'dsh-pu-modal-list' },
            many.map(item => h('li', { key: item.name },
              h('span', { className: 'dsh-pu-modal-name', title: item.name }, item.name),
              h('span', { className: 'dsh-pu-modal-ver' }, `${item.from ?? '—'} → ${item.to}`)))))

      return h('div', {
        className: 'dsh-pu-modal-scrim',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onCancel() },
      },
      h('div', {
        className: 'dsh-pu-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'dsh-pu-modal-title',
        'aria-describedby': 'dsh-pu-modal-text',
        tabIndex: -1,
        ref: boxRef,
      },
      h('h2', { className: 'dsh-pu-modal-title', id: 'dsh-pu-modal-title' },
        single ? t('update') : t('updateAll')),
      body,
      h('div', { className: 'dsh-pu-modal-foot' },
        h('button', { type: 'button', className: 'dsh-pu-btn', onClick: onCancel, disabled: busy }, t('cancel')),
        h('button', {
          type: 'button',
          className: 'dsh-pu-btn',
          'data-variant': 'primary',
          onClick: onConfirm,
          disabled: busy,
        }, busy ? t('updating') : single ? t('updateNow') : t('updateAllNow')))))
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

      const [bundles, setBundles] = useState([])
      const [listState, setListState] = useState({ phase: 'loading', reason: undefined })
      const [checks, setChecks] = useState({})
      const [checkedAt, setCheckedAt] = useState(undefined)
      const [notice, setNotice] = useState(null)
      const [updatingName, setUpdatingName] = useState(null)
      const [subject, setSubject] = useState(null)
      const [batch, setBatch] = useState(null)

      const aliveRef = useRef(true)
      const busyRef = useRef(false)
      // The packages the batch confirmation was opened for, read by the
      // handler after `setBatch(null)` has cleared the visible list.
      const batchRef = useRef(null)
      // Latest per-package check records, readable from a loop that outlives
      // the render its callback was created in.
      const checksRef = useRef({})
      checksRef.current = checks
      // A read that returns after a newer read started carries older state;
      // the sequence lets it drop itself instead of overwriting the newer list.
      const readSeq = useRef(0)

      useEffect(() => {
        aliveRef.current = true
        return () => { aliveRef.current = false }
      }, [])

      // Latest listed bundles, readable from callbacks that outlive the render
      // they were created in (a Git check needs the bundle's own source).
      const bundlesRef = useRef([])
      bundlesRef.current = bundles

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
        const value = Array.isArray(answer.value) ? answer.value : []
        const rows = value
          .filter(bundle => bundle !== null && typeof bundle === 'object' && typeof bundle.name === 'string')
          .filter(bundle => bundle.installed === true && bundle.official !== true)
          .sort((a, b) => a.name.localeCompare(b.name))
        setBundles(rows)
        setChecks(current => pruneChecks(current, rows))
        setListState({ phase: 'ready', reason: undefined })
      }, [resolveManager])

      /**
       * Query one package's newer versions and record the answer.
       *
       * It returns the `PluginVersionList` so a caller can use the answer
       * directly. Reading it back from state immediately after the await is not
       * safe: React applies the `setChecks` of this call in a later task, so a
       * caller that read the rendered value right away would see the previous
       * render — which made a one-package batch look empty.
       * @param name - the installed package name.
       * @returns the Host's answer, or undefined when no manager is available.
       */
      const checkOne = useCallback(async (name) => {
        const manager = resolveManager()
        if (manager === undefined) return undefined
        const bundle = bundlesRef.current.find(item => item.name === name)
        const route = bundle === undefined ? undefined : checkTarget(bundle)
        setChecks(current => ({ ...current, [name]: { phase: 'checking', list: current[name]?.list } }))
        let list
        if (route !== undefined && route.kind === 'git') {
          // A Git copy has no Host-side version listing; its release tags are
          // read from the public repository instead.
          list = await gitVersionList(route.info, bundle.version)
        } else {
          let answer
          try {
            answer = await manager.listVersions(name, {})
          } catch (error) {
            list = { status: 'refused', problem: 'unknown', attempts: [], reason: String(error?.message ?? error) }
            if (aliveRef.current) setChecks(current => ({ ...current, [name]: { phase: 'done', list } }))
            return list
          }
          list = answer?.ok === true
            ? answer.value
            : { status: 'refused', problem: 'unknown', attempts: [], reason: answer?.error?.message ?? 'unknown' }
        }
        if (aliveRef.current) {
          setChecks(current => ({ ...current, [name]: { phase: 'done', list } }))
          setCheckedAt(Date.now())
        }
        return list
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

      useEffect(() => { void readBundles() }, [readBundles])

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
        setSubject(null)
        setNotice(null)
        const outcome = await updateOne(target)
        if (!aliveRef.current) return
        setUpdatingName(null)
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
        setBatch(null)
        batchRef.current = null
        setNotice(null)
        const updated = []
        const failed = []
        const cancelled = []
        const restarts = []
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
        if (!aliveRef.current) return
        setUpdatingName(null)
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
            const known = checksRef.current[bundle.name]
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
            from: bundle.version,
            to: candidate.version,
            registry: list.registry,
            spec: candidate.spec,
          })
        }
        if (targets.length === 0) {
          setNotice({ tone: 'ok', text: t('bulkNothing') })
          return
        }
        batchRef.current = targets
        setBatch(targets)
      }, [updatable, checkOne, t])

      const updateCount = useMemo(() => updatable.filter((bundle) => {
        const check = checks[bundle.name]
        return check?.phase === 'done' && updateCandidate(check.list) !== undefined
      }).length, [updatable, checks])

      const checking = updatable.some(bundle => checks[bundle.name]?.phase === 'checking')

      const renderRow = (bundle) => {
        const check = checks[bundle.name]
        const state = rowState(bundle, check, updatingName === bundle.name)
        const target = state.kind === 'outdated' ? state.target : undefined
        const title = localizedText(bundle.meta?.title, localeId) ?? bundle.name
        const description = localizedText(bundle.meta?.description, localeId) ?? bundle.description
        // A failed check used to render only "check failed"; the cause is shown
        // instead. A row that cannot be checked explains why, too.
        const note = state.kind === 'error'
          ? errorText(state.problem, t, check?.list?.gitReason)
          : state.kind === 'notUpdatable' ? notUpdatableReason(bundle, t) : undefined
        // The Host's own words are richer than the mapped sentence, so they win
        // as the hover text when it sent any.
        const tip = typeof state.reason === 'string' && state.reason.length > 0 ? state.reason : note
        return h('div', {
          className: 'dsh-pu-row',
          key: bundle.name,
          role: 'row',
          'data-plugin': bundle.name,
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
        h('div', { className: 'dsh-pu-actions', role: 'cell' },
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-size': 'sm',
            disabled: checking || updatingName !== null || check?.phase === 'checking',
            onClick: () => { void checkOne(bundle.name) },
          }, check === undefined ? t('checkAll') : t('recheck')),
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-variant': 'primary',
            'data-size': 'sm',
            disabled: target === undefined || updatingName !== null,
            onClick: () => {
              setSubject({
                name: bundle.name,
                from: bundle.version,
                to: target.version,
                registry: state.registry ?? null,
                spec: target.spec,
              })
            },
          }, updatingName === bundle.name ? t('updating') : t('update'))))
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
            disabled: listState.phase !== 'ready' || updatable.length === 0 || checking || updatingName !== null,
            onClick: () => { void checkAll() },
          }, checking ? t('checking') : t('checkAll')),
          // The one-click path: check what is stale, then offer every newer
          // version as a single confirmed batch.
          h('button', {
            type: 'button',
            className: 'dsh-pu-btn',
            'data-variant': 'primary',
            disabled: listState.phase !== 'ready' || updatable.length === 0 || checking || updatingName !== null,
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
        h('div', { className: 'dsh-pu-body' },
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
          content,
          // Every installed plugin may be a local or Git install, which leaves
          // the table full of "not updatable" with no reason on screen.
          listState.phase === 'ready' && bundles.length > 0 && updatable.length === 0
            ? h('p', { className: 'dsh-pu-stamp' }, t('emptyHint'))
            : null,
          h('p', { className: 'dsh-pu-stamp' }, t('rebootNote'))),
        h(ConfirmDialog, {
          open: subject !== null || batch !== null,
          subject,
          batch,
          t,
          busy: updatingName !== null,
          onConfirm: () => { if (subject !== null) void runUpdate(); else void runUpdateAll() },
          onCancel: () => { setSubject(null); setBatch(null); batchRef.current = null },
        }))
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
          }),
        }, PluginUpdatesPage))
      },
    }
  },
})
