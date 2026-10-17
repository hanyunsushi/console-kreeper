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

The local host uses `http://127.0.0.1:4310/`; if that port is occupied Vite chooses the next port. Current verification covers host routing, project namespaces, contextual topbar action wiring and the explicit Kreeproxy/Kreepai visual boundary. A real browser run verified `/kreeproxy/dashboard` to `/kreepai/dashboard` and `/kreeproxy/users`, including menu replacement and contextual topbar actions. Real child application mounting and production reverse proxy checks are pending.

The production build passes with the existing Motion package's module-level `use client` warnings and a large entry chunk warning. These are build warnings, not failures.
