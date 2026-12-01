---
title: Immutable Console Releases
updated: 2026-12-01
sources:
  - scripts/release.mjs
  - scripts/release/lib.mjs
  - scripts/release/deploy.mjs
  - scripts/release/host-plugin.mjs
  - src/apps/remote-config.ts
  - src/router/index.ts
  - deploy/nginx.conf.example
---

# Release boundary

## Kreepai navigation and floating controls

`console-20261201-kreepai-navigation-a` derives from `console-20261126-kreepai-v025-a`. Kreepai's new embedded bundle and standalone application come from `b57db2bb9d0af81b88b8bdab5dfe4fe974477d75`. The release repins the Host HTML, keeps 1,039 Host and other application files byte-identical, and has 1,235 manifest entries. See the [release receipt](console-20261201-kreepai-navigation-release.json) for verification, recovery points and retention.

## Kreepai 0.2.25 targeted derivative

`console-20261126-kreepai-v025-a` is derived from the verified `console-20261124-white-home-b` tree. It rebuilds only Kreepai from Sub2API commit `d884098b25555b83432a1eb3305d1b3f893483dc`, the same source used for the standalone deployment. Host HTML repins the runtime configuration and its own asset URLs, while Host JavaScript/CSS and the four other applications retain their bytes and source metadata. The sealed manifest has 1,234 entries; 1,039 are byte-identical outside Kreepai and the three repinned release metadata files. See the [release receipt](console-20261126-kreepai-v025-release.json) for the verified activation, origin/public checks, recovery points and retention.

## White homepage and standalone viewport

The Host-only `console-20261124-white-home-b` derivative from `console-20261123-route-a` publishes the pure-white homepage and the standalone viewport correction together. All five child applications retain their 1,186 files and source provenance. Activation does not modify the OpenStock standalone Web or other business services. See [the release receipt](console-20261124-white-home-release.json) for runtime, recovery, browser and retention checks; installed physical iOS/iPadOS acceptance is still open.

## Sidebar route settling and OpenStock reveal

The verified derivative `console-20261123-route-a` updates only Host and OpenStock's embedded frontend, from clean commits `a84ffca` and `bda6113`. It preserves 1,156 files and the original provenance of the four other applications. The Console-only cutover does not update OpenStock's standalone Web container. See [the release receipt](console-20261123-route-release.json) for the verified manifests, anonymous browser/HTTP checks, recovery point, three rollback versions and compatibility alias.

## Console Shell audit follow-up

The Host-only derivative `console-20261122-shell-a` replaces `console-20261120-touch-rotation-a` and preserves the exact 1,186 embedded application files and their source metadata. The preflight found two missing legacy release URLs; 463 referenced assets were checked against independent historical manifests before the two URL aliases were restored to the verified rollback tree. The cutover did not replace the live Nginx configuration or shared OCI tools. Verified public routes, recovery/retention results and the anonymous Chrome rotation check are recorded in [the release receipt](console-20261122-shell-release.json); authenticated business flows and physical iOS/iPadOS were not exercised.

## Console touch-landscape Shell release

The verified Host-only derivative `console-20261119-touch-landscape-a` keeps the mobile Drawer boundary at `max-width:768px`, retains the visible desktop rail in iPad/iPhone landscape, fixes the coarse/no-hover landscape rail in viewport coordinates, and adds stable `100svh`/standalone safe-area handling. It was built from Host commit `5ba1ba7f93e854177ddde541281c37a32e64c68d` and activated from `console-20261119-low-frequency-d` to current after recovery point `/home/ubuntu/oci-recovery/console/20261119T155505Z`.

The package contains 1,232 manifest files; manifest SHA-256 is `ba57cb382d081bb4883307e8789a7e323f248e483960575578d89f5e8a20d52e`, with 1,186 embedded-application files retained byte-for-byte. Local gateway/public checks covered the root, five application routes, two health adapters, 24 release resources and a missing-resource 404. The 12 containers and three service identities were unchanged and healthy. Retention sealed/applied removal of only `console-20261113-frosted-a`, leaving current plus three usable rollback releases. See [the release receipt](console-20261119-touch-landscape-release.json); physical iOS/iPad rotation, authenticated business actions and full restore remain unverified.

## Console touch-rotation Shell follow-up

The Host-only follow-up `console-20261120-touch-rotation-a` fixes the second iOS Web App rotation drift after `console-20261119-touch-landscape-a`: non-Drawer coarse/no-hover chrome stays fixed in both orientations, the main region offsets the rail and header, rail/footer inline size is constrained, and viewport/orientation changes are coalesced to the next frame. It was built from Host commit `2f3df01283270aa7cea257a65aeea1f8cf21bd9e` and activated after recovery point `/home/ubuntu/oci-recovery/console/20261120T064317Z`.

The package contains 1,232 manifest files; manifest SHA-256 is `2fc8fc5f6e13c52ab9f785298f03485a14bcfa11704a663f8d7833f794f43986`, with 1,186 embedded-application files retained byte-for-byte. Static routes/resources/health and missing-resource 404 checks passed; all 12 containers and service identities stayed unchanged. Retention sealed/applied removal of only `console-20261119-sub2api-v023-a`, leaving current plus three rollback releases. See [the rotation release receipt](console-20261120-touch-rotation-release.json); physical iOS/iPad rotation and authenticated business actions remain unverified.

## Console low-frequency design-system release

The verified release console-20261119-low-frequency-d updates the Kreepai embedded frontend from Sub2API commit 5acb68f5f518f9ea49923de4c2512cdacbc699d3 and rebuilds the Host from 53fb7a8cc917220029bdccba688c0c2b69c6eecc. It derives from the live console-20261119-sidebar-text-a and contains 1,232 manifest files. Manifest SHA-256 is 4f853c851433504ef881aaaf80bad3b22c19cda2d337142fcde650dd306c3355.

The release was installed and atomically activated after recovery point /home/ubuntu/oci-recovery/console/20261119T130058Z. Local gateway verification covered 19 manifest-backed resources, nine routes and a missing-resource 404. Public version, root page, Kreepai entry and CSS returned 200. The Console container and the other 11 containers kept their identities. Authenticated production business actions and a full restore startup drill remain outside this acceptance.

## Console AI static alignment

The verified release `console-20261119-sub2api-v023-a` updates only the Kreepai embedded frontend to standalone Sub2API `0.2.23` (`cbf753cfb664719ca5f91869e65476a19f15d607`); it derives from the verified live release and retains Kreeproxy, marketing, Authentik, OpenStock and the remaining Host files byte-for-byte. The current/previous pointers, manifest/archive digests, recovery point, HTTP checks and retention receipt are recorded in [the alignment receipt](console-20261119-sub2api-v023.json) and the [project authority](../../agent.md). This static activation does not restart Nginx or any business backend.

## Console mobile sidebar text clipping

The verified Host derivative `console-20261119-sidebar-text-a` changes only the Host CSS rule that reset the `.n-menu-item-content-header` text layer to `border-radius: 0`; the five embedded application trees and their provenance remain byte-identical to `console-20261119-sub2api-v023-a`. Source is `0d0ac863ff3fd3239f21984f088ab6dd37ac4462`; manifest SHA-256 is `60192d6a95858a3e6867d6d5d4e7db46f4adc505f071d46f661987d67a283315`. It was verified, installed and atomically activated without restarting Nginx, backend services, databases or business containers. See the [sidebar text release receipt](console-20261119-sidebar-text-release.json). The next retention cleanup is intentionally deferred because the shared OCI guard observed transient stopped ephemeral build containers; no volumes, images or business data were removed.

Console Host设计系统定向发布从已验marketing-design-b派生，只重建Host并保留五子应用原文件/来源；实现归[Host指南](host-design-system.md)，本次校验/浏览器/保留/恢复证据见[发布回执](host-design-release-20261028.json)，活动指针归[权威](../../agent.md)。

营销当前定向发布、原值UI/品牌缓存修正、保护集和回滚证据见[双入口发布回执](marketing-design-release-20261028.json)；实时指针与恢复点由[项目权威](../../agent.md)维护。Host及其他子应用保留，认证态业务验收与公开资源检查分开。

The verified Host release is `console-20261023-font-cards-b`, derived from the live `console-20261023-marketing-modal-a`. Host source `4e72563` is built from a clean Git archive; all five existing child trees (1,157 files) are byte-identical to that baseline, with their original provenance retained. The package has1,195 manifest entries. See the [sanitized receipt](font-cards-release-20261023.json) and [authority](../../agent.md) for active state, browser evidence, recovery and retention. Dated acceptance sections below describe their corresponding historical releases.

One Console release contains the Host and its declared Kreeproxy, Kreepai, marketing, authentik and OpenStock browser artifacts. Older manifests without optional newer applications remain valid; a declared source requires its complete ESM/CSS pair. It does not contain business backend source, databases, credentials or migrations. Each repository retains its own standalone build, route implementation and upstream update process. An embedded frontend must remain compatible with the selected backend API; packaging does not establish that compatibility with production.

The Host owns root Web History (`/kreeproxy/...`, `/kreepai/...`, `/marketing/...`). Vite's asset base only pins static files; it must never become the Host router base. Child embedded histories keep their product href bases.

## Targeted Host and Authentik derivative

For a paired navigation change, replace only clean committed `host/` and `apps/authentik/microfrontend/` in the verified current copy. Preserve the four other app trees and their exact provenance, then seal, verify, install and atomically activate. Native Authentik is a separate same-image server/worker deployment with backend/migration equality and complete data/configuration backup; a frontend failure restores code and override only. Current validation and recovery pointers are in the [paired release receipt](authentik-navigation-release-20261106.json) and [authority](../../agent.md).

## Targeted Host derivative

For a Host-only change, verify the live current manifest, build Host from the committed archive with the new immutable asset base, and replace only `host/` in a separate copy of that verified release. Preserve every child's exact file bytes and source provenance, including any inherited dirty/documentation-only annotation. Seal runtime/version/manifest with the standard library, verify, install and activate serially after another pointer/runtime check. If another deployment advances current, derive again from that current release before activation. Product version stays separate from the release id.

Font readiness acceptance must include actual browser content after the loading indicator ends; a hidden DOM tree with correct resource digests is insufficient. The Host home indicator stays outside its gated region, and the page-paint boundary can settle when background requestAnimationFrame is paused. Native children retain their subsequent route/request lifecycle. Source/synthetic, public HTTP and real production browser checks remain separate evidence.

## Build and provenance

From the Host repository, with dependencies installed in all four repositories:

```sh
pnpm run release:build --id console-20261018-k
pnpm run release:verify output/releases/console-20261018-k
```

Use a new id for each attempt; existing ids, artifacts and logs are not overwritten. Optional `--kreeproxy`, `--kreepai`, `--marketing`, `--authentik`, `--openstock` and `--output` select repository/output directories. `--reuse-from VERIFIED_RELEASE_DIRECTORY` copies the four existing remote application trees byte-for-byte and records `retainedFromRelease`; only Host and OpenStock are built for that expansion. Each child receives `CONSOLE_MFE_ASSET_BASE` and `CONSOLE_MFE_OUT_DIR`; normal standalone/default MFE outputs are not replaced by release builds. Host equivalents are `CONSOLE_HOST_ASSET_BASE` and `CONSOLE_HOST_OUT_DIR`.

`manifest.json` records each repository HEAD, whole-repository dirty state and a SHA-256 fingerprint of relevant frontend/build sources, plus size and SHA-256 for every artifact. Source fingerprints are checked before/after compilation. A dirty build is identified as dirty; its Git HEAD alone cannot reproduce the uncommitted source. The fingerprint identifies the working source snapshot but does not archive that source or replace dependency/toolchain retention.

For Host builds use clean committed sources and a frozen lockfile. The build CLI also rechecks HEAD and records Host Node/pnpm versions and asset base. Pinned Host Vite builds ignore local env files and do not embed other ambient `VITE_*` variables. Record the approved archive and manifest digests separately from the uploaded files. Updated portable tools enforce `--manifest-sha256 <approved hex digest>` on `verify`, `install`, `activate`, and `rollback`. Pass the digest of the target release (the previous release for rollback); activation and rollback check it under the deployment lock before moving either pointer. Use a separately trusted digest, not one supplied only by the candidate. When extracting an archive use the already trusted operator-side tools, or verify the independently approved archive before executing the tools inside it.

The archive includes `<id>/`, portable `tools/deploy.mjs`/`tools/lib.mjs`, and a separate `.tar.gz.sha256`. macOS AppleDouble metadata is excluded. These tools use only Node's standard library and run without repository dependencies; the build/test workflow requires the newer Node version described in [Setup](setup.md). Verify the archive checksum before extraction, then verify its internal manifest.

## Layout and activation

```text
/srv/kreeper-console/
  releases/<id>/
    host/
    apps/kreeproxy/microfrontend/
    apps/kreepai/microfrontend/
    apps/marketing/microfrontend/
    runtime-config.js
    version.json
    manifest.json
  current -> releases/<id>
  previous -> releases/<previous-id>
```

Example after copying the archive and its checksum to an operator-selected staging directory:

```sh
sha256sum -c console-20261018-k.tar.gz.sha256
tar -xzf console-20261018-k.tar.gz
node tools/deploy.mjs verify console-20261018-k
node tools/deploy.mjs install console-20261018-k /srv/kreeper-console
node tools/deploy.mjs status /srv/kreeper-console
# VERIFIED_CURRENT is the release ID from the verified deployment baseline.
node tools/deploy.mjs activate /srv/kreeper-console console-20261018-k --expect-current "$VERIFIED_CURRENT"
curl -f http://127.0.0.1:18086/__console__/version.json
```

`install` only imports and verifies files. `activate` verifies again, saves the current id in `previous`, then atomically renames the `current` symlink. Run one deployment command at a time. The operator needs write access to the deployment root, and the serving process needs traverse/read access; installed artifact directories/files are normalized to 755/644. Existing real `current` directories, unexpected file types, symlinks inside bundles, extra/missing files, credential/database paths and checksum mismatches are rejected. Already installed identical releases are accepted; a different bundle cannot reuse an id.

New Host builds include the Vite asset graph. Sealing and verification check the version-pinned HTML script/CSS/preload and graph entries, including lazy chunks; older releases without the graph retain HTML and literal URL checking. Install/activate also check that literal absolute prior-release dependencies are present under the installed store and match the provider manifest. Offline verify without the store does not confirm those prior dependencies. Install, activate and rollback hold the [deployment lock](operations-retention.md#精确清理工具); use the expected-current guard for targeted releases (`--expect-current=-` for first activation). Confirm actual HTTP startup on a disposable candidate before touching current.

Rollback uses the same verified activation path:

```sh
node tools/deploy.mjs rollback /srv/kreeper-console
node tools/deploy.mjs status /srv/kreeper-console
curl -f http://127.0.0.1:18086/__console__/version.json
```

The repository CLI supports the same operations via `node scripts/release.mjs`. Pointer checks are necessary alongside the HTTP endpoint; do not infer serving state from the local symlink alone.

## Old tabs, caching and retention

Host HTML synchronously loads the version-specific external runtime configuration before modules. That runtime configuration is authoritative for remote entry/CSS URLs, which must match its `/releases/<id>/...` path exactly. A derived release may retain Host JavaScript compiled under an earlier release ID; the embedded build ID is not required to equal the runtime ID. `remote-config.ts` still rejects a missing runtime configuration, missing loaded release ID, mismatched remote paths, external URLs and development fallbacks instead of silently mixing artifacts. Updating `current` affects new navigations; existing tabs keep their original release when they later load the other application.

The Nginx template serves HTML and `/__console__/version.json` with `no-store`, versioned resources with one-year `immutable`, and missing versioned files with 404 rather than SPA HTML. Keep the active release and up to three usable rollback releases under the operations-retention contract. Scan their compiled resource dependencies before exact cleanup; retained dependencies must be self-contained or preserved. Tabs older than that supported window must refresh. Do not retain unlimited full releases for abandoned tabs. Do not let an upstream cache override HTML's no-store policy.

Local acceptance uses a Linux Docker volume shared by the serving container and a Node helper. Docker Desktop's macOS bind mount failed to expose a replaced symlink even though new directories were visible; this is not accepted as a successful cutover. Linux-volume acceptance checks the actual HTTP version and existing/new browser tabs without restarting Nginx between activations. This test volume is disposable, never a business data volume.

## Disk usage and staging cleanup

A completed activation includes disk inspection and cleanup of disposable build/upload artifacts. Check `df`, `docker system df`, `docker builder du`, installed release size and staging-directory size before/after deployment. Docker image and build-cache totals can share content; use the actual `df` change for recovered space instead of adding displayed totals. Containerd stores image snapshots outside `/var/lib/docker` on this host, so that directory alone is not a complete Docker disk measurement.

Record every running container image, ID, start time, restart count and mounts before cleanup. Only unused BuildKit cache is disposable; do not prune volumes, stop services or remove rollback images on that basis. Cache eviction makes future builds regenerate/download dependencies. Persistent image growth also needs a clean runtime base: repeatedly inheriting the prior business image and copying a replacement executable/static tree adds historical layers that ordinary cache pruning cannot remove from the active image. Keep the exact executable/configuration and product version when separately correcting that build process; this disk cleanup does not flatten or redeploy images.

An extracted staging `<release-id>/` is redundant after its complete regular-file inventory, every size/SHA256 and manifest bytes match the separately installed `/srv/kreeper-console/releases/<release-id>/`, and no running mount/build references the staging copy. Remove only that checked extraction copy. Keep the installed release, current/previous pointers, old-tab assets, portable tools, upload archive, deployment receipts and configuration/database backups. Record the installed source and manifest digest beside the stage; the extraction can be recreated from the installed immutable release when needed. A mismatch stops that candidate's cleanup. This is distinct from deleting old installed releases, whose retention boundary above still applies.

## Single-domain gateway

`deploy/nginx.conf.example` is the HTTP-context gateway template. It expects `/srv/kreeper-console`, listens on `127.0.0.1:18086`, and uses QingZhou `127.0.0.1:8081` and Sub2API `127.0.0.1:18080`. Its production copy is mounted as `/etc/nginx/conf.d/default.conf` in a separately named Nginx container with Linux host networking and a read-only deployment-root mount. The entire deployment root must be mounted, so symlink changes and old releases remain available. Validate with `nginx -t` before starting the origin; do not overwrite an unrelated Nginx configuration or existing backend containers. Runtime identities, image digests and installed paths belong to Project Authority.

For a server without Node, run the portable tool in a short-lived Node container, mounting only operator staging and the deployment root; it does not need database, Docker-socket or backend mounts. Keep deployment commands serialized and retain the exact runtime/image selection in the deployment record.

TLS terminates at a trusted ingress/Tunnel. Only that ingress may reach the loopback origin and supply `X-Forwarded-Proto`; the template forwards the actual external scheme so the backend can issue Secure cookies. Do not publish this origin on all interfaces or trust arbitrary public forwarding headers. QingZhou cookie paths and original callback redirects follow the [route contract](../architecture/route-and-shell-contract.md). Local forwarded-header tests do not prove real public TLS, external IdP registration or production login.

The template uses a query-/Referer-free access log, classifies callback paths from the original request before SPA fallback and sends `Referrer-Policy: no-referrer` for sensitive pages. The checked-in template is not the live origin or the edge logging configuration. Separately authorize and verify any actual reload, edge/error-log settings and handling of historical logs; never include OAuth material in an acceptance request or receipt.

`console.kreeper.cc` needs its own hostname/DNS/Tunnel route to this origin. The existing `proxy.kreeper.cc` and `ai.kreeper.cc` services can keep their original endpoints and backend processes; no new backend domain or data migration is required. The actual production target, DNS state, release acceptance and authorization belong to [Project Authority](../../agent.md).

## Cloudflare configuration ownership

The OCI Tunnel receives its authoritative ingress configuration from Cloudflare. Its remote configuration can replace the local YAML immediately after a connector starts, even when systemd explicitly uses that file. A successful local `ingress validate` or restart does not prove the effective public route.

Read and save the remote `accounts/<account>/cfd_tunnel/<tunnel>/configurations` response before changing it. Re-read its version/config immediately before writing, preserve all existing ingress and global options, and insert only the new hostname before the catch-all. Send the complete updated `config` with PUT, then verify the returned version, connector delivery, public HTTP version endpoint and original sites. Remote changes can be delivered without restarting the connector. Keep API credentials out of scripts, documents and logs; use the operator's existing authenticated credential store.

For rollback, restore an application pointer first when only browser artifacts are affected. Reverting the initial hostname rollout requires separately removing its DNS record and restoring the saved remote/local Tunnel configurations after checking for concurrent operator changes; do not blindly overwrite a newer remote configuration. The private backup and deployment receipt paths are maintained in Project Authority. The initial hostname rollout used a standard proxied Tunnel CNAME. Console now uses the [SaaS optimized route](cloudflare-optimized-routing.md), with the original Tunnel target saved for DNS rollback.

## See Also

- [Wiki Index](../_index.md)
- [Setup](setup.md)
- [Route and Shell Contract](../architecture/route-and-shell-contract.md)

## Declared branding assets

`verifyRelease` validates each HTML-declared favicon, Apple Touch Icon and web manifest against the same immutable Host directory and manifest inventory. It no longer requires a specific retired placeholder filename. Legacy releases declaring their original SVG still verify and remain valid rollback targets. Cross-release or missing declared branding assets reject sealing/installation. Web manifest's relative PNG references and root app identity are additionally checked against the compiled artifact during branding acceptance; static files and HTTP MIME/cache headers must be verified independently from OS installation behavior.


## Marketing build compatibility

Marketing receives the same immutable asset-base/output contract as the other children, but its frontend/package root is the repository root rather than `frontend/`. The release fingerprint includes its root `src/public/scripts/deploy` and build/lock configuration. `sources.marketing` makes the marketing entry/CSS required in a new manifest; older two-child manifests retain their original verification contract and remain valid rollback packages. Host runtime config exposes only static entry/CSS URLs, never marketing API credentials or data.

The gateway additionally routes `/api/marketing/` to loopback18087 with prefix stripping and actual Host preservation. Its configuration change must be installed/validated/reloaded separately from static activation. This does not restart QingZhou, AI or their databases. See the [marketing operational tutorial](/Users/hinaw/marketing-dashboard/.llm-wiki/guides/production-setup.md).

## Feedback release 2026-10-20

当前Console `console-20261020-feedback-a`，previous/回滚 `console-20261020-z`；341文件（340个manifest条目），完整归档SHA256 `88831f21b35dcb7406617f46a33815c878fcc62af26460a9cef0ddbdbf88649d`，增量 `cfeb57300bb5e00aa757958e86e12db62d6bfac143e152b0385789062c6660fa`，stage `/home/ubuntu/kreeper-console-feedback-refresh-delta-20261020T115335Z`。当前基线在本轮期间由其他流程推进到Z，因此基于实际Z重新计算增量；复用107文件、覆盖234路径，完整manifest验证后原子激活，不重启Console。营销20文件仅归一发布ID/内容hash文件名引用后内容一致；营销后端、Provider和数据不由本次发布变更。Host阶段五容器及青舟/节点/Tunnel三服务不变量、健康通过。随后原生AI/青舟分别发布，不把两者的必要应用重启误报为全程不变。

Native deployments and rollback belong to [AI authority](/Users/hinaw/sub2api-src/agent.md#反馈源码统一与永久关闭引导2026-10-20当前已部署) and [QingZhou authority](/Users/hinaw/qing-zhou-fork/agent.md#共享反馈表面与设置即时切换2026-10-20当前已部署). Public route/asset and protected-service evidence are separate from synthetic UI fixtures. No backend, product-version rewrite, config, auth or business-data migration.

## Design-system feedback release 2026-10-22

Current Console release is `console-20261022-design-sync-b`; previous/rollback is `console-20261022-openstock-a`. The release was derived from the live OpenStock release after checking the active pointer, preserving OpenStock, Authentik, marketing and Host JavaScript. It contains 1,194 files: 967 reused, 227 replaced and 217 obsolete files removed. Full archive SHA-256 is `6c7301bd704b57d4649ae1488e8e4f675fa9b084295c5d4b99d9f38fdc5e9bf1`; delta SHA-256 is `2538a0fd4aa5a46643ab860413beb2b18862c61a6b357713c50b9f3088e3e5ab`. The Host adds only the reviewed `topbar-hover.css` rules after the active Host stylesheet; Kreeproxy and Kreepai MFE artifacts were rebuilt against this release's immutable asset base. Console activation did not restart containers or systemd services; the 12-container identity/image/start/restart/mount inventory remained unchanged.

Kreeproxy source is `8e57178f58ca79756e5df22ff4e47106117d1e96`; Kreepai source is `2091a0f0eb6ae8ff0d87b5c0c5125de4fa70c42a`. Console source follow-up `8b5e6c2` makes the same CSS load order explicit for future builds and is pushed; unrelated dirty Host business changes were excluded. Public version and both MFE entry/CSS pairs returned HTTP 200. This is HTTP/resource evidence, not a claim of public authenticated visual acceptance. QingZhou and standalone Sub2API runtime receipts and native rollback boundaries remain in their project authorities.


## Host/runtime release mismatch fix 2026-10-22

The current Console release is `console-20261022-runtime-config-fix-a`; `console-20261022-design-sync-b` is the immediate rollback target. The previous release's compiled Host chunk had an embedded build ID from an older release, while its synchronously loaded runtime config correctly pointed remote applications at B. Treating those IDs as equal incorrectly blocked every remote mount. Runtime config now owns the selected remote release; Host JavaScript can be reused, while every remote entry and stylesheet must still match the loaded runtime release.

Derived from B after verifying its active pointer and manifest. All five remote applications are byte-identical to B; 1,189 of 1,193 manifest artifacts are reused and four Host/runtime metadata artifacts are changed. Manifest SHA-256 is `e3dc29c3377d2a42888e17211e85f9163df1d6855e6ba556387898f83772f3c7`, full archive SHA-256 is `c2df1ffabf6ab97446f30eaa4f82aa5950506467f895c2c63c3f6fe405647191`, and delta SHA-256 is `d29b25c9ee2cae3410ccf5995b8a04f56752bbce025c84856cbff0890aa95e4b`. OCI stage and activation receipt are under `/home/ubuntu/kreeper-console-runtime-fix-20261022T052937Z/`.

The immutable release was fully verified and atomically activated. Public version and ten remote entry/CSS resources returned HTTP 200; a fresh authenticated Chrome tab loaded the Kreepai home and navigation with no version-readiness error. All 12 containers and the QingZhou, sing-box and Cloudflare Tunnel service state remained unchanged; no production login, business write, application restart or database change was performed. Detailed deployment evidence is `output/design-sync-20261022/runtime-config-fix-activation.json`.

## authentik browser application

The release includes a fourth optional remote when `sources.authentik` is declared: `authentik-microfrontend.js` and `authentik.css`. Older manifests remain valid. The repository root is selected by `--authentik`; its build runs in `web/` and fingerprints the web/workspace sources, including symlink targets as link metadata. No authentik server image or database is packaged.

`--reuse-from VERIFIED_RELEASE_DIRECTORY` retains declared Kreeproxy, Kreepai, marketing and authentik artifacts byte for byte, with `retainedFromRelease` provenance. Their existing compiled immutable URLs continue to reference the retained original release; both original assets and the previous release must remain available. Host and OpenStock are compiled with the new release ID; a full build without `--reuse-from` rebuilds every application. The retained directory is fully verified before copying.

The gateway's `/api/authentik/` proxy strips that prefix, forwards Bearer authorization to loopback19000 and removes Cookie, with Host `oidc.kreeper.cc` and no-store. OAuth discovery/token/logout continue directly against the canonical IdP, using the dedicated public PKCE client. Provider configuration and bootstrap commands belong to [authentik integration](/Users/hinaw/authentik/.llm-wiki/modules/console-microfrontend.md). Do not repoint the original applications' issuers or callbacks.


## Authentik interface/design release 2026-10-23

The current release is `console-20261023-authentik-design-c`, derived from the verified live `console-20261023-sidebar-motion-c`. Host JavaScript/CSS and the four other child artifact trees are byte-identical. Authentik was rebuilt from `eded90063`; 1,193 manifest entries passed validation before atomic activation. The child publishes only the selected Admin/User navigation tree, retaining real permission and feature checks. SVG placeholders resolve relative to their module URL for standalone and immutable MFE asset bases.

The first candidate was refused when the live pointer changed; the final candidate preserves the intervening sidebar motion release. Transport metadata and superseded chunks were removed from the staged tree before manifest verification. Deployment checks cover static resources, original service health and container/mount identity; authenticated production switching remains a separate acceptance boundary. Current runtime/retention and recovery receipts belong to [Project Authority](../../agent.md).

Sanitized native/Console acceptance values: [release receipt](/Users/hinaw/authentik/.llm-wiki/guides/design-release-20261023.json).

## Targeted marketing derivative

For the marketing design release, start from the verified live current pointer and replace only `apps/marketing/microfrontend/` built from its committed Git archive. Keep Host scripts and the other four children byte-for-byte, update the Host HTML release prefixes, then seal runtime/version/manifest with preserved source provenance. Recheck the live pointer before install/activation. This avoids absorbing unrelated dirty repositories into a full build.

Current evidence and recovery boundaries are in the [marketing design receipt](marketing-design-release-20261023.json) and [project authority](../../agent.md). Origin health/integrity, public HTTP/digests and real authenticated browser checks are separate gates. The marketing container replacement expires its in-memory sessions; existing IdP sessions can log in again. Code rollback preserves current production data/state and does not restore an older snapshot implicitly.

The [marketing menu corner release](marketing-menu-release-20261023.json) protects the embedded menu's 8px option radius from the Host's generic important item fallback. Verify final computed styles with Host CSS loaded, including the annotated viewport. The superseded Authentik full tree becomes an atomic compatibility alias only after all referenced files match a retained tree; the current and previous pointers remain separate protected releases.


## Marketing detail modal scroll shell

The [marketing detail modal release](marketing-modal-release-20261023.json) keeps the native 18px dialog as a clipped shell, fixes its heading outside the scroll body, and dismisses only when both pointer-down and click are outside. Verify the last field and fixed close row in the real Host at desktop and mobile widths, plus backdrop/Escape focus restoration and cross-boundary drag selection. The subsequent font/cards Host release retained this marketing commit and immutable assets; version validation checks the active marketing source instead of requiring the intermediate Console release to remain current.
