---
title: Kreeper Console Wiki
updated: 2026-12-17
---

[Project Authority](../agent.md)

- [2026-12-17 加载、占位图与菜单双端发布](guides/console-20261217-loading-release.json)
- [2026-12-16 控件与字体双端发布](guides/console-20261216-controls-release.json)
- [周快捷跨月修复](guides/marketing-week-presets-release-20261102.json) - 上周/本周完整七天、生产验收与恢复保留。


- [股转对比双入口发布](guides/marketing-stock-transfer-release-20261102.json) - 独立条形、生产数据、恢复及保留验收。


- [营销金额与目标表发布](guides/marketing-targets-release-20261030.json) - 双入口、目标隐私及生产验证。


- [营销ECharts与全盘筛选发布](guides/marketing-echarts-release-20261030.json) - 双入口、生产验收及并行版本保留。


# Architecture

- [System Overview](architecture/overview.md) - Host and independent project boundaries.
- [Route and Shell Contract](architecture/route-and-shell-contract.md) - Project namespaces and contextual topbar actions.

# Modules

- [Project Manifests](modules/project-manifests.md) - Kreeproxy, Kreepai and marketing navigation/page descriptors.
- [Host Topbar Hover](modules/topbar-hover.md) - Liquid Glass material, component lifecycle, SVG feedback and application style boundaries.

# Guides

- [Console顶栏玻璃发布](guides/topbar-glass-release-20261106.json) - Host材质与SVG状态、五子应用保留、生产验证及恢复回滚。

- [设计系统玻璃与SVG发布](guides/design-system-liquid-glass-release-20261106.json) - 标准Shell材质、性能/像素保真与仓库发布边界。

- [Console交互首页发布](guides/home-anatomy-release-20261104.json) - 黑色动态首页、真实入口、并行AI保留及恢复验证。

- [AI仅导航保留SF发布](guides/nav-svg-scope-release-20261104.json) - 业务SVG复原、双入口源码/运行与恢复边界

- [Console 交互架构首页](guides/architecture-anatomy.md) - 五应用动态结构、真实项目入口、节点复用及固定几何缓存的性能验证与发布。

- [AI侧栏设计样式修正](guides/ai-sidebar-style-fix-20261103.json) - 16px图标、状态继承、正式桌面/手机实测与发布边界

- [AI侧栏跨Vue运行时修复](guides/ai-sidebar-runtime-fix-20261103.json) - 空白菜单根因、桌面真实交互、备份与保留

- [AI设计系统与SF双入口发布](guides/sub2api-design-system-release-20261103.json) - AI定向产物、并行current保留、恢复及验收边界

- [Sub2API 0.2.19 发布回执](guides/sub2api-upstream-v0219-release-20261102.json) - 双入口、迁移、恢复及验证边界

- [Console自选股紧凑菜单](guides/openstock-menu-release-20261030.json) - 32px菜单、16pxLogo、单行名称与静态发布验收。

- [OpenStock圆形Logo与自选折叠](guides/openstock-circle-release-20261030.json) - 资产品牌满铺、当前页重复点击折叠与双入口验收。

- [OpenStock导航与资产标识](guides/openstock-details-release-20261030.json) - 嵌套导航、品牌图像、来源修正与并行发布保留。

- [OpenStock显示货币发布](guides/openstock-currency-release-20261030.json) - 账户偏好、参考换算、双入口验收与恢复。

- [OpenStock币安多账户发布](guides/openstock-binance-release-20261029.json) - 定向资源、真实读取状态与恢复验收。

- [OpenStock前端与持仓发布](guides/openstock-design-release-20261029.json) - 定向替换、其他资源原字节和双入口验收。

- [销控百分比输入框](guides/marketing-zoom-field-release-20261029.json) - 隐藏原生箭头、完整圆角焦点及同源双入口验收。

- [营销控件与Shell反馈](guides/marketing-controls-release-20261029.json) - 手动缩放、单页分页隐藏、2px间距和SVG交互。

- [营销表格分页](guides/marketing-table-pagination-release-20261029.json) - 外置设计系统分页、同源码双入口与生产验收。

- [营销表格完整圆角与空闲滑块](guides/marketing-table-corners-release-20261029.json) - 真实绘制显隐、方向伪类隔离及双入口发布。

- [营销表内滚动条修复](guides/marketing-scrollbar-release-20261029.json) - 轨道与末列分离、双入口发布和保留验收。

- [营销图表表格修复](guides/marketing-tables-release-20261029.json) - 八张完整数据表的圆角、连续色带与双入口发布。

- [营销AntV双入口发布](guides/marketing-antv-release-20261029.json) - 同源码、生产验收与恢复保留。
- [设计系统包维护](guides/design-system-package.md) - canonical发布位置、规范和检查边界。

- [Console Host设计系统发布](guides/host-design-release-20261028.json) - 锁盾牌、首页/侧栏统一、静态部署与回滚验收。

- [Console自身前端设计系统](guides/host-design-system.md) - Host样式、首页与侧栏图形、品牌资源及五项目隔离。

- [Setup and Verification](guides/setup.md) - Local commands and current validation scope.
- [Console OIDC Setup](guides/console-oidc.md) - Authentik registration and backend/gateway compatibility.
- [Immutable Console Releases](guides/releases.md) - Artifact provenance, installation, atomic activation, rollback and gateway boundaries.

- [发布、备份与保留合同](guides/operations-retention.md)

- [OCI运行、发布与恢复验收](guides/oci-runtime-and-recovery.md)

- [Homepage and font release](guides/font-cards-release-20261023.json) - Host publication and verified recovery boundaries.

- [Logo and route scrolling release](guides/logo-scroll-release-20261024.json) - Scoped overlay cause, runtime acceptance and recovery.

- [Heju AI frontend publication](guides/heju-release-20261024.json) - Native/API integration, synchronized Kreepai artifact, verification and recovery boundary.

- [OpenStock现金、历史与数据源发布](guides/openstock-assets-release-20261101.json)

- [OpenStock来源选择器发布](guides/openstock-source-selector-release-20261103.json)

- [Authentik导航双入口发布回执](guides/authentik-navigation-release-20261106.json)

- [首页与顶栏性能发布](guides/home-topbar-performance-release-20261106.json) - 首页节点/几何缓存、顶栏采样/纹理复用及移除外投影，含生产验证与恢复保留。

- [Cloudflare SaaS 优选路由](guides/cloudflare-optimized-routing.md) - Console与管理项目的独立入口、DCV及回滚。
- [透明磨砂发布回执](guides/frosted-release-20261113.json)

- [三个独立站优选接入回执](guides/managed-edge-routing-20261113.json)
