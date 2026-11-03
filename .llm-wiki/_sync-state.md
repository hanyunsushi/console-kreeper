---
title: Current Documentation Sync State
updated: 2026-11-03
baseline_commit: a82ac73
---

Local sticky MotionRail now defines layoutRoot while the existing MotionScroll targets the real navigation element. Ownership: [Shell contract](architecture/route-and-shell-contract.md); local scope and production boundary: [authority](../agent.md). Original intermittent bounce was not consistently reproduced;277 sampled post-change frames showed zero vertical sidebar movement.49 Host tests and typecheck passed. This patch is not deployed; existing unrelated audits, schema/index/runtime documentation and demos remain separate.

OpenStock系统设置新增Gearshape/GearshapeFill叶子映射，复用现有静态group导航合同；页面、有效管理员声明过滤和账户按钮/标签由OpenStock负责。Host类型/测试/构建及本地编译Shell+MFE静态后台标题、路由和选中图形通过，未部署。实施和合成配置验证归OpenStock权威；既有并行审计与MotionRail修改保留。
