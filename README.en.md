# Plugin updates

[简体中文](./README.md) | English

An update panel for DeepSeek Harness (DSH): check and update every installed third-party plugin from one click in the sidebar.

## Install

From npm:

```bash
dsh plugin add dsh-plugins-updater
```

From a local directory:

```bash
dsh plugin add /path/to/UpdatePlugin
```

In DSH Desktop you can also use **Plugins → Add plugin** and pick the local directory.

After installing, click the **Plugin updates** icon in the left sidebar to open the page.

## Features

- **Update all in one click**: the primary button checks the plugins that have not been checked yet, folds every newer version into one confirmation panel that lists each target version, and updates them in sequence. Progress and the outcome (updated, failed, cancelled, restart needed) are summarized at the top of the page.
- **Per-plugin control**: each row can be checked on its own, and a single plugin can be updated by itself.
- **In-page confirmation**: both the update confirmation and the release notes expand inside the page without a scrim or overlay, so other plugins stay visible; a row confirms in place, and the batch panel sits above the table.
- **Release notes**: when a newer version exists, a row can expand its release notes, and after clicking update the confirmation and the target version's notes appear directly below that row; a batch confirmation can expand them item by item. Notes come from the Release a plugin author published on GitHub and are prefetched together with the check, so expanding them is instant.
- **Automatic checks and a dot**: about 15 seconds after DSH starts, and then every 4 hours, the plugin checks in the background; when updateable plugins are found, a dot appears on the Plugin updates icon in the sidebar. Opening the page shows the versions already found so they can be updated directly, and a manual check or a finished update keeps the dot in sync.
- **Install source is recognised**: plugins from the plugin market, from GitHub at a fixed version, and from a local folder are handled separately, and the page states whether each can be checked and why.
- **Clear status**: up to date, update available, checking, check failed, a newer version that cannot be installed now, and not updatable each have their own marker; a failed check shows its reason.
- **Automatic refresh**: the list re-reads itself when plugins are installed, removed, enabled or disabled, and after the connection recovers.

## How it differs from similar plugins

- **Batch is the main path**: check once, confirm once, run in order — solving the "click through a dozen plugins" problem.
- **Conclusions follow the install source**: rather than checking whatever happens to be reachable, the market path uses DSH's own version query, a GitHub install at a fixed version reads the repository's release tags, and a local folder is reported as not checkable, with the reason.
- **No direct profile edits**: installation and removal both go through DSH's own plugin manager.

## Usage and limitations

- Plugins installed from the **plugin market (npm)** can be checked for newer versions.
- A plugin installed from **GitHub at a fixed version** has the repository's release tags read. Following a branch or a tag alone does not qualify: the install must name a fixed version.
- Only public repositories on `github.com` are supported; no credentials are sent, so private repositories are skipped.
- GitHub queries use the anonymous API, limited to 60 requests per hour; exceeding it shows a retry-later hint.
- Release notes are read only from the body of a Release on a public GitHub repository; when a plugin is not linked to a public repository or the author has not published a Release for that version, the page says they are unavailable and the update still works.
- Automatic checks run only while the DSH client is running (nothing runs in the background after DSH closes; the next start checks again); the first pass begins about 15 seconds after startup, a failed pass retries in about 5 minutes, and the interval is 4 hours.
- A plugin installed from a local folder has no version record to compare against; the row is marked "not updatable" and says why.
- Plugins shipped with DSH update together with DSH and are not checked here.
- An update removes the plugin and installs it again. If the plugin is running, the new code may need a **DSH restart**; the page says so.
- Batch updates run **one plugin at a time**; a plugin that needs a restart does not stop the rest, and the outcomes are summarized together.
- **A batch update cannot be cancelled midway**; the plugin already being updated runs to completion.
- **Updating this plugin itself** briefly closes the page (the package is removed and reinstalled); it recovers afterwards.
- Disabling this plugin only removes the page; it never changes any installed plugin.

## Compatibility

- Requires DSH `>=0.2.2-rc.1 || >=0.3.0-rc.1` (see `engines.dsh`): any 0.2.2 or 0.3.x release works.
- Web and desktop UI only (`dsh.client.platform: web`); the Host half registers no logic of its own.

## Development

Once installed as a link, edits to `client.js` take effect through DSH's HMR without reloading the page:

```bash
dsh plugin add /path/to/UpdatePlugin
```

DSH stat-polls the plugin artifact every 500 ms, so the browser swaps in the new version automatically. Syntax check:

```bash
node --check client.js
node --check index.js
```

## License

[MIT](./LICENSE)
