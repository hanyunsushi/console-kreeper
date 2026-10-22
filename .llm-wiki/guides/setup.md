---
title: Setup and Verification
updated: 2026-10-21
---

# Setup

The canonical local root is `/Users/hinaw/console-kreeper`. The GitHub repository is [hanyunsushi/console-kreeper](https://github.com/hanyunsushi/console-kreeper), private, with the `main` branch. Clone with `git clone https://github.com/hanyunsushi/console-kreeper.git`. The dated task location is a local compatibility symlink; scripts and new sessions should use the canonical root. Moving this local checkout does not deploy or alter OCI releases.

Host requires modern browser support for native CSS `@scope` and Node supporting TypeScript stripping for route unit tests (Node 22.18+; checked here with Node 26). Unsupported browsers see a loading error, not unscoped business CSS.

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
pnpm run index:build
```

## One-command read-only demo

Build each independent artifact, then start the Host's local demo:

```sh
(cd /Users/hinaw/qing-zhou-fork/frontend && npm run build:microfrontend)
(cd /Users/hinaw/sub2api-src/frontend && pnpm run build:microfrontend)
pnpm run preview:demo
```

Open `http://127.0.0.1:4311/__preview__/start?project=kreepai` for four synthetic account cards, or `?project=kreeproxy` for three `.invalid` demo nodes. The AI sidebar also opens the populated dashboard. The bootstrap uses an explicitly fake demo token and will not overwrite an existing non-demo `auth_token`; use an incognito window in that case. This is not real authentication or SSO.

`scripts/preview.mjs` binds 4311 (Host), 4312/4313 (Node static servers) and 4314 (fixture API) to loopback only. Keep the occupied 4310 untouched. It snapshots already-built artifacts into its own temporary directory so independent rebuilds cannot serve mixed hashes; restart the demo after rebuilding. Ctrl+C closes its services and removes only its own snapshot. It neither builds business repositories nor starts their backends. Override artifact roots with `CONSOLE_KREEPROXY_DIST` / `CONSOLE_KREEPAI_DIST` (the parent of `microfrontend/`).

All fixture data is synthetic. Business mutations and login submissions return 405; the only allowed POST is the read-only account batch-statistics query. The bootstrap plugin requires `CONSOLE_READONLY_PREVIEW=1`, is serve-only, and is not shipped in the production client. Do not use it for production identity or data verification.

## Real-backend development and deployment

After building the independent MFE artifacts, start the real-backend preview against explicitly chosen loopback development servers:

```sh
CONSOLE_KREEPROXY_API_ORIGIN=http://127.0.0.1:18081 \
CONSOLE_KREEPAI_API_ORIGIN=http://127.0.0.1:18082 \
pnpm run preview:backends
```

This starts Host 4321 and snapshot static servers 4322/4323. It does not start an API fixture, inject a demo identity, enable the bootstrap plugin or initialize a database. Origins are required and must be loopback HTTP(S) origins without credentials or paths. Both applications use their own real login; local writes affect whichever development backends the operator selected. Stop/restart to refresh the artifact snapshot. Ctrl+C stops this launcher, not independently managed backend processes.

The plain `pnpm run dev` command still uses `vite.config.ts` proxies and requires independently served artifacts/backends. Remote origins use `CONSOLE_KREEPROXY_REMOTE_ORIGIN` / `CONSOLE_KREEPAI_REMOTE_ORIGIN`. Do not assume a backend is running merely because the Host builds. For deployment, see [Immutable Console Releases](releases.md) and the [proxy contract](../architecture/route-and-shell-contract.md).

## Standalone design showcase

The full first-design-system showcase runs independently of the Host. Canonical button styles in `assets/styles/kreeper.css` cover solid primary buttons in both page content and teleported native Dialog actions, including the full-login entry. The split dropdown keeps its own two hit regions. Exact values and source-reference adaptations live in the [showcase contract](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/showcase.md).

```sh
node /Users/hinaw/.codex/skills/kreeper-first-design-system/scripts/preview-showcase.mjs \
  /tmp/kreeper-showcase-deps --out /tmp/kreeper-showcase --port 5191
```

The isolated dependencies are installed from `assets/showcase-package.json`; they include React/Motion/Headless UI for messages and the date-range bridge. Open `http://127.0.0.1:5191/#controls`. Blue hover layers use the accepted 32px blur/32% white and 400ms ease; gray ordinary/default-arc/topbar triggers use 32px/12% gray with text-2. The transparent 72px source-structure specimen has a visible neutral outline and gray hover shadow. Confirmation dialogs use native Naive fade/scale motion, while success/error/notification entries share the success-message motion in one top-right stack. NEmpty and all NResult statuses use the user-provided SVG; copy `assets/illustrations` alongside styles. The original SVG is retained in `assets/reference` and only display viewBox whitespace is cropped.

The date trigger intrinsic-width repair remains in place. Loading, empty/error copy, notification callbacks and native confirmation semantics remain separate. This updates reusable assets and the local preview; deployed applications do not change automatically. See [Project Authority](../../agent.md) for verification and [overlays](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/overlays.md) for feedback/placeholder integration. Current evidence is under `output/design-six-fixes/`.

Feedback surfaces use the topbar's `--topbar-surface` gradient and `--topbar-backdrop-filter` for success messages, error messages and notifications only. Ordinary Modal and native confirmation Dialog surfaces retain their prior appearance. The canonical CSS, pattern and overlay specification are synchronized; localhost preview 5191 is the verification target. This is not a production deployment.

The complete design showcase uses the white-background Kreeper logo from the desktop for its shell, public header, auth specimen and footer. The preview generator copies the PNG into the generated public assets. Application shells still receive their logo through the existing `brandIcon` prop; this showcase default does not replace business logos.

## Evidence boundary

The read-only demo and real-backend acceptance are distinct. Real authentication acceptance uses source-built local servers, a fresh SQLite database and separate temporary PostgreSQL/Redis test containers; it does not connect to production data. Password login, real token refresh, cookie scope, reload and independent logout are covered. The original AI administrator compliance confirmation remains for the operator; it was not accepted or bypassed. No live external IdP, production TLS/cookie policy, every route/action, paid/provider workflow or production mutation safety is inferred.

Shell Motion `use client` and large-chunk messages remain build warnings. First-design-system source-snapshot audit reports expected adapter/source drift in QingZhou; no generic skill snapshots or visual token contract were silently rewritten. Detailed browser measurements are maintained in Project Authority, not inferred from these source checks.

Acceptance includes populated long-value account cards, real create dialogs, role-filtered menus, anonymous AI login layout and touch controls. Embedded chart adaptation is documented in the [Kreepai visual module](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md); detailed actual-browser results belong to [Project Authority](../../agent.md). No production login, write workflow or complete specialized-page coverage is inferred.
