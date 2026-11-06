---
title: Current Documentation Sync State
updated: 2026-11-06
baseline_commit: 985d785
---

# SF导航范围同步

Doc Impact Map：导航专用SfIcon/原业务Icon和内联SVG恢复归Sub2API共享设计模块与复盘，跨Vue叶子仍归MFE合同；双入口实际源码/image/恢复/保留与浏览器限制归[权威](../agent.md)，[脱敏回执](guides/nav-svg-scope-release-20261104.json)与索引提供入口。已核对last_synced至HEAD、暂存/dirty范围；保留并行页面与文档。3218测试、类型/lint/clean双入口构建、58公网/36摘要和源白名单核验通过；Chrome管理员桌面正文无SF、导航SF保持，9条reload请求错误与内容恢复有记录。受影响链接/JSON/源路径/权威软链接/diff lint通过；CodeGraph工具不可用，不宣称刷新。未新增原生认证逐页、手机/其他引擎/物理触摸或完整恢复验收。

## AI SF发布文档同步（2026-11-03）

Doc Impact Map：AI模块实现归Sub2API Wiki；原生/Console运行与恢复归各自权威，[本仓回执](guides/sub2api-design-system-release-20261103.json)与索引提供入口。last_synced至HEAD、暂存及未暂存边界已核对；本仓不改Host源码，528cffced双入口发布及并行current保留已有HTTP/摘要证据，192个AI文件相同。原生精确保留完成，Console共享保留不由本批过期清单操作。无新增认证浏览器或完整恢复演练；原有审计/示范与其他发布文档保持。受影响链接/JSON/权威软链接/源引用及diff格式lint通过，CodeGraph不可用不宣称刷新。

Local sticky MotionRail now defines layoutRoot while the existing MotionScroll targets the real navigation element. Ownership: [Shell contract](architecture/route-and-shell-contract.md); validation scope and production boundary: [authority](../agent.md). Original intermittent bounce was not consistently reproduced;277 sampled post-change frames showed zero vertical sidebar movement.49 Host tests and typecheck passed. This patch is deployed with console-20261103-openstock-admin-a; existing unrelated audits, schema/index/runtime documentation and demos remain separate.

OpenStock系统设置新增Gearshape/GearshapeFill叶子映射，复用现有静态group导航合同；页面、有效管理员声明过滤和账户按钮/标签由OpenStock负责。Host类型/测试/构建及本地编译Shell+MFE静态后台标题、路由和选中图形通过，已随console-20261103-openstock-admin-a发布。实施和合成配置验证归OpenStock权威；既有并行审计与MotionRail修改保留。


## OpenStock后台发布同步（2026-11-03）

Doc Impact Map：Host静态分组/SF叶子与投影根归Shell；OpenStock控件、有效管理员身份及业务权限归其Wiki；双入口实际运行、并行AI保留和恢复/retention归权威及[脱敏回执](guides/openstock-admin-workspace-release-20261103.json)。本批1226文件、其他应用1156文件保留，清理后4900manifest/595递归引用/466兼容资源通过。原有AI发布文档保留，不回退其192文件；本机审计/示范和runtime指南dirty内容不纳入本次。生产管理员声明过期，正向验收待重新登录；侧栏原偶发问题未稳定复现，未宣称根除。last_synced为收尾前HEAD985d785，agent.md仍有效，链接/JSON/diff lint通过（22页/351本地链接）。


## OpenStock来源选择器发布同步（2026-11-03）

Doc Impact Map：控件实现归OpenStock前端设计，双入口发布/恢复/Web清理归其权威；Host只登记[发布入口](guides/openstock-source-selector-release-20261103.json)。a4ecce8股票源码和30文件在并行ai-sidebar-style-a中保持，Host8c840bd未重建。管理员过期阻止正向线上菜单验收，未绕过期限。既有审计/示范、runtime指南和索引dirty内容保留，文档-only提交不重建。

## Authentik双入口发布同步

Doc Impact Map：activePath契约归Shell合同，定向双入口构建/切换归发布指南；实际产物、恢复、精确保留和边界归authority及[脱敏回执](guides/authentik-navigation-release-20261106.json)。干净Host归档52项测试及类型/构建通过，Authentik380项和同镜像本地/OCI验证通过。其他四应用347文件逐字节保持，静态激活时12容器/配置/挂载不变；独立站后续仅替换server/worker。5391manifest/38509引用/892兼容文件及封存计划核对，当前+三个完整回滚，异机恢复与产物SHA256通过。Chrome公网版本和匿名入口通过；未使用生产密码验收完整菜单/业务，实体触摸/其他引擎/完整恢复未验收。既有首页性能和审计dirty内容保留，文档/运维收尾不重建产品。

文档lint：23份Markdown、398处本地引用，0断链；JSON、authority软链和diff空白检查通过。
