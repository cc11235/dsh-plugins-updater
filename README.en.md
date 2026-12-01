# Plugin updates

[简体中文](./README.md) | English

An update panel for DeepSeek Harness (DSH): check and update every installed third-party plugin from one click in the sidebar.

## Install

```bash
dsh plugin add dsh-plugin-update
```

From a local directory:

```bash
dsh plugin add /path/to/UpdatePlugin
```

In DSH Desktop you can also use **Plugins → Add plugin** and pick the local directory.

After installing, open the page from the **Plugin updates** icon in the left sidebar.

## Features

- **Update all in one click**: the primary button checks every plugin that has not been checked yet, then folds every newer version into a single confirmation listing each plugin and its target version. One more click updates them in sequence. Progress and the final result (updated, failed, restart needed) are summarized in one line at the top of the page.
- **Git installs (public GitHub repositories)**: a GitHub plugin pinned to a specific commit has its release tags read too, and newer versions join the list.
- **Per-plugin control**: each row can be checked on its own and updated to a specific version.
- **Visible status**: up to date, update available, checking, check failed, and not updatable each have their own marker.
- **Automatic refresh**: the list re-reads itself when plugins are installed, removed, enabled, or disabled.

## How it differs from similar plugins

Several plugin updaters exist (for example `dsh-update-checker`, which only checks and never installs). This one focuses on:

- **Batch as the main path**: check once, confirm the whole set, run them in order — solving the "click through a dozen plugins" problem by default.
- **No registry access of its own**: version checks and installations are delegated entirely to DSH's built-in plugin manager. It neither duplicates that logic nor edits the profile directly.
- **Correctly degrades for local and Git installs**: plugins installed from a `link:` directory or a `git+` URL are never mistaken for updatable.

## Usage and limitations

- Only plugins installed from an **npm registry** have published versions to check; in addition, a **public GitHub repository pinned to a specific commit** has its release tags read. Git installs and local directory installs have no queryable version list and are marked "not updatable".
- **Two extra limits for Git installs**: the install must be pinned to a full 40-character commit (a tag-only install does not qualify), and only public repositories on `github.com` are supported — no token is sent, so private ones are skipped.
- GitHub checks use the anonymous API, limited to 60 requests per hour; exceeding it shows a retry-later hint.
- Plugins shipped with DSH update together with DSH and are not checked here.
- An update removes and reinstalls the plugin. A plugin that is already running may need a **DSH restart** before the new code takes effect; the page says so.
- Batch updates run **one package at a time**. A plugin that needs a restart does not stop the rest, and the outcomes are summarized together.
- Disabling this plugin only removes the page; it never changes any installed plugin.

## Compatibility

- Requires DSH `>=0.2.2-rc.1` (see `engines.dsh`).
- Web and desktop UI only (`dsh.client.platform: web`); the Host half registers no logic of its own.

## Development

```bash
node --check client.js
node --check index.js
```

Changes take effect through DSH's HMR without reloading the page:

```bash
dsh plugin add /path/to/UpdatePlugin
```

After editing `client.js`, the browser swaps in the new version automatically (DSH stat-polls the artifact every 500 ms).

## License

[MIT](./LICENSE)
