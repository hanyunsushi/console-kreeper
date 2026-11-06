---
title: Host Topbar Hover
updated: 2026-11-06
---

# Ownership

`src/styles/topbar-hover.css` is imported by `src/main.ts` after the design-system entry and Host adapters. Neutral actions use the original gray background highlight; primary actions brighten the Apple base color. Both directions follow the canonical button duration/easing, with independent keyboard outlines and disabled/loading states. The former inset-shadow pseudo layer is removed. Geometry, menus, actions, identity and the original application-topbar mount remain owned by `KreeperShell.vue` and its application context.

`postcss.config.mjs` scopes every Host stylesheet to exclude all five application surfaces, including their topbar/portal wrappers. Child-provided controls keep their native component CSS. Functional Host SVGs use `SfIcon`; shared `src/styles/components.css` owns their hover/focus and active colors. `KreeperShell.vue` binds search focus/query, mobile drawer state and transient action presses to genuine Fill pairs. `TopbarHoverMenu.vue` exposes a `filled` trigger-slot state: hover/focus can open the panel, while a native click or keyboard activation enables Fill until the panel closes. Panel selections do not reactivate the trigger. Directional chevrons retain their existing CSS geometry. The canonical state rules are maintained in the [SVG contract](/Users/hinaw/agent-skills/custom/kreeper-first-design-system/references/svg.md#界面功能图标统一sf配对).

# Local scope

Console Host and canonical Shell now mount the content-topbar Liquid Glass material through their own header ref and component lifecycle. `src/utils/topbar-liquid-glass.ts`, `src/styles/topbar-liquid-glass.css`, the original preset and MIT license match the canonical assets byte for byte; `src/reference/liquid-glass/PROVENANCE.md` retains the upstream commit and adapts only the local documentation link. `src/styles/kreeper.css` imports the material after the existing component rules, within the Host's five-application CSS boundary.

The material uses the confirmed Studio preset (thickness 12.67, distance 0.096, refraction 1.68, dispersion 6.71, blur radius 17), keeps the 64px header and original border geometry, and samples the backdrop with an SVG filter. Each Shell owns one SVG definition, geometry cache, ResizeObserver and window resize listener; unmount clears these and the element's material attributes/properties. Unsupported filter syntax leaves the original glass fallback. There is no document scan, scroll listener or application-root material mount.

The public header, sidebar brand, dropdown panels, route switches and application-provided controls retain their separate surfaces. The canonical Shell/PublicHeader/menu components and the complete preview on port 5191 share the SVG state implementation; the standard showcase no longer needs a separate experimental material mount. The Host adoption is deployed in `console-20261106-topbar-glass-a`; child-application migration remains outside this change.

# Verification

The committed archive `bdbf2e2` passed 49 Host tests and the type-checked release build; the extra uncommitted homepage geometry test was excluded. Production IAB verified the selected runtime bootstrap, 64px live material, a single filter definition, body scroll with top0, sidebar resize and the 390×844 drawer, with no document overflow or captured console errors. Public route/cache/digest and recovery/retention results belong to the [release receipt](../guides/topbar-glass-release-20261106.json); the deployment changes only Host artifacts and retains all five child trees. Evidence is in `output/topbar-release-20261106/`.

The Host material adoption passed 50 tests, the type-checked production build, frontend index generation, CodeGraph sync and diff checks. Four copied runtime/material/preset/license files match canonical SHA256 values. Local IAB checks covered the source and compiled home at 1280px, compiled 390/360px layouts, sidebar collapse/filter resizing, the mobile drawer, menu opening with real Fill, and Shell teardown/remount (SVG counts 1 → 0 → 1). The compiled page retained a top position of 0 and height of 64px with body scroll at 526.5px; sampled layouts had no document overflow. The compiled-page error log was empty. Evidence is in `output/topbar-sync-20261106/`. These checks do not cover authenticated business pages, other engines, physical touch or an unsupported-engine fallback; canonical pixel fixtures were not rerun. Existing Vite test-server dependency-scan shutdown warnings, Motion directive and large-chunk build warnings remain.

`tests/topbar-hover.test.mjs` guards original-color feedback and absence of an inner-light layer. `tests/style-boundary.test.mjs` covers the five application exclusions. The 2026-11-06 run passed 50 Host tests, 82 canonical contract tests, both type checks/builds and the reviewed CSS baseline (one SVG-color rule added; existing rules/order/assets preserved). Browser checks on 1481×816, 390×844 and 360×800 covered account hover/click/close, Enter activation, search hover/focus, public admin/account and the mobile drawer; the account button stayed 120×32px, its SVG 18px, and the glyph color was #0088FF. No cross-engine or physical-touch acceptance is implied. Evidence is under `output/topbar-svg-20261106/`. The design-system publication reviewed those two pre-existing document hash mismatches against their exact committed bytes and corrected only their hash metadata. Its full 404-file package audit against the fixed bundled source snapshot passes. Current source/browser evidence and local-versus-production boundaries belong to [Host design adoption](../guides/host-design-system.md) and [Project Authority](../../agent.md).

## See Also

- [Route And Shell Contract](../architecture/route-and-shell-contract.md)
- [Wiki Index](../_index.md)
