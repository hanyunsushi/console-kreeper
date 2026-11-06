---
title: Project Manifests
updated: 2026-10-22
---

# Project Manifests

The Console root is owned by `src/views/ConsoleHomeView.vue`, whose right-hand application title links to the existing `defaultPath` values below; its illustration tabs and automatic tour only select explanatory content. It is not a third business application and does not select the first project implicitly. Brand links return to `/`; project disclosure still only expands navigation. Application version is an optional mount publication, not manifest/package metadata; see [home and version ownership](../architecture/route-and-shell-contract.md#console-home-brand-links-and-application-version).

`src/apps/projects.ts` supplies product labels, default entry paths and initial loading titles, not a duplicated business menu. Each mounted child publishes its original permission/feature-filtered menu through `onNavigation`, plus a credential-free `{ authenticated, isAdmin, username }` snapshot through `onSession`.

QingZhou shares `createSidebarNavigation` from `frontend/src/composables/useSidebarNavigation.ts` between DashboardLayout and its MFE mount; Kreepai runs its original `AppSidebar` headlessly at embedded App scope across public and authenticated routes to reuse the existing admin/personal/user menu computations, including feature flags, simple mode, billing labels and custom entries. No second sidebar DOM is created. The Host preserves the original tree for permission-filtered search, page titles and signed-in sidebar navigation. Confirmed anonymous sessions show exactly one “首页” leaf per project. Existing original menus remain visible during page/topbar preparation. Refresh restores a per-tab display snapshot while the owning application revalidates its independent session; there is no sidebar loading replacement. A confirmed signed-in session shows that homepage plus the child's original permission/feature-filtered menu, retaining static groups and nested disclosure. The published homepage is deduplicated. Login/registration/account actions remain in the topbar.

`navigation.ts` validates application-relative paths and prefixes them with the product namespace; external/backslash routes and empty groups are discarded. Search and page titles use the same published tree. `sidebarMenuOptions` converts only the published tree, never invents admin routes, and keeps “首页” available for confirmed anonymous sessions and after logout. Public-only search/title data does not cause extra anonymous sidebar leaves. Inactive applications retain their last original menu; the per-tab display snapshot restores the same tree across reload until the remount revalidates the independent session. This cache is not a permission boundary; business router guards and backends remain authoritative. Management/account contents come from original application header components, never fabricated Host dropdowns. Icon render functions and disabled/default-expansion metadata pass through trusted same-origin ESM callbacks. Public Key usage/model-plaza descriptors carry `sidebar:false` because their original entry belongs to public/topbar navigation.

Each child adapter also publishes its own public navigation outside authenticated layouts, using `ConsoleNavigationItem.public: true`. Kreeproxy supplies server monitoring. Kreepai supplies home, Key usage and model plaza according to backend mode, feature flags and the plaza authentication requirement. Login/registration belongs to the contextual topbar, with original registration gating. Missing opt-in plaza configuration does not enable its menu. Authenticated original menus are available independently of the current page: public home routes receive the same permission/feature-filtered tree as dashboard routes. No shortened dashboard/admin fallback replaces the original tree. The Host filters every leaf independently when anonymous, never inherits a group's public flag into protected descendants, and keeps public leaves on logout while rejecting trailing private layout events.

`src/apps/routes.ts` owns route translation separately from menu rendering. `src/contracts/microfrontend.ts` owns Host project and topbar action descriptor types. Mounted children register their actual actions through `onTopbarActions`; the manifest does not duplicate business-page callbacks.

Each remote's entry/CSS can be configured by `VITE_KREEPROXY_REMOTE_ENTRY`, `VITE_KREEPROXY_REMOTE_CSS`, `VITE_KREEPAI_REMOTE_ENTRY`, `VITE_KREEPAI_REMOTE_CSS`, `VITE_MARKETING_REMOTE_ENTRY`, `VITE_MARKETING_REMOTE_CSS`, or the corresponding `window.__CONSOLE_MICROFRONTENDS__` entry. A release must pin both artifacts to the same version. API origins are server-side proxy settings, not extra public domain requirements.

See [runtime overview](../architecture/overview.md) and [route contract](../architecture/route-and-shell-contract.md).

## Navigation readiness and project icons

Kreepai's App mounts one original headless AppSidebar only in embedded mode; AppLayout renders its own sidebar only standalone. `useConsoleNavigation(items, ready)` publishes readiness through the optional `setNavigationReady` bridge. MFE mount waits for the initial original batch-image access and administrator settings checks before resolving, so Host presentation commits a complete initial menu. Subsequent original feature/session updates remain live. QingZhou computes its full original tree directly after independent session restoration, without waiting for DashboardLayout to mount. Neither change adds backend permissions or shares credentials.

`apps/navigation-snapshot.ts` explicitly selects descriptor fields and sanitizes static SVG paths before per-tab sessionStorage persistence. It rejects external/foreign-project routes, invalid/deep/oversized data and executable SVG features; unavailable storage falls back to original in-memory publication. Real anonymous/logout publication overwrites the protected display snapshot. Cached identity is used only for menu presentation, never for topbar identity, application guards or API access.

`src/components/NavigationIcon.vue` loads the user-supplied SVG Repo paths, the marketing Lucide SVG, and the authentik project mark derived from official `@goauthentik/brand-assets@2.0.0` inline from `src/assets/navigation/`. Project manifests use shield/AI/Authentik in the existing 18px icon slot, and Host-owned project homepage leaves use home in the existing 16px slot. The Authentik logo path geometry is retained while its paint follows `currentColor`; other user artwork is not authentik upstream artwork. Source provenance is recorded beside the assets.

The authentik child separately publishes `ConsoleNavigationItem.iconSvg` for its current native business-menu path graphic. Admin SVGs come from this fork's `menuIconForPath/menuIconPath` renderer, not upstream per-route SVG assets; category reuse explains repeated shapes. The Host passes the descriptor through routing, parses an SVG allowlist before rendering and snapshots only the sanitized static SVG. Navigation, expansion and role filtering remain child-owned.

## Version status ownership

Version/update status is an optional live child publication, not static project metadata or a copied menu action. `ProjectVersion.vue` uses the current project's status and optional handle only; authoritative protocol and independent brand hit regions are described in the [route contract](../architecture/route-and-shell-contract.md#console-home-brand-links-and-application-version). Upstream product version and dirty-source/build provenance must not be conflated.

## Console root versus project home routes

The Host-owned “公司官网” (`https://www.kreeper.cc/`) and “控制台首页” (`/`) leaves precede project parents in that order through Shell.homeOption. The website opens directly in the current tab; the routing and local Shell compatibility are owned by the [global entry contract](../architecture/route-and-shell-contract.md#global-console-homepage-entry). It remains independent of each original project's “首页”, original permission tree and per-tab display snapshot; it is not another project or protected business route. Both desktop and mobile use the same combined filter/menu data. Labels, icon and path are opt-in Host configuration rather than mandatory design-system project metadata.


## Marketing project

`marketing` owns `/marketing/` and its five original page descriptors. Its React app publishes authenticated navigation and account controls; anonymous Host navigation still exposes only the project homepage. Default runtime assets are `/apps/marketing/microfrontend/marketing-microfrontend.js` and `marketing.css`; sealed releases pin both under the release root. Optional `iconFromSvg` converts trusted original React-rendered Lucide markup into a Host Vue slot; persisted SVGs still pass through the existing snapshot sanitizer. This bridge does not accept arbitrary remote artwork or replace authorization.

Marketing reports its own package version0.1.0, independently of the Console release ID. Original source and API/scope/lifecycle responsibilities are maintained in the [marketing module](/Users/hinaw/marketing-dashboard/.llm-wiki/modules/console-runtime.md).

Marketing publishes `isAdmin` from its backend verified role rather than a constant. Its own account control shows the role, while the marketing server enforces read/write authorization; the Host does not infer privilege from names or client input. See [marketing authentication](/Users/hinaw/marketing-dashboard/.llm-wiki/guides/authentication.md#管理员与普通用户).


## authentik

`authentik` is a real ESM remote using the official Authentik project icon and identity/access-management caption; its visible product label is `Authentik`, while project key, routes and protocol identifiers remain lowercase. The child publishes original Admin and User menu entries and real session roles, including the SVG currently rendered by the child sidebar. Public state has only Home and a topbar login action. The application version is the real upstream authentik version (`2026.11.0-rc1` for this baseline), separate from the Console release ID. [Authentication/lifecycle contract](/Users/hinaw/authentik/.llm-wiki/modules/console-microfrontend.md).

## OpenStock

`openstock` owns `/openstock/` with `/dashboard` as default. Its original React business views are shared with the Next standalone entry; Vite adapts Next navigation/link/image and action calls without a second simplified UI. The child publishes backend-confirmed navigation/session and its original search, account, language and sign-out controls to the Host topbar. Anonymous sidebar state has only Home; backend APIs still enforce authentication.

Default assets are `/apps/openstock/microfrontend/openstock-microfrontend.js` and `openstock.css`, pinned beneath the sealed release root in production. `/api/openstock/` maps to Next `/api/`; its host-only session and fixed Console callback are separate from the standalone session and other projects. The child owns locale, scoped CSS, Radix portal teardown and account encryption. [OpenStock protocol](/Users/hinaw/openstock/.llm-wiki/modules/console-microfrontend.md) is the module owner, while deployment/acceptance belongs to each project's authority.
