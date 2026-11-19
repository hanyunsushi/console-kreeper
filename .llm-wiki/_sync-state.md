---
title: Current Documentation Sync State
updated: 2026-11-19
baseline_commit: 53fb7a8cc917220029bdccba688c0c2b69c6eecc
---

# 首页与顶栏性能发布同步

Doc Impact Map：首页节点复用、固定几何缓存与测量限制归[首页指南](guides/architecture-anatomy.md)，顶栏采样/纹理/外阴影归[顶栏模块](modules/topbar-hover.md)与光学PROVENANCE。实际提交、部署、恢复、保留与未验范围归[项目权威](../agent.md)，[脱敏回执](guides/home-topbar-performance-release-20261106.json)提供机器可读证据。已核对last_synced至HEAD、暂存及dirty边界；其他审计/示范、OCI指南和索引并行修改保留。文档收尾不重建产品。

57项干净提交测试、类型/构建通过；生产源站9路由/24资源、公网35检查/24资源、桌面/手机首页与顶栏无外阴影通过。性能收益仅来自本地受控采样，不声称生产FPS或总CPU下降。CodeGraph通过Node22 CLI同步，MCP工具未暴露。文档链接/索引/JSON/authority软链/diff验收结果在发布证据目录。

文档lint：24份Markdown、407处本地引用，0断链、0超出两次点击页面；JSON、authority软链和diff格式通过。

## 透明磨砂发布同步

Doc Impact Map：磨砂材质/范围归对应设计模块；发布身份、恢复与未验范围归agent.md；六应用共享脱敏回执在Console Wiki。核对源提交、暂存和dirty边界，仅同步本批发布；无关源码/文档保持。CodeGraph MCP不可用。六仓118份Markdown/1668处本地链接、JSON、authority软链及diff检查通过；OpenStock官方docs:sync/docs:check通过（25页/173内部链接）。证据归Console `output/frosted-release-20261113/docs-lint.json`。

## 三站优选路由同步

Doc Impact Map：共享拓扑/DCV/回滚归Console路由指南，运行与私有备份归各项目authority，脱敏配置及验证归Console三站回执。四仓现有暂存/dirty范围已核对，只提交本批文档；配置-only，不触发应用重建。CodeGraph无源码结构变化；六仓118份Markdown/1685本地链接零断链，authority软链接与OpenStock官方docs检查（25页/174内部链接）通过；索引覆盖和证据归Console `output/managed-edge-20261113/`。


## Console AI 对齐 Sub2API 0.2.23

Doc Impact Map：独立 Sub2API `0.2.23` 的 Kreepai MFE 只读构建、来源和 Console 原子切换事实归项目权威与[对齐发布回执](guides/console-20261119-sub2api-v023.json)；Console 保留其他四个 MFE 与 Host 的既有字节。manifest、entry/CSS 公网 HTTP、恢复点、容器身份与保留清理已复核；未进行生产业务写入或完整恢复启动演练。
