---
title: Immutable Console Releases
updated: 2026-10-21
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

One Console release contains independently compiled Host, Kreeproxy, Kreepai and marketing browser artifacts. It does not contain business backend source, databases, credentials or migrations. Each repository retains its own standalone build, route implementation and upstream update process. An embedded frontend must remain compatible with the selected backend API; packaging does not establish that compatibility with production.

The Host owns root Web History (`/kreeproxy/...`, `/kreepai/...`, `/marketing/...`). Vite's asset base only pins static files; it must never become the Host router base. Child embedded histories keep their product href bases.

## Build and provenance

From the Host repository, with dependencies installed in all four repositories:

```sh
pnpm run release:build --id console-20261018-k
pnpm run release:verify output/releases/console-20261018-k
```

Use a new id for each attempt; existing ids, artifacts and logs are not overwritten. Optional `--kreeproxy`, `--kreepai`, `--marketing` and `--output` select repository/output directories. Each child receives `CONSOLE_MFE_ASSET_BASE` and `CONSOLE_MFE_OUT_DIR`; normal standalone/default MFE outputs are not replaced by release builds. Host equivalents are `CONSOLE_HOST_ASSET_BASE` and `CONSOLE_HOST_OUT_DIR`.

`manifest.json` records each repository HEAD, whole-repository dirty state and a SHA-256 fingerprint of relevant frontend/build sources, plus size and SHA-256 for every artifact. Source fingerprints are checked before/after compilation. A dirty build is identified as dirty; its Git HEAD alone cannot reproduce the uncommitted source. The fingerprint identifies the working source snapshot but does not archive that source or replace dependency/toolchain retention.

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
node tools/deploy.mjs activate /srv/kreeper-console console-20261018-k
curl -f http://127.0.0.1:18086/__console__/version.json
```

`install` only imports and verifies files. `activate` verifies again, saves the current id in `previous`, then atomically renames the `current` symlink. Run one deployment command at a time. The operator needs write access to the deployment root, and the serving process needs traverse/read access; installed artifact directories/files are normalized to 755/644. Existing real `current` directories, unexpected file types, symlinks inside bundles, extra/missing files, credential/database paths and checksum mismatches are rejected. Already installed identical releases are accepted; a different bundle cannot reuse an id.

Rollback uses the same verified activation path:

```sh
node tools/deploy.mjs rollback /srv/kreeper-console
node tools/deploy.mjs status /srv/kreeper-console
curl -f http://127.0.0.1:18086/__console__/version.json
```

The repository CLI supports the same operations via `node scripts/release.mjs`. Pointer checks are necessary alongside the HTTP endpoint; do not infer serving state from the local symlink alone.

## Old tabs, caching and retention

Host HTML synchronously loads the version-specific external runtime configuration before modules. Both remote entry/CSS URLs and all compiled assets point to `/releases/<id>/...`; `remote-config.ts` rejects mismatched/missing release configuration instead of falling back to an unrelated version. Updating `current` affects new navigations; existing tabs keep their original release when they later load the other application.

The Nginx template serves HTML and `/__console__/version.json` with `no-store`, versioned resources with one-year `immutable`, and missing versioned files with 404 rather than SPA HTML. Preserve old release directories for active tabs and rollback. There is no automatic deletion/pruning policy; deleting a directory can break a still-open tab even if `current` points elsewhere. Keep the previous version and agree on tab lifetime before future retention automation. Do not let an upstream cache override HTML's no-store policy.

Local acceptance uses a Linux Docker volume shared by the serving container and a Node helper. Docker Desktop's macOS bind mount failed to expose a replaced symlink even though new directories were visible; this is not accepted as a successful cutover. Linux-volume acceptance checks the actual HTTP version and existing/new browser tabs without restarting Nginx between activations. This test volume is disposable, never a business data volume.

## Disk usage and staging cleanup

A completed activation includes disk inspection and cleanup of disposable build/upload artifacts. Check `df`, `docker system df`, `docker builder du`, installed release size and staging-directory size before/after deployment. Docker image and build-cache totals can share content; use the actual `df` change for recovered space instead of adding displayed totals. Containerd stores image snapshots outside `/var/lib/docker` on this host, so that directory alone is not a complete Docker disk measurement.

Record every running container image, ID, start time, restart count and mounts before cleanup. Only unused BuildKit cache is disposable; do not prune volumes, stop services or remove rollback images on that basis. Cache eviction makes future builds regenerate/download dependencies. Persistent image growth also needs a clean runtime base: repeatedly inheriting the prior business image and copying a replacement executable/static tree adds historical layers that ordinary cache pruning cannot remove from the active image. Keep the exact executable/configuration and product version when separately correcting that build process; this disk cleanup does not flatten or redeploy images.

An extracted staging `<release-id>/` is redundant after its complete regular-file inventory, every size/SHA256 and manifest bytes match the separately installed `/srv/kreeper-console/releases/<release-id>/`, and no running mount/build references the staging copy. Remove only that checked extraction copy. Keep the installed release, current/previous pointers, old-tab assets, portable tools, upload archive, deployment receipts and configuration/database backups. Record the installed source and manifest digest beside the stage; the extraction can be recreated from the installed immutable release when needed. A mismatch stops that candidate's cleanup. This is distinct from deleting old installed releases, whose retention boundary above still applies.

## Single-domain gateway

`deploy/nginx.conf.example` is the HTTP-context gateway template. It expects `/srv/kreeper-console`, listens on `127.0.0.1:18086`, and uses QingZhou `127.0.0.1:8081` and Sub2API `127.0.0.1:18080`. Its production copy is mounted as `/etc/nginx/conf.d/default.conf` in a separately named Nginx container with Linux host networking and a read-only deployment-root mount. The entire deployment root must be mounted, so symlink changes and old releases remain available. Validate with `nginx -t` before starting the origin; do not overwrite an unrelated Nginx configuration or existing backend containers. Runtime identities, image digests and installed paths belong to Project Authority.

For a server without Node, run the portable tool in a short-lived Node container, mounting only operator staging and the deployment root; it does not need database, Docker-socket or backend mounts. Keep deployment commands serialized and retain the exact runtime/image selection in the deployment record.

TLS terminates at a trusted ingress/Tunnel. Only that ingress may reach the loopback origin and supply `X-Forwarded-Proto`; the template forwards the actual external scheme so the backend can issue Secure cookies. Do not publish this origin on all interfaces or trust arbitrary public forwarding headers. QingZhou cookie paths and original callback redirects follow the [route contract](../architecture/route-and-shell-contract.md). Local forwarded-header tests do not prove real public TLS, external IdP registration or production login.

`console.kreeper.cc` needs its own hostname/DNS/Tunnel route to this origin. The existing `proxy.kreeper.cc` and `ai.kreeper.cc` services can keep their original endpoints and backend processes; no new backend domain or data migration is required. The actual production target, DNS state, release acceptance and authorization belong to [Project Authority](../../agent.md).

## Cloudflare configuration ownership

The OCI Tunnel receives its authoritative ingress configuration from Cloudflare. Its remote configuration can replace the local YAML immediately after a connector starts, even when systemd explicitly uses that file. A successful local `ingress validate` or restart does not prove the effective public route.

Read and save the remote `accounts/<account>/cfd_tunnel/<tunnel>/configurations` response before changing it. Re-read its version/config immediately before writing, preserve all existing ingress and global options, and insert only the new hostname before the catch-all. Send the complete updated `config` with PUT, then verify the returned version, connector delivery, public HTTP version endpoint and original sites. Remote changes can be delivered without restarting the connector. Keep API credentials out of scripts, documents and logs; use the operator's existing authenticated credential store.

For rollback, restore an application pointer first when only browser artifacts are affected. Reverting the initial hostname rollout requires separately removing its DNS record and restoring the saved remote/local Tunnel configurations after checking for concurrent operator changes; do not blindly overwrite a newer remote configuration. The private backup and deployment receipt paths are maintained in Project Authority. This publication adds a standard proxied Tunnel CNAME for Console; existing SaaS/optimized DNS routes are retained.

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


## authentik browser application

The release includes a fourth optional remote when `sources.authentik` is declared: `authentik-microfrontend.js` and `authentik.css`. Older manifests remain valid. The repository root is selected by `--authentik`; its build runs in `web/` and fingerprints the web/workspace sources, including symlink targets as link metadata. No authentik server image or database is packaged.

`--reuse-from VERIFIED_RELEASE_DIRECTORY` retains Kreeproxy, Kreepai and marketing artifacts byte for byte, with `retainedFromRelease` provenance. Their existing compiled immutable URLs continue to reference the retained original release; both original assets and the previous release must remain available. Host and authentik are compiled together with the new release ID. The retained directory is fully verified before copying.

The gateway's `/api/authentik/` proxy strips that prefix, forwards Bearer authorization to loopback19000 and removes Cookie, with Host `oidc.kreeper.cc` and no-store. OAuth discovery/token/logout continue directly against the canonical IdP, using the dedicated public PKCE client. Provider configuration and bootstrap commands belong to [authentik integration](/Users/hinaw/authentik/.llm-wiki/modules/console-microfrontend.md). Do not repoint the original applications' issuers or callbacks.
