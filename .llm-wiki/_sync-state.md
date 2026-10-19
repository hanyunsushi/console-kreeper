---
title: Current Documentation Sync State
updated: 2026-10-19
---

# Scope

Console home/brand/application version and AI request-gated motion/settings/control integration, deployed as Console-F and an application-only native frontend update. Separate OIDC commits and running backend compatibility are preserved. Source increments remain dirty; sealed release provenance records the exact frontend contents.

# Doc Impact Map

| Current source | Documentation owner | Evidence boundary |
| --- | --- | --- |
| `src/router/index.ts`, `src/views/ConsoleHomeView.vue`, `src/apps/projects.ts` | `architecture/route-and-shell-contract.md`, `modules/project-manifests.md` | Final evidence in Project Authority. |
| `src/App.vue`, `src/apps/version.ts`, `src/apps/RemoteApplication.vue`, `src/contracts/microfrontend.ts` | `architecture/route-and-shell-contract.md` | Final evidence in Project Authority. |
| `src/components/KreeperShell.vue` | route contract; canonical `references/sidebar.md` | Host owns brand links/footer and asset synchronization; documentation-only task does not edit components or coverage hashes. |
| AI `frontend/src/utils/page-loading.ts`, `shift5.ts`, App/router/client/AuthLayout/NavigationProgress | [AI shared visual module](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#request-gated-loading-and-motion) | Application-owned native/MFE preparation; Host module/mount/topbar readiness remains separate. |
| AI `frontend/src/views/admin/SettingsView.vue`; both child mount adapters | [AI review](/Users/hinaw/sub2api-src/.llm-wiki/modules/ai-design-review.md#settings-responsive-layout-and-controls), each child's Console module | Final evidence in Project Authority. |
| Verification/release boundaries | `agent.md` canonical target | Final evidence in Project Authority. |


# Validation and ownership

AI391 files/2982 tests, Host32 and QingZhou227 tests, source lint/typecheck, native and sealed three-project builds pass. Native20 routes1167/360px and Settings native/compiled six widths have no document overflow or clipped labels; slow-response189/1008ms sequence, persistent authentication aside, settings-only reveal, reduced-motion final state and44px coarse targets have separate browser receipts. Canonical110/55/273 audit and48 contracts/typecheck/build pass. Production read-only checks verify Console home/brand link, both backend version callbacks and Settings content; exact release/image/backups/rollback belong to agent.md authority. Protected OCI guide diff is unchanged. The schema baseline identifies the reviewed complete-source commit; documentation-only follow-ups may follow it. Wiki links/two-click index coverage/authority symlinks are checked by the final lint. No production settings, credentials or user data are copied into documentation.

## Canonical checkout and GitHub ownership

The Host checkout is `/Users/hinaw/console-kreeper`, with a local compatibility symlink at its former dated task location. `origin` is the private GitHub repository `https://github.com/hanyunsushi/console-kreeper.git`, default branch `main`. The complete Host source, independent ESM adapters, preview/release tooling, tests and Wiki are included; dependencies, build releases, browser evidence and credentials remain local/ignored. Moving and publishing this checkout does not deploy OCI. README/setup and cross-project authority/Wiki links use the canonical root. Host32 tests, type/build, locator generation, CodeGraph sync and Wiki links pass after relocation.

The complete-source relocation snapshot is `3823b29a43c4352c5e6ab9a803fbaeac137bcacd`. `last_synced_commit` anchors that reviewed code snapshot; a following documentation-only commit records the baseline.
