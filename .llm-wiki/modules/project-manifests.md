---
title: Project Manifests
updated: 2026-10-19
---

# Project Manifests

The Console root is owned by `src/views/ConsoleHomeView.vue`, which links to the existing `defaultPath` values below. It is not a third business application and does not select the first project implicitly. Brand links return to `/`; project disclosure still only expands navigation. Application version is an optional mount publication, not manifest/package metadata; see [home and version ownership](../architecture/route-and-shell-contract.md#console-home-brand-links-and-application-version).

`src/apps/projects.ts` supplies product labels, default entry paths and initial loading titles, not a duplicated business menu. Each mounted child publishes its original permission/feature-filtered menu through `onNavigation`, plus a credential-free `{ authenticated, isAdmin, username }` snapshot through `onSession`.

QingZhou describes `DashboardLayout.allMenuOptions`; Kreepai runs `AppSidebar` headlessly to reuse the existing admin/personal/user menu computations, including feature flags, simple mode, billing labels and custom entries. No second sidebar DOM is created. The Host preserves the original tree for permission-filtered search, page titles and signed-in sidebar navigation. Anonymous/unknown sessions show exactly one “首页” leaf per project. A confirmed signed-in session shows that homepage plus the child's original permission/feature-filtered menu, retaining static groups and nested disclosure. The published homepage is deduplicated. Login/registration/account actions remain in the topbar.

`navigation.ts` validates application-relative paths and prefixes them with the product namespace; external/backslash routes and empty groups are discarded. Search and page titles use the same published tree. `sidebarMenuOptions` converts only the published tree, never invents admin routes, and keeps “首页” available before loading and after logout. Public-only search/title data does not cause extra anonymous sidebar leaves. Inactive applications retain their last in-memory menu until remount revalidates the independent session. This cache is not a permission boundary; business router guards and backends remain authoritative. Management/account contents come from original application header components, never fabricated Host dropdowns. Icon render functions and disabled/default-expansion metadata pass through trusted same-origin ESM callbacks. Public Key usage/model-plaza descriptors carry `sidebar:false` because their original entry belongs to public/topbar navigation.

Each child adapter also publishes its own public navigation outside authenticated layouts, using `ConsoleNavigationItem.public: true`. Kreeproxy supplies server monitoring. Kreepai supplies home, Key usage and model plaza according to backend mode, feature flags and the plaza authentication requirement. Login/registration belongs to the contextual topbar, with original registration gating. Missing opt-in plaza configuration does not enable its menu. Authenticated layout menus are merged by the adapter; initial authenticated public pages supply a dashboard shortcut. The Host filters every leaf independently when anonymous, never inherits a group's public flag into protected descendants, and keeps public leaves on logout while rejecting trailing private layout events.

`src/apps/routes.ts` owns route translation separately from menu rendering. `src/contracts/microfrontend.ts` owns Host project and topbar action descriptor types. Mounted children register their actual actions through `onTopbarActions`; the manifest does not duplicate business-page callbacks.

Each remote's entry/CSS can be configured by `VITE_KREEPROXY_REMOTE_ENTRY`, `VITE_KREEPROXY_REMOTE_CSS`, `VITE_KREEPAI_REMOTE_ENTRY`, `VITE_KREEPAI_REMOTE_CSS`, or the corresponding `window.__CONSOLE_MICROFRONTENDS__` entry. A release must pin both artifacts to the same version. API origins are server-side proxy settings, not extra public domain requirements.

See [runtime overview](../architecture/overview.md) and [route contract](../architecture/route-and-shell-contract.md).
