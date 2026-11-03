---
title: Wiki Schema
updated: 2026-11-03
last_synced_commit: a82ac73c63b44ab916e1bd6094028daf6b191d4d
commit_policy: committed
authority_entry: ../agent.md
---

# Project Metadata

| Field | Value |
| --- | --- |
| Project Name | Kreeper Console |
| Languages | TypeScript, Vue SFC, TSX |
| Frameworks | Vue 3, Vue Router, Naive UI, React Motion bridge |
| Build System | Vite |
| Entry Points | `src/main.ts`, `src/App.vue` |
| Test Framework | Node test runner |
| Package Manager | pnpm |
| Monorepo | no |

# Document Inventory

| Asset | Owner | Audience | Update Rule |
| --- | --- | --- | --- |
| `agent.md` | project authority | agents/operators | project facts change |
| `.llm-wiki/` | llm-wiki | agents/developers | codebase facts change |
| `AGENTS.md` | project rules | agents | behavior rule changes |
| `README.md` | human docs | developers | setup or public behavior changes |

# Directory Overview

- `src/components/`: first design system shell and copied licensed visual assets.
- `src/apps/`: project manifests, route translation and ESM lifecycle loading.
- `src/contracts/`: microfrontend and contextual topbar contracts.
- `src/router/`: host-owned browser routes.
- `src/styles/`: first design system and host-only styles.
- `demos/apple-svg-motion/`: launcher for the canonical shared SVG showcase (full5191 #svg / standalone5192); no Host product route. Formal SVG contracts/assets belong to kreeper-first-design-system.

# Wiki Conventions

- Article names use `kebab-case.md`.
- Internal references use relative Markdown links.
- Every page is reachable from `_index.md` within two clicks.
- No `_log.md`; Git owns history.
