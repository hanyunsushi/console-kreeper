---
title: Cloudflare SaaS 优选路由
updated: 2026-11-13
---

# Console 路由

正式访问域名保持 `console.kreeper.cc`。DNS-only CNAME 指向 `edge.kreeper.cc.cd`；2026-11-13 核对该共享入口为 DNS-only A `104.26.11.221`，不能套用旧技能示例中的 `cmcc.877774.xyz` CNAME。

```text
console.kreeper.cc
  -> edge.kreeper.cc.cd（DNS-only 优选入口）
  -> Cloudflare for SaaS 的 console.kreeper.cc 自定义主机名
  -> 专用源 console-oci.kreeper.cc.cd（Proxied OCI Tunnel）
  -> 最终 Host console.kreeper.cc 的 Tunnel 规则
  -> http://127.0.0.1:18086
```

SaaS provider zone 为 `kreeper.cc.cd`。Console 使用专用 custom origin，不修改共享 fallback origin `tunnel.kreeper.cc.cd`。Tunnel 同时保留正式 Host 和 `console-oci.kreeper.cc.cd` 两条指向 18086 的路由；远程配置是权威配置，不通过重启连接器生效。

`_acme-challenge.console.kreeper.cc` 使用 DNS-only CNAME 委派给 Cloudflare 页面提供的 hostname-specific DCV 目标，签发与续订不依赖手工维护当前两条 TXT challenge。保留主机名所有权 TXT 验证记录；其值及 API 标识只保存在私有配置备份。最低 TLS 为 1.2。

# 接入及变更顺序

先保存 DNS 与完整远程 Tunnel 配置，核对并发变更；追加专用回退 Host，建立其 Proxied Tunnel DNS，验证 HTTPS 和真实 `/__console__/version.json`。新增 SaaS hostname 与 custom origin，完成所有权和证书 DCV。

已有 Cloudflare 橙云域名可能拒绝 TXT/HTTP 主机名预验证，提示 DNS target 必须指向 SaaS zone。此时先让正式 CNAME 指向专用回退域名并保持 Proxied；等待 hostname 与 certificate 都有效后，再改为 DNS-only CNAME 指向共享 edge。不要直接把 pending 状态当作接入成功。

切换后检查公共 DNS、正式 Host/SNI、版本、静态资源摘要与公共 API，并比较保存的旧配置。仅追加本项目回退规则，不改其他应用路由、shared edge 或应用发布指针。配置是否接入与是否提速分别验收，不能从本机或单次请求推断三网收益。

# 域名覆盖快照

以下是 2026-11-13 的 DNS、SaaS 和 Tunnel 配置盘点，不能替代各应用完整业务健康验收。Console 内的同源路径随 Console 域名走优选；独立站域名分别配置。

| 项目/入口 | 正式域名 | 接入此优选入口 |
| --- | --- | --- |
| Console | console.kreeper.cc | 是 |
| 公司官网 | www.kreeper.cc | 是 |
| Kreepai / Sub2API | ai.kreeper.cc | 是 |
| Kreeproxy / 青舟 | proxy.kreeper.cc | 是 |
| OpenStock | stock.kreeper.cc | 否，普通 Proxied OCI Tunnel |
| 营销面板 | marketing.kreeper.cc | 否，普通 Proxied OCI Tunnel |
| Authentik | oidc.kreeper.cc | 否，普通 Proxied OCI Tunnel |
| ComfyUI | comfyui.kreeper.cc | 否，普通 Proxied pc4080 Tunnel |
| Strata | strata.kreeper.cc | 否，普通 Proxied pc4080 Tunnel |
| bai | bai.kreeper.cc | 否，DNS-only CNAME 直接指向 Tunnel；不是 SaaS 优选 |
| Obsidian 入口 | obsi.kreeper.cc | 否，DNS-only CNAME 直接指向 Tunnel；不是 SaaS 优选 |

根域 `kreeper.cc` 仍指向另一条普通 Tunnel，未接入此 edge；SaaS 列表中根域的旧条目已过期/删除，不能计为有效优选。`edge.kreeper.cc` 是 Pages 入口，与共享优选别名 `edge.kreeper.cc.cd` 不同。Worker/API、邮箱和专用直连节点不混作 Console 业务站点的接入完成项。

# 回滚

优先只恢复 Console 原 DNS：CNAME 指向保存的原 OCI Tunnel 目标、`proxied=true`、TTL 自动。原正式 Host 的 Tunnel 路由保留，可复用旧链路；先验证真实版本与 HTTPS，再考虑清退本项目新增的 SaaS/DCV/回退配置。不要整份覆盖共享 Tunnel 的后续并发变更，不修改 edge 或其他项目 DNS。

配置备份、激活状态、实际验证与限制由[项目权威](../../agent.md)维护；脱敏字段见[接入回执](console-edge-routing-20261113.json)。

# See Also

- [Wiki 索引](../_index.md)
- [发布与 Cloudflare 配置所有权](releases.md#cloudflare-configuration-ownership)
- [发布、备份与保留合同](operations-retention.md)
