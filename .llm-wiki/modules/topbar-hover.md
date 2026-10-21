---
title: Host Topbar Hover
updated: 2026-10-22
---

# Ownership

`src/styles/topbar-hover.css` is imported by the Host's existing `src/styles/kreeper.css`. It updates only Host topbar action and shared topbar trigger hover layers; routing, authentication, menus, geometry and application content are unchanged.

Neutral triggers retain `--text-2`, the existing border and transparent/glass background. Their full-edge `::after` layer changes from a zero-blur inset shadow to `inset 0 0 32px rgb(0 7 7 / .12)`. Primary actions keep Apple blue and white text, with the same structure using 32% white. Both directions use 400ms ease. The overlay is pointer-transparent, extends to inset -1px and inherits the button radius; labels and functional icons remain above it. Disabled buttons do not activate the layer and reduced-motion disables its transition. Existing keyboard focus outlines remain independent.

# Verification And Release

`tests/topbar-hover.test.mjs` guards the shared animation parameters, text color, full-edge overlay and absence of geometry changes. Production artifacts can be derived from the verified active release with only this reviewed stylesheet patch and rebuilt QingZhou/Sub2API microfrontends; unrelated dirty Host code must not be bundled implicitly. The release manifest records the retained Host source separately from `sources.host.stylePatch` provenance.

The design showcase's white-background Logo is its own asset. Host and child application branding continue to use their existing configurations. Runtime and rollback evidence belongs to the [Project Authority](../../agent.md); installation and immutable asset verification follow [Releases](../guides/releases.md).

## See Also

- [Route And Shell Contract](../architecture/route-and-shell-contract.md)
- [Wiki Index](../_index.md)
