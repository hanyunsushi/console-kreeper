---
title: System Overview
updated: 2026-10-18
---

# System Overview

Kreeper Console is the independent host for `console.kreeper.cc`. The host owns the browser history route, the first design system Shell, project-level navigation and contextual topbar action rendering.

Kreeproxy and Kreepai remain independent applications. The current repository contains the host-side manifests and placeholder adapter surface; it does not yet embed either production application or call either backend.

## Boundaries

- Kreeproxy keeps its existing visual system and only receives microfrontend integration work.
- Kreepai receives microfrontend integration work and later content-page visual migration.
- The host menu is navigation chrome, not an authorization boundary.
- API prefixes and reverse proxy configuration are deferred until the real child applications are mounted.
