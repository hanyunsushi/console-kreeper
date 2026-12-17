---
title: 设计系统包维护与证据入口
updated: 2026-12-17
scope: canonical skill 与独立示范
---

## 加载、占位图与下拉菜单（2026-12-17）

设计系统提交 `faa7be3fabcbce49c4196f905858646fe6f65aaa` 已合入主分支 `c34cae45302f3bc3b37c2087a85a2c85d06da243`。浅色页面整页点阵使用黑色，按可见内容区居中，嵌入时向宿主登记等待。空状态使用圆形 K。菜单内文字和纯文本触发器均为 400，实心按钮为 500。105 项设计系统验证通过，详见[发布回执](console-20261217-loading-release.json)。

# 发布与安装

canonical位于`agent-skills/custom/kreeper-first-design-system`，通过[仓库main](https://github.com/hanyunsushi/agent-skills/tree/main/custom/kreeper-first-design-system)发布，不是独立npm服务。本轮提交`2b9aeaa`将用户原玻璃预设、无损性能优化、MIT来源、组件生命周期与SVG蓝色/真实Fill规则同步到包及标准示范；不等同Console业务应用部署。具体发布提交与验收见[本批回执](design-system-liquid-glass-release-20261106.json)。

发布前完整类型/84项契约测试/CSS保序/隔离构建通过；121源/59pattern/404包哈希对固定包内来源快照审计通过。两条旧文档SHA元数据在逐字核对已提交内容后修正，没有刷新消费者源码或来源快照。Codex/Claude Code/DeepSeek Harness链接已安装，missing/wrong/managed_extra均0；Hermes宿主未安装而跳过，Desk/Claude-3p与外部插件状态未改，原有宿主确认项保持。

# 当前入口

[技能包](/Users/hinaw/.codex/skills/kreeper-first-design-system/SKILL.md)只保留范围、关键约束和任务路由；共用规则由基础/字体/分类负责，具体控件读专项，实现和来源按需继续加载。侧栏几何与[React运行细节](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/sidebar-motion.md)分开；[项目接入参考](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/project-integration.md)只在维护对应消费方时读取。

原优化方案已删除，已生效约束归[维护](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/maintenance.md)与[验收](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/verification.md)。优化限于设计系统包、规范、检查脚本和本地示范；消费方/MFE/生产不是退出条件。

当前方向/刷新专项：除侧栏footer外的方向箭头按原V形遮罩/CSS折线/Lucide保留，不切Fill；footer仍是SF配对，16px与菜单同大；刷新直接显示蓝色SF原轮廓，按钮无边框/底面，保留旋转、命中与焦点。规则所有者为[SVG](</Users/hinaw/.codex/skills/kreeper-first-design-system/references/svg.md>)及其专项入口；设计系统规范已发布，营销方向/刷新专项已随其独立部署发布。修正证据在营销项目`outputs/icon-refinements-20261028/`。

# 顶栏功能SVG

共享功能图标的悬浮/点击规则由[SVG专项](/Users/hinaw/agent-skills/custom/kreeper-first-design-system/references/svg.md#界面功能图标统一sf配对)维护。canonical公共顶栏/控制台Shell、5191本地示范与Host源码已补齐图标状态；具体状态绑定、验证和本地范围见[顶栏模块](../modules/topbar-hover.md)。本轮随设计系统仓库发布，未推广子应用或发布Console线上；标准示范采用同一玻璃预设，额外实验挂载已撤去。

# 验收页的职责

验收页只维护检查方法、通过标准与报告边界。每次任务的截图、输入SHA、检查回执放在项目交付输出，不再追加到技能入口、验收页或Setup；Git记录文档历史。纯文档整理以实现文件SHA一致核对范围，不重称已有浏览器结果。

# 现有证据位置

| 范围 | Console output目录 |
| --- | --- |
| 最近表格与工程整理 | `design-optimization-20261028/` |
| 浏览器五项标注 | `browser-comments-20261028/` |
| 原方案审计与文档更新（历史） | `optimization-plan-audit-20261027/`、`optimization-plan-update-20261027/` |
| 此次精简前文档、文件哈希与检查结果 | `skill-package-cleanup-20261028/` |

既有专题证据继续留在原输出目录，不搬进skill规范。最近实现批次已记录76测试、类型/隔离构建、保序与视口矩阵；物理触摸、系统级CSS+Motion低动态、其他引擎和性能分布当时未验，不能据此声称当前生产已接受。

<a id="chart-palette-and-skyline-fonts"></a>
# 图表色板、年度活动与立体字体

canonical与完整5191示范采用[当前组合](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/apple-antv-echarts-preview.md)：Apple图表视觉、AntV分类/顺序色与Roboto数字、ECharts绘制/原生动画。普通六图固定至G2 v5提交`94526ab37787d5aee552042bc7708bdb447ace67`的`tokens.category10`。年度活动使用G2支持的Blues顺序色板，四档原值来自ColorBrewer/d3-scale-chromatic v3.1.0的`schemeBlues[4]`，固定源码和ColorBrewer/D3许可随色板登记，不引入G2/D3运行库。正活动由浅到深，真实零值与缺失保留独立中性角色；可用性状态色、全局背景及既有应用独立合同不变。

AppleColorSpecimens保留官方12原色、6灰阶以及原有交互/语义状态示范，并跟随本组外观设置；仅自定义十级色阶及连续/发散配色示例移除。原有`#semantics`/`#foundations`主题保持。旧导出函数和JSON保留为兼容资产，不再是当前图表接入规则，也没有普通图表、年度活动或完整示范的运行引用。

立体图数字/时间刻度、统计值、提示/表格数值跟随共享数字角色，标题和说明沿系统角色；Canvas测量与绘制一致，等待字体后创建，后续字体加载会重绘，离开清监听并阻止迟到创建。字号、字重、日期和业务格式保持。

官方颜色示范恢复证据在`output/apple-native-demo-restore-20261028/`：78项测试/类型/隔离构建、CSS保序、121源/59pattern/376哈希审计和桌面/360px官方色样检查。该次仅恢复示范与相关文档，AntV色板/年度模型SHA不变。年度活动配色证据在`output/antv-annual-cleanup-20261028/`：`verify-assets.log`记录78项测试/类型/隔离构建与CSS保序，`audit.log`为121源/59pattern/375哈希审计；`browser-result.json`和截图核对四档原色、0/缺失独立、旧区不存在、字体就绪、桌面/360px无横溢及矩阵往返。`model-function-comparison.json`核对全部数据/投影函数原文不变，`preserved-inputs.json`核对renderer、字体入口、全局状态/背景token SHA保持。前一轮普通图表/字体证据仍在`output/antv-chart-skyline-fonts-20261028/`。物理触摸、系统低动态和跨引擎未新增验收；此前图表示范批次仅本地，当前canonical及营销发布见顶部。

规范沿Codex/Claude canonical软链接同步，Hermes宿主未安装，Desk/外部插件未改；安装方式与宿主状态未在本轮调整。

# See Also

- [Setup](setup.md#standalone-design-showcase)
- [Wiki Index](../_index.md)
- [Project Authority](../../agent.md)
