---
title: Current Documentation Sync State
updated: 2026-10-23
---

# Scope

Host source `5292c64` restores continuous project hover motion after adding the Console home entry. Adjacent projects share one Motion list while the home entry, business groups and nested menus retain their own scopes. Product versions and original spring parameters remain unchanged.

# Doc Impact Map

`components/sidebar-motion-react.tsx` and `tests/sidebar-motion.test.mjs` map to [project list behavior](architecture/route-and-shell-contract.md#project-list-spacing). The [release guide](guides/releases.md) links the [sanitized activation receipt](guides/sidebar-motion-release-20261023.json). The [retention contract](guides/operations-retention.md) records reference-safe cleanup. `agent.md` owns active release, recovery paths, source boundaries, concurrent deployment facts and browser evidence.

# Verification Boundary

All 44 Host tests, typecheck, production build and frontend index passed. The regression rendered separate project lists before the repair and one project list afterward. Desktop and collapsed browser samples contain continuous intermediate hover positions. Local 390/360px drawers, filtering and keyboard disclosure preserved their geometry and behavior. Physical touch and the OS reduced-motion branch were not exercised.

`console-20261023-sidebar-motion-c` was installed and atomically activated from six clean commits; five child source fingerprints match the preceding live manifest. It contains 1,192 manifest entries. Public acceptance checked 17 HTTP/cache responses and SHA-256 for ten remote entry/style resources; a fresh production browser loaded the new Host and observed continuous hover movement.

Runtime comparison was refreshed after the concurrent Authentik native release became healthy. The Console static activation and exact cleanup preserved the resulting 12 container identities/mounts and three service identities. A verified pre-release Console recovery point and private off-host copy are available. Seal/apply cleanup retained current plus three verified rollbacks and preserved 857 referenced old asset paths through aliases. No production login, business write, database restoration or service restart belongs to this Console change.

Authority remains a valid symlink; Markdown links, receipt JSON and the two-way index/authority entry are checked before documentation commit. Release evidence refers to the application source commit; this documentation follow-up does not rebuild the application.
