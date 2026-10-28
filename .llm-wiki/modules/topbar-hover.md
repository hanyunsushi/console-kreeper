---
title: Host Topbar Hover
updated: 2026-10-28
---

# Ownership

`src/styles/topbar-hover.css` is imported by `src/main.ts` after the design-system entry and Host adapters. Neutral actions use the original gray background highlight; primary actions brighten the Apple base color. Both directions follow the canonical button duration/easing, with independent keyboard outlines and disabled/loading states. The former inset-shadow pseudo layer is removed. Geometry, menus, actions, identity and the original application-topbar mount remain owned by `KreeperShell.vue` and its application context.

`postcss.config.mjs` scopes every Host stylesheet to exclude all five application surfaces, including their topbar/portal wrappers. Child-provided controls keep their native component CSS. Functional Host SVGs use `SfIcon`; hover changes color and real selection/open state changes to a genuine Fill variant. Directional chevrons retain their existing CSS geometry.

# Verification

`tests/topbar-hover.test.mjs` guards original-color feedback and absence of an inner-light layer. `tests/style-boundary.test.mjs` covers the five application exclusions. Current source/browser evidence and local-versus-production boundaries belong to [Host design adoption](../guides/host-design-system.md) and [Project Authority](../../agent.md).

## See Also

- [Route And Shell Contract](../architecture/route-and-shell-contract.md)
- [Wiki Index](../_index.md)
