---
title: Setup and Verification
updated: 2026-10-18
---

# Setup and Verification

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run build
pnpm test
pnpm run index:build
```

The local host uses `http://127.0.0.1:4310/`. Current verification covers host routing, project namespaces, contextual topbar action wiring and the explicit Kreeproxy/Kreepai visual boundary. Real child application mounting and production reverse proxy checks are pending.
