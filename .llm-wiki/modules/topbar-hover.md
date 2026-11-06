---
title: Host Topbar Hover
updated: 2026-11-06
---

# Ownership

`src/styles/topbar-hover.css` is imported by `src/main.ts` after the design-system entry and Host adapters. Neutral actions use the original gray background highlight; primary actions brighten the Apple base color. Both directions follow the canonical button duration/easing, with independent keyboard outlines and disabled/loading states. The former inset-shadow pseudo layer is removed. Geometry, menus, actions, identity and the original application-topbar mount remain owned by `KreeperShell.vue` and its application context.

`postcss.config.mjs` scopes every Host stylesheet to exclude all five application surfaces, including their topbar/portal wrappers. Child-provided controls keep their native component CSS. Functional Host SVGs use `SfIcon`; shared `src/styles/components.css` owns their hover/focus and active colors. `KreeperShell.vue` binds search focus/query, mobile drawer state and transient action presses to genuine Fill pairs. `TopbarHoverMenu.vue` exposes a `filled` trigger-slot state: hover/focus can open the panel, while a native click or keyboard activation enables Fill until the panel closes. Panel selections do not reactivate the trigger. Directional chevrons retain their existing CSS geometry. The canonical state rules are maintained in the [SVG contract](/Users/hinaw/agent-skills/custom/kreeper-first-design-system/references/svg.md#界面功能图标统一sf配对).

# Local scope

The canonical Shell/PublicHeader/menu components and the complete preview on port 5191 share the SVG implementation. Canonical Shell now owns the content-topbar Liquid Glass mount through its header ref and lifecycle; route switches, dropdown materials and sidebar surfaces retain their separate contracts. The separate experimental mount is removed from the standard preview. This design-system repository release is not a consumer-wide migration or Console production release.

# Verification

`tests/topbar-hover.test.mjs` guards original-color feedback and absence of an inner-light layer. `tests/style-boundary.test.mjs` covers the five application exclusions. The 2026-11-06 run passed 50 Host tests, 82 canonical contract tests, both type checks/builds and the reviewed CSS baseline (one SVG-color rule added; existing rules/order/assets preserved). Browser checks on 1481×816, 390×844 and 360×800 covered account hover/click/close, Enter activation, search hover/focus, public admin/account and the mobile drawer; the account button stayed 120×32px, its SVG 18px, and the glyph color was #0088FF. No cross-engine or physical-touch acceptance is implied. Evidence is under `output/topbar-svg-20261106/`. The design-system publication reviewed those two pre-existing document hash mismatches against their exact committed bytes and corrected only their hash metadata. Its full 404-file package audit against the fixed bundled source snapshot passes. Current source/browser evidence and local-versus-production boundaries belong to [Host design adoption](../guides/host-design-system.md) and [Project Authority](../../agent.md).

## See Also

- [Route And Shell Contract](../architecture/route-and-shell-contract.md)
- [Wiki Index](../_index.md)
