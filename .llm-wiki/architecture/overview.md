---
title: System Overview
updated: 2026-10-19
---

# System Overview

Kreeper Console is the independent Host for `console.kreeper.cc`. It owns browser History, the first-design-system Shell, project navigation and topbar rendering. `RemoteApplication.vue` imports independently built ESM applications; there is no iframe. The business repositories remain independently buildable and deployable, with no shared backend or data store.

## Runtime boundaries

- Kreeproxy keeps its current page visuals. Only embedded chrome, routing, requests, overlays and lifecycle are adapted.
- Kreepai omits duplicate navigation when embedded; its standalone and Console builds share the application-owned first-design-system visual layer, authentication shell and page-loading/motion utilities. Specialized page/chart coverage is not complete.
- Marketing mounts its original React app without a duplicate Shell; it publishes navigation/session/header/version and portals only its existing account control to the Host topbar. Its independent backend remains protected before any data read.
- OpenStock mounts shared React business views through its own ESM adapter, application-local navigation and scoped overlays. Its Next backend owns the independent Authentik client, host-only sessions, market adapters and per-user Binance credentials; the Host never receives secrets or merges authentication stores.
- Vue children use memory history and marketing uses application-local page state when mounted; standalone QingZhou keeps hash history and Sub2API keeps web history.
- The Host menu is not authorization. Child guards and backend authentication remain authoritative; anonymous sidebar navigation contains only each project's homepage; a confirmed login restores that project's original role/feature-filtered business tree, which also drives search/titles; unified login and session sharing are not implemented.
- Native CSS `@scope` separates the Shell and application surfaces. QingZhou's runtime Naive styles use a dedicated observed style target and namespaced overlay containers. Kreepai's microfrontend compiler redirects body Teleports to an owned overlay root. Fonts retain original registrations; the scope is not a JavaScript/security sandbox.

See [routing](route-and-shell-contract.md), [manifests](../modules/project-manifests.md) and [local verification](../guides/setup.md). No production deployment is implied.

The [release tool](../guides/releases.md) assembles independent browser builds into immutable directories, pins per-tab runtime/resource versions and switches the served entry via an atomic symlink. Browser route bases are independent of static asset bases. No backend is packaged or redeployed by that operation.

Host global CSS is enclosed in a native scope excluding child roots. Root variables and native `html` scrollbar selectors explicitly use `:scope` inside that boundary; implicit `:root` or `html` matching must not be assumed. This keeps the document's native scrollbar hidden while the single Shell scrollbar remains responsible. Stylesheet regression tests cover both root matching cases.

`scripts/preview.mjs` is a development-only launcher: it snapshots independent build artifacts, starts loopback static/fixture servers and explicitly enables a serve-only bootstrap plugin in demo mode. The separate `--backends` mode requires explicit loopback origins and provides no fixture identity. This provides a reproducible read-only demo without sharing source or contacting business backends; see [setup](../guides/setup.md). None of this supplies production authentication or enters the deployed client.


## AI visual ownership

AI standalone and Console import the same application-owned `styles/design-system` and chart helpers. Runtime only handles mounting/routing/Host targets, CSS boundaries and available content geometry. Host continues to own one sidebar/header and project readiness; QingZhou content visuals are unchanged. Details belong to the [AI shared visual module](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md). Earlier embedded-only statements describe the previous release stage.
