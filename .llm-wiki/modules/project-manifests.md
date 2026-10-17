---
title: Project Manifests
updated: 2026-10-18
---

# Project Manifests

`src/apps/projects.ts` is the current host-side manifest for Kreeproxy and Kreepai. Each project declares its product label, navigation options and page-level title/description/action metadata.

These descriptors are scaffolding for the eventual child-app adapter. Once the real applications publish navigation manifests, the static entries should be replaced or reconciled with authenticated child data rather than becoming a second independent route table.
