---
title: Route and Shell Contract
updated: 2026-10-18
---

# Route and Shell Contract

The host uses browser history routes under two product namespaces:

```text
/kreeproxy/<child-route>
/kreepai/<child-route>
```

The single `KreeperShell` instance renders the top-level project groups and the active project's internal menu. A project contributes menu entries and page metadata; the host translates menu selection into browser navigation.

The topbar visual contract stays fixed. A child page contributes only contextual action metadata such as `refresh` or `create-account`; the host renders those actions with the shared topbar geometry and emits an action event back to the child adapter.

The eventual adapter contract will expose `mount`, `unmount`, internal navigation, and contextual topbar events. The current placeholder view exercises the host route and action surface without pretending that either child application is already mounted.
