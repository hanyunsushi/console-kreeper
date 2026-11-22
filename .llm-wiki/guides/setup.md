---
title: Setup and Verification
updated: 2026-11-22
---

# Setup

Host自身样式与五项目CSS边界由[前端接入指南](host-design-system.md)记录；独立5191示范与Host消费方源码是两个入口。

The canonical local root is `/Users/hinaw/console-kreeper`. The GitHub repository is [hanyunsushi/console-kreeper](https://github.com/hanyunsushi/console-kreeper), private, with the `main` branch. Clone with `git clone https://github.com/hanyunsushi/console-kreeper.git`. The dated task location is a local compatibility symlink; scripts and new sessions should use the canonical root. Moving this local checkout does not deploy or alter OCI releases.

Host requires modern browser support for native CSS `@scope` and Node supporting TypeScript stripping for route unit tests (Node 22.18+; checked here with Node 26). Unsupported browsers see a loading error, not unscoped business CSS.

```sh
pnpm install
pnpm run typecheck
pnpm test
python3 -O tests/oci-retention.test.py
python3 -O tests/oci-recovery.test.py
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

The fixture server uses a separate allowlist: only the two snapshot asset roots and the loopback synthetic APIs (including AI aliases) are forwarded. Other app/API prefixes return 404 and do not inherit ordinary Vite backend origins.

## Real-backend development and deployment

After building the independent MFE artifacts, start the real-backend preview against explicitly chosen loopback development servers:

```sh
CONSOLE_KREEPROXY_API_ORIGIN=http://127.0.0.1:18081 \
CONSOLE_KREEPAI_API_ORIGIN=http://127.0.0.1:18082 \
pnpm run preview:backends
```

This starts Host 4321 and snapshot static servers 4322/4323. It does not start an API fixture, inject a demo identity or initialize a database; the demo start URL returns 404. Origins are required and must be loopback HTTP(S) origins without credentials or paths. The two-app allowlist retains the QingZhou OAuth callback handoff and AI aliases. Neither isolated mode inherits ordinary dev proxy origins or ambient client-side Vite overrides. Both applications use their own real login; local writes affect whichever development backends the operator selected. Stop/restart to refresh the artifact snapshot. Ctrl+C stops this launcher, not independently managed backend processes.

The plain `pnpm run dev` command still uses `vite.config.ts` proxies and requires independently served artifacts/backends. Remote origins use `CONSOLE_KREEPROXY_REMOTE_ORIGIN` / `CONSOLE_KREEPAI_REMOTE_ORIGIN`. Do not assume a backend is running merely because the Host builds. For deployment, see [Immutable Console Releases](releases.md) and the [proxy contract](../architecture/route-and-shell-contract.md).

## Standalone design showcase

The independent design-system showcase is separate from the Host. Read the [skill entry](/Users/hinaw/.codex/skills/kreeper-first-design-system/SKILL.md) and load only the affected topic. The [showcase page](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/showcase.md) owns dependency setup and scene locations; [verification](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/verification.md) owns current check methods. [Package maintenance](design-system-package.md) links the local evidence and documentation boundaries.

```sh
node /Users/hinaw/.codex/skills/kreeper-first-design-system/scripts/preview-showcase.mjs \
  /Users/hinaw/console-kreeper/output/design-system-preview/deps \
  --out /Users/hinaw/console-kreeper/output/design-system-preview/page --port 5191
```

Open `http://127.0.0.1:5191/`; charts/numbers use `#charts` / `#typography`, SVG uses `#svg`. The [SVG guide](apple-svg-motion-showcase.md) also covers the standalone5192 launcher. The generator copies the canonical package; changes do not automatically propagate into an already generated page. Keep installation isolated from consumer projects.

Current design values belong to their topic pages, including [table](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/content.md), [sidebar](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/sidebar.md), [branding](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/branding.md) and [Apple/AntV/ECharts](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/apple-antv-echarts-preview.md). Do not append previous task receipts or superseded candidates to these setup steps. No consumer integration or production rollout is required for this package cleanup.

## Evidence boundary

The read-only demo and real-backend acceptance are distinct. Real authentication acceptance uses source-built local servers, a fresh SQLite database and separate temporary PostgreSQL/Redis test containers; it does not connect to production data. Password login, real token refresh, cookie scope, reload and independent logout are covered. The original AI administrator compliance confirmation remains for the operator; it was not accepted or bypassed. No live external IdP, production TLS/cookie policy, every route/action, paid/provider workflow or production mutation safety is inferred.

Shell Motion `use client` and large-chunk messages remain build warnings. First-design-system source-snapshot audit reports expected adapter/source drift in QingZhou; no generic skill snapshots or visual token contract were silently rewritten. Detailed browser measurements are maintained in Project Authority, not inferred from these source checks.

Acceptance includes populated long-value account cards, real create dialogs, role-filtered menus, anonymous AI login layout and touch controls. Embedded chart adaptation is documented in the [Kreepai visual module](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md); detailed actual-browser results belong to [Project Authority](../../agent.md). No production login, write workflow or complete specialized-page coverage is inferred.
