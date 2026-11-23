/**
 * Host half of the plugin updater bundle.
 *
 * The capability itself is the Host's `pluginManager` Remote, whose methods
 * (`listBundles`, `listVersions`, `updateBundle`) already own the registry
 * lookups, the version checks, and the reinstallation. This plugin adds no Host
 * behavior of its own: it contributes the sidebar entry and the update page in
 * the browser half, so the row exists only to carry that Client module.
 */
export function apply() {}
