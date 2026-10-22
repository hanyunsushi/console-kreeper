---
title: Current Documentation Sync State
updated: 2026-10-22
---

# Scope

The Console showed “控制台版本资源未就绪” on remote application routes. Its Host JavaScript had been compiled under an older release and was intentionally retained in release B, while B's blocking runtime configuration correctly pointed all remote applications at B. The source check incorrectly required the Host compile ID to equal the runtime release ID.

# Doc Impact Map

`src/apps/remote-config.ts` owns selection and validation of immutable child URLs. `.llm-wiki/guides/releases.md` owns the release compatibility contract and deployment mechanics. `agent.md` owns the current production pointer, rollback target, source boundaries and activation evidence.

# Verification Boundary

The check now uses the loaded runtime release as the authority for each remote entry/CSS path, while still rejecting absent runtime state, mismatched paths and external URLs. The remote-config focused tests, all 43 Console tests, typecheck and production build passed. Build output retained existing Framer Motion `use client` and large-chunk warnings.

Production current is `console-20261022-runtime-config-fix-a`; previous is `console-20261022-design-sync-b`. The immutable package was fully verified and atomically activated. Public version and ten child entry/CSS resources returned HTTP 200. A fresh authenticated Chrome tab loaded Kreepai home/navigation without the error. Twelve containers and QingZhou, sing-box and Cloudflare Tunnel services were unchanged. This was a static Host artifact repair, with no login submission, business write, database change or service restart. Release hashes and deployment receipt are maintained by Project Authority and the [release guide](guides/releases.md).

The source worktree remains dirty with pre-existing unrelated changes; no commit was created. Production source provenance reflects the immutable release package, not the complete current worktree.

# 发布与恢复收尾

运维合同及当前产物/恢复材料已同步。源码发布和文档后续提交分别记录；历史数据缺口不伪造恢复点。详细验证与真实运行身份归agent.md及operations-retention。
