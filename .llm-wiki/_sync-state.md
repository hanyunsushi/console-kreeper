---
title: Current Documentation Sync State
updated: 2026-12-19
baseline_commit: b61502a187d27afa8921ed28eafe95a35ecd6ade
---

## 2026-12-19 优化与生产核验

重建宿主和五个子应用。1,246 个清单文件、1,207 个源站资源和 19 个公网资源核验通过，两端各 8 条路由正常。保留文件 4,159 个，跨版本引用 484 条。上一版为 console-20261217-loading-a。 源码 `b61502a187`。 Console 版本 `console-20261219-optimize-a`。 [实现说明](architecture/route-and-shell-contract.md) [发布回执](guides/console-20261219-optimize-a-release.json)

## 页面加载、占位图与菜单文字

[设计系统接入](guides/host-design-system.md)记录加载、空状态和下拉菜单实现。发布源码 `d124cd5971134d1fc7273af841bd41f3de67ea24`，Console 版本 `console-20261217-loading-a`。见[完整发布回执](guides/console-20261217-loading-release.json)。

五个嵌入项目在公网 Chromium 390px 和 1280px 共 10 组首屏采样中各出现一次黑色点阵，中心偏移最大为 0px。AI 首页首次并行采样超时，等到正文就绪后复测通过。源站 801 个资源、公网 19 个入口资源及各 8 条路由通过。独立站及字体等另核对 51 个响应。清理后复验 4,148 个保留文件和 484 条跨版本引用，其中 470 条使用兼容地址。设计系统已合入 agent-skills 主分支 `c34cae453`。

# 侧栏切页与 OpenStock 入场发布

Console `console-20261123-route-a` 已完成。只更换 Host 与 OpenStock MFE，独立站未发布。构建、浏览器/HTTP、旧 URL 兼容和精确收尾归[回执](guides/console-20261123-route-release.json)与[权威](../agent.md)。保留并行 Wiki、演示与未提交改动。

# Console Shell 审计与兼容资源发布

本批从干净 Host 提交构建并发布 `console-20261122-shell-a`，保留五个子应用产物和来源。源站、公网、无登录 Chrome Shell、当前加三个回滚、备份及兼容别名核对见[发布回执](guides/console-20261122-shell-release.json)。真实运行边界归[项目权威](../agent.md)，开发、路由、发布和保留合同继续由下方对应文档维护。并行的 OCI 历史记录、示范及索引变更保持未提交。

# Console 审计修复（仅本地）

Doc Impact Map：运行时挂载、首页及菜单归[Shell 合同](architecture/route-and-shell-contract.md)，只读预览归[开发验证](guides/setup.md)，网关、产物来源和切换验证归[发布指南](guides/releases.md)，删除保护和共享锁归[保留合同](guides/operations-retention.md)。本地浏览器、合成包和网关验收、未发布与未验范围归[项目权威](../agent.md)。

比对旧 `last_synced_commit`、HEAD、暂存和当前变更。旋转版的已发布事实仍使用原权威文档和回执；本轮未改其他独立项目、未覆盖已有 Wiki 索引或 OCI 指南改动。

## OpenStock 顶栏与 Web App 侧栏

本地后续只改 Host 插槽根背景、按原生滚动槽统一侧栏净距和底部安全区去重；独立 OpenStock 只读核对公开站点加载样式和本地源码；实现归[Host设计指南](guides/host-design-system.md)，浏览器比较和未发布状态归[项目权威](../agent.md)。保留同一工作区已存在的审计修复和其他未提交文件。

## Astra 6.2 复审修复

继续限定 Console：发布/回滚目标摘要、完整清理封存、可校验的 Console 恢复归档分别归[发布](guides/releases.md)与[保留](guides/operations-retention.md)；独立的本地双后端白名单归[开发验证](guides/setup.md)；菜单/会话、导航、字体、首页与监测减负归[Shell 合同](architecture/route-and-shell-contract.md)。本轮只更新本地源码和文档，未更新线上运行/备份/保留状态。
