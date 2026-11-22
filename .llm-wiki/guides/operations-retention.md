---
title: Console发布、备份与保留合同
updated: 2026-11-22
---

# 入口与优先级

按用户2026-10-22统一决定落地project-development-workflow。当前运行版另计，最多保留三个真实可用回滚版本；历史误删不追补，之后随实际发布自然积累。本文替代历史段落中无上限保留/只保留tag的清理描述；实时版本、恢复点数量及验收归[项目权威](../../agent.md)，不能从目录数量推断恢复能力。

# 项目合同

| 项目 | 约束 |
| --- | --- |
| 运行单元 | 独立nginx应用；current/previous指针切换 |
| 服务器目录 | /srv/kreeper-console |
| 必需恢复材料 | 当前完整不可变Host/五个子应用资源、manifest/runtime-config/version；网关配置、nginx启动配置与镜像身份；本项目无业务数据库 |
| 保护边界 | /etc/kreeper-console；当前/previous和保留版本绝对依赖资源；各子应用正式数据库不归Host清理 |
| 保留集合 | 当前发布加最多三个已验证的旧发布；current/previous及被保留版本引用的资源须可访问。超出保留窗口的旧标签页刷新，不无限保存整套旧版 |
| 发布方法 | 完整发布独立重建五个MFE；定向发布从已验证current派生并逐字节保留未改子应用；verify/install/activate串行执行；不以静态发布替代业务后端更新。 |

# 备份与恢复

共享工具源码由[Console OCI恢复工具](/Users/hinaw/console-kreeper/scripts/oci-recovery.py)维护，服务器安装入口为`/usr/local/lib/kreeper-oci-operations/recovery.py`。默认只读计划，apply显式短暂停应用写入，数据库服务及正式卷不停止、不替换。

```sh
sudo python3 /usr/local/lib/kreeper-oci-operations/recovery.py console
sudo python3 /usr/local/lib/kreeper-oci-operations/recovery.py console --apply
```

恢复点位于`/home/ubuntu/oci-recovery/console/<UTC时间>/`，包含manifest、数据导出（适用时）、文件归档、原路径/权限/大小/SHA-256、镜像身份、私有容器清单与恢复说明。PostgreSQL用pg_restore目录验证，Mongo用mongorestore --dryRun，SQLite用integrity_check；这些检查不等同于完整启动恢复演练。当前基线在下次切换后才成为历史回滚点，不重复生成三份假历史。

备份包含秘密，只允许0700目录/0600文件，不入Git；私有异机副本另存于运维机`~/.local/share/oci-recovery/`并校验SHA-256，访问依赖该运维机，不能宣称已配置云端定时灾备。镜像还由Docker保留，异机镜像导出需按实际摘要核对，不把清单当镜像内容。

恢复前验证manifest和artifact可用性、保护当前状态、在隔离环境演练。恢复数据库/内容是独立数据回退，普通代码回滚不隐式执行全库覆盖。配置/密钥与外部依赖按项目表同步恢复；同机材料不等于异地灾备。

# 精确清理工具

共享执行器为[OCI保留校验工具](/Users/hinaw/console-kreeper/scripts/oci-retention.py)，服务器入口`/usr/local/lib/kreeper-oci-operations/retention.py`。清单必须显式列出删除路径/镜像、保留版本、有效恢复点和健康路由。先运行`sudo python3 /usr/local/lib/kreeper-oci-operations/retention.py /绝对路径/plan.json --seal`生成只读回执，复核后以同一清单加`--apply`；任何容器身份、挂载、服务PID或候选元数据漂移均拒绝。工具不扫描项目根决定删除对象，不删卷，不重启服务。历史材料不足时允许少于三个回滚。

Console 新版执行器与 install/activate/rollback/Console 备份使用同一部署根的 `.console-deploy.lock` 原子目录锁。加锁后才读取计划并重查运行态、current/previous、候选和保留版资源；删除目标只能是显式列出的完整旧发布或兼容别名，不允许摘除发布内部文件。保留版中的静态引用使用清单文件哈希验证并保护所指别名及真实发布。旧 sealed 计划要重新审查和 seal；锁已存在时应停止，只有核实没有持有者且已核对指针/未完成操作，才人工处置异常遗留锁。仅靠新版单侧脚本不能约束旧执行器，更新时须统一工具链。

新版清理封存同时记录整个计划（不含封印自身）的规范化 SHA-256，包含保护集、恢复点和明确的构建缓存动作。计划变更或旧版封印必须重新人工确认并封存，不能沿用旧批准；执行前仍重读运行态及候选签名，回执单独标记是否清理构建缓存。此门禁不代替人工审批。

新版 Console 一致性备份必须包含运行 Nginx 实际挂载的配置、当前完整发布树，以及按版本化资源引用递归核验的依赖提供树。相对 `current` 和必要的兼容别名记录在 `console-layout.json`，不把符号链接直接打进 tar，也不额外保存未被引用的历史回滚版。文件清单及 tar 内容摘要通过后才产生完整 manifest；旧恢复点不自动补齐。完整归档核对不是启动恢复演练。

# 发布和清理

读取agent.md和Git状态→审核所有待发布源码/生成物→必要测试/类型/构建→提交推送到项目现有发布分支（无远端不擅自公开私有数据项目）→版本/数据恢复点→限定项目切换→健康、路由、digest/版本、挂载和数据哈希验证→精确清理→权威/Wiki同步及Git收尾。文档-only提交不触发无意义应用重建。

清理默认dry-run，保存明确候选路径/ID、保护集和引用检查。只删除已验证无引用的过期版本、重复传输/解包包、失败空归档、构建缓存和无用测试输出。不可遍历项目根按目录名保留删除，不因Docker显示reclaimable就删回滚；不得down -v、volume prune、删正式数据或重建状态服务。清理后核对active artifact、全部正式挂载、数据库可连接、关键路由与df。

# See Also

- [项目权威](../../agent.md)
- [Wiki索引](../_index.md)

# 2026-10-22基线验收

本轮源码检查点`56d1b81`；1192条产物清单验证通过，六个来源均为clean提交；所有应用独立构建，Host及五个MFE完整发布。静态激活不重启Nginx或业务后端。 当前完整发布加`runtime-config-fix-a`、`design-sync-b`、`openstock-a`三个完整回滚；两个旧资源ID只保留指向OpenStock回滚树的兼容软链，引用的旧应用资源逐字节一致，不再保存第四份完整旧发布。旧临时工作区以`6bfde44`归档推送后移除。 具体活动digest、恢复清单、私有副本及未验范围归[项目权威](../../agent.md)。共享OCI结果见[发布与恢复验收](/Users/hinaw/console-kreeper/.llm-wiki/guides/oci-runtime-and-recovery.md)。

2026-10-23侧栏修复发布的保留集合为当前版加三个已验证回滚。旧OpenStock完整树由兼容别名替代，857个被引用文件与保留树逐字节一致；只读seal与apply精确清理了该旧树和本次暂存包，正式数据和镜像未清理。具体活动版本及回执见[发布摘要](sidebar-motion-release-20261023.json)，实时库存以[权威](../../agent.md)和线上指针为准。

当前营销定向发布的保留集合与精确清理证据见[发布回执](marketing-design-release-20261023.json)，活动指针由[权威](../../agent.md)维护。保留manifest4773项逐文件检查，删除旧closeout-a前确认保留资源无其静态引用；兼容资源别名和runtime-config-fix-a树继续保留。

项目菜单圆角补丁后的当前/三个回滚与837资源兼容别名核对见[菜单发布回执](marketing-menu-release-20261023.json)，当前运行与恢复点以[项目权威](../../agent.md)为准。

详情弹窗补丁的镜像保留、配置快照的候选限制、异机摘要和生产验收见[弹窗发布回执](marketing-modal-release-20261023.json)；实际活动Console可能由后续Host发布推进，以[项目权威](../../agent.md)和线上指针为准。

Host首页/字体发布后的四个完整版本和1070项兼容资源核对见[字体发布回执](font-cards-release-20261023.json)。精确seal/apply移除退役完整树和失败候选，保留别名依赖及并行营销弹窗版；活动状态由[权威](../../agent.md)维护。
