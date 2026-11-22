---
title: OCI运行、发布与恢复验收
updated: 2026-10-22
---

# 当前发布

无秘密机器回执见[运行清单](oci-closeout-20261022.json)。

这是七项目共享主机的验收入口。各项目的权限、危险区域和恢复细节仍由各自agent.md及operations-retention维护；源码提交、部署产物、数据快照和实际恢复演练分别记录。

| 项目 | 发布源码/配置检查点 | 当前运行产物 | 本轮处理 |
| --- | --- | --- | --- |
| Authentik | f01482acb | kreeper-f01482acb；OCI manifest 5a36be53d594，config b16b0060bb7e | 本地9000/OCI同镜像；只更新server/worker |
| Console | 56d1b81；运维工具另有后续提交 | console-20261022-closeout-a | 六来源clean构建；1192条产物验证，原子激活 |
| 青舟 | 45ebf4b | v0.2.80；binary 3528dc1adb5d | 退役回国模板注入；当前前端与Go源码构建，节点/Tunnel PID保持 |
| 营销 | 2e87702 | marketing-dashboard:closeout-2e87702 / a15b9dddf88a | 独立站及Console更新；13个生产数据/配置哈希与挂载保持 |
| 网站 | 08c29c3 | kreeper-website:oci / 7a44ee064f55 | 修正生成资源一致性；独立恢复点与发布门槛纳入脚本 |
| Sub2API | 191902bca为本轮文档检查点 | sub2api-custom:codex / 9e79ef824534 | 独立服务保持；Console前端重建；清理重复构建包 |
| OpenStock | 303cf43为本轮文档检查点 | web 596b473381f0 / adapter 21bfa311ba3f | 独立服务和Mongo保持；Console前端重建 |

后续文档/运维脚本提交不改变表中已构建产物。营销没有Git远端，完整源码已提交到本地main，并以Git bundle保存在运维机和OCI私有恢复目录；没有创建公开仓库。历史AI Search草稿f3e83a911与Console临时副本6bfde44分别推送归档分支后移除工作区，不计入本轮生产功能发布。

# 恢复与保留

- 当前版另计，最多三个历史回滚；缺失历史不追补，不用同一快照复制三份。Docker状态服务镜像属于运行依赖，不计作应用回滚。
- Authentik保留当前及ff30c7cfd4d8、307b7137f9e6、1b041cc9f4fc；后端逐文件一致，当前一致性数据基线可供同版本前端代码回退。跨迁移仍须成套恢复。历史误删库不声称已补回。
- Console保留当前及runtime-config-fix-a、design-sync-b、openstock-a三个完整回滚。两个旧ID仅为静态资源兼容软链，指向保留的OpenStock发布；被引用应用资源逐字节相同，没有额外完整旧发布。保留窗口之外的标签页需要刷新。
- 青舟保留三个宿主二进制/SQLite/配置套件；Sub2API、营销、网站各保留三个历史镜像；OpenStock web/adapter各有三个历史tag，必须按成套配置核对。历史tag没有全部做完整启动恢复演练，不能用数量代替恢复验收。
- `/home/ubuntu/oci-recovery/catalog.json`关联当前artifact与数据时间点；七项目各有独立manifest、官方数据库导出或文件归档、权限/大小/SHA256及恢复说明。发布前备份与普通代码回退分开，不能自动用旧库覆盖新业务数据。
- 私有异机副本在运维机`~/.local/share/oci-recovery/20261022/`：数据/配置总包、五个当前应用镜像、Authentik完整镜像、Console完整发布、营销Git bundle及SHA256SUMS。内容含秘密，0700/0600，未另加密，禁止公开。尚无云端定时备份；完整服务启动恢复演练未执行。

# 清理验收

共享工具：[一致性恢复点](../../scripts/oci-recovery.py)与[精确保留校验器](../../scripts/oci-retention.py)。服务器在`/usr/local/lib/kreeper-oci-operations/`安装同一源码。恢复工具默认只读；清理工具先seal显式清单，再apply，校验运行身份、排序后的正式挂载、服务PID、有效恢复点、候选元数据、数据库连通和健康路由。项目根删除的拒绝分支已验证。

2026-11-22 仅本地的工具修订见[保留合同](operations-retention.md#精确清理工具)：Console 新归档补齐必需 Nginx 配置、依赖版本及别名，清理封印覆盖整个计划。下方仍为历史执行记录，不代表新工具已部署或既有恢复点已经过完整恢复演练。

本轮明确删除58个无用/过期路径和4个多余tag，保留清单及回执在OCI恢复目录。内容包括超额旧版本、重复镜像/源码传输包、失败的不完整备份、已归档的重复源码目录和无进程引用的旧SQLite副本。网站source-app先与保留runtime.tar.gz逐文件核对；源码需要恢复时选择解包该归档。未执行volume prune、down -v或状态服务重建。

清理前后12个运行容器身份/镜像/启动时间及正式挂载不变，数据库和七项目源站健康入口通过；OCI最终约43G/96G使用、53G可用。项目发布产生的新镜像和恢复材料另计，因此不把Docker共享层显示的大小相加当作释放量。本地移除约15.12GiB旧发布包/验证暂存，并只保留当前及三个Console回滚目录。

# 验证范围

Authentik 47文件371项、Console 43项、网站177项、营销66项回归，以及相应类型/lint/格式/构建通过；青舟Go全包测试与vet通过。Skill校验、49项表格规则测试、安装审计通过；Codex和Claude Code链接正确，Hermes宿主未安装。Desk/外部插件未在本轮重装，宿主侧功能未重新验收；保留非registry项目，未覆盖app-managed目录。

Authentik两端运行文件、790项迁移、身份数量、OIDC issuer/JWKS和匿名Flow通过；本次没有用生产用户凭据模拟业务登录。公网Console、Auth、营销、青舟、AI、OpenStock入口通过HTTP检查；网站根域301到www，www健康入口200。OpenStock使用真实`/sign-in`健康路径，`/api/health`并不存在。浏览器全登录链路、全部业务写入、物理触摸、低动态和完整灾备启动不在本次验收结论内。

# 相关入口

- [Console权威](../../agent.md)
- [发布、备份与保留合同](operations-retention.md)
- [不可变发布](releases.md)
