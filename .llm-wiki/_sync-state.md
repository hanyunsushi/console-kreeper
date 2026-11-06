---
title: Current Documentation Sync State
updated: 2026-11-06
baseline_commit: 9fe40089dcd23e6990a84e3e294b59383c89bdda
---

# 首页与顶栏性能发布同步

Doc Impact Map：首页节点复用、固定几何缓存与测量限制归[首页指南](guides/architecture-anatomy.md)，顶栏采样/纹理/外阴影归[顶栏模块](modules/topbar-hover.md)与光学PROVENANCE。实际提交、部署、恢复、保留与未验范围归[项目权威](../agent.md)，[脱敏回执](guides/home-topbar-performance-release-20261106.json)提供机器可读证据。已核对last_synced至HEAD、暂存及dirty边界；其他审计/示范、OCI指南和索引并行修改保留。文档收尾不重建产品。

57项干净提交测试、类型/构建通过；生产源站9路由/24资源、公网35检查/24资源、桌面/手机首页与顶栏无外阴影通过。性能收益仅来自本地受控采样，不声称生产FPS或总CPU下降。CodeGraph通过Node22 CLI同步，MCP工具未暴露。文档链接/索引/JSON/authority软链/diff验收结果在发布证据目录。

文档lint：24份Markdown、407处本地引用，0断链、0超出两次点击页面；JSON、authority软链和diff格式通过。
