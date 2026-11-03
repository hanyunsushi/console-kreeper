---
title: Current Documentation Sync State
updated: 2026-11-03
baseline_commit: 985d785
---

# AI侧栏跨运行时同步

Doc Impact Map：AI图标叶子/生命周期归Sub2API共享层和MFE模块；生产身份、Console定向发布、恢复/保留及真实浏览器边界归[权威](../agent.md#ai侧栏跨运行时修复2026-11-03)，[回执](guides/ai-sidebar-runtime-fix-20261103.json)与索引提供入口。last_synced至HEAD、暂存与全部dirty边界已核对；原有本机停用、审计/示范等未提交内容保留。62868f464发布MFE，原生528cffced不重建；双Vue错误先复现后修复，406文件3218测试、类型/源lint/clean MFE通过，32公网/21摘要和用户原1167×816会话菜单/筛选/折叠/设置Fill/切走返回/刷新通过，零新应用错误。共享保留及异机恢复已核验。受影响链接/锚点、JSON、索引反链、源路径、有效权威软链接及diff格式lint通过；CodeGraph不可用不宣称同步索引。未新增手机/跨引擎或完整恢复演练。

## AI SF发布文档同步（2026-11-03）

Doc Impact Map：AI模块实现归Sub2API Wiki；原生/Console运行与恢复归各自权威，[本仓回执](guides/sub2api-design-system-release-20261103.json)与索引提供入口。last_synced至HEAD、暂存及未暂存边界已核对；本仓不改Host源码，528cffced双入口发布及并行current保留已有HTTP/摘要证据，192个AI文件相同。原生精确保留完成，Console共享保留不由本批过期清单操作。无新增认证浏览器或完整恢复演练；原有审计/示范与其他发布文档保持。受影响链接/JSON/权威软链接/源引用及diff格式lint通过，CodeGraph不可用不宣称刷新。

Local sticky MotionRail now defines layoutRoot while the existing MotionScroll targets the real navigation element. Ownership: [Shell contract](architecture/route-and-shell-contract.md); validation scope and production boundary: [authority](../agent.md). Original intermittent bounce was not consistently reproduced;277 sampled post-change frames showed zero vertical sidebar movement.49 Host tests and typecheck passed. This patch is deployed with console-20261103-openstock-admin-a; existing unrelated audits, schema/index/runtime documentation and demos remain separate.

OpenStock系统设置新增Gearshape/GearshapeFill叶子映射，复用现有静态group导航合同；页面、有效管理员声明过滤和账户按钮/标签由OpenStock负责。Host类型/测试/构建及本地编译Shell+MFE静态后台标题、路由和选中图形通过，已随console-20261103-openstock-admin-a发布。实施和合成配置验证归OpenStock权威；既有并行审计与MotionRail修改保留。


## OpenStock后台发布同步（2026-11-03）

Doc Impact Map：Host静态分组/SF叶子与投影根归Shell；OpenStock控件、有效管理员身份及业务权限归其Wiki；双入口实际运行、并行AI保留和恢复/retention归权威及[脱敏回执](guides/openstock-admin-workspace-release-20261103.json)。本批1226文件、其他应用1156文件保留，清理后4900manifest/595递归引用/466兼容资源通过。原有AI发布文档保留，不回退其192文件；本机审计/示范和runtime指南dirty内容不纳入本次。生产管理员声明过期，正向验收待重新登录；侧栏原偶发问题未稳定复现，未宣称根除。last_synced为收尾前HEAD985d785，agent.md仍有效，链接/JSON/diff lint通过（22页/351本地链接）。
