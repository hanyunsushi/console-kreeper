---
title: Console 交互架构解剖图
updated: 2026-11-04
sources:
  - src/views/ConsoleHomeView.vue
  - src/features/console-anatomy/interaction.mjs
  - scripts/build-console-anatomy.mjs
  - src/apps/projects.ts
  - src/apps/RemoteApplication.vue
  - src/contracts/microfrontend.ts
---

# 成品与维护

Console根首页`/`由`ConsoleHomeView.vue`直接挂载Anatomy交互图。标题为“Console精妙架构，直面日常痛点”，正文和应用切换轨道固定黑色，不显示主题按钮；Host统一顶栏/侧栏保持原样。原五张项目卡片移除，跳转功能移到右侧当前应用名称，其href和客户端导航都使用Host`projects.defaultPath`。页签和机械部件仅选择功能说明，自动巡览不会进入业务应用。

首页源码与维护入口为[src/features/console-anatomy](../../src/features/console-anatomy/README.md)。`pnpm build`会先自动生成；单独运行`pnpm anatomy:build`更新随源码保存的`generated/page.html`、`data.json`与`style.css`；几何变化加`--audit`。构建期几何/审计代码与客户端拆开，首页通过现有路由懒加载，无iframe或远端说明页依赖。原[离线说明页](/Users/hinaw/.codex/visualizations/2026/11/02/01a19b90-8d6c-7850-a2d6-c2ee29f75e1c/console-anatomy/console-anatomy.html)保留为可离线打开的独立副本。
成品采用功能决定结构的机械信息工作站：

| 应用 | 功能机械样式与动作 |
| --- | --- |
| OpenStock | 上方动态K线和时间游标；下方双通道印钞机以压辊、驱动轮和收钞托连续送出抽象票面 |
| Kreeproxy | 节点接线台、三条内部慢速电脉冲导线、节点机盒、选路滑片与订阅清单 |
| Kreepai | 用户指定的显卡/芯片方向：外露芯片、PCB走线、双风扇、散热鳍片、上游I/O和完成请求计数窗 |
| 营销数据看板 | 源表、房源状态格、三组目标/实绩柱与动态饼图；两图以同一组三个示例产品实绩计算，饼图从空白逐步展开扇区 |
| Authentik | 身份卡、策略档案、凭证检查压台和四份独立业务应用许可 |
| Console | 共用机架、五档选择器和独立电气接入束，只表达导航和挂载 |

213个实体、52段线缆几何及9根电气连接均为说明性部件，不是实际部署或节点数量。行情、请求、产品实绩/目标和房源格都是合成样本。AI显卡造型表达请求处理活动；实际网关后端归属保持下方合同。营销柱顶零点32、满刻度62，以同一时刻三项实绩之和计算饼图构成，不相加销售/回款等不同口径。

右侧用项目定位、实际功能和协作关系介绍概念，内容来自`projectProfiles`，不讲解插图零件的设计映射。应用切换采用第一设计系统16/12/4单跟随面、13/20文字、32px桌面/44px触摸目标，支持hover/focus跟随、键盘选择与手机局部横滚。

页面移除工具栏、演示进度与技术来源折叠区，默认选中OpenStock，连续播放并每8秒仅在五个应用之间循环，不设总览入口；点击项目/图中机构、方向键选择只重置巡览计时，不停止动画。Home/Escape选中OpenStock，End选中Authentik。固定黑色外观，保留系统减少动态及离屏停止。标题句号为实心品牌圆点，署名为“By Kreeper & Co”。

首页使用局部`@scope (.console-anatomy)`与独立Atlas字体别名，保留原Shift5/字体门控。动画控制器只查询自己的根节点；Vue卸载时abort全部监听，断开ResizeObserver/IntersectionObserver并取消rAF。返回首页重新挂载，不改变子应用身份或菜单。低动态保留页签与真实链接。

图形素材与许可证在功能目录，原离线方案的设计依据与历史截图在交付目录。实现与验证同步到[项目权威](../../agent.md)；首页已随定向Host版本发布；完整摘要、恢复与保留结果见[发布回执](home-anatomy-release-20261104.json)。图中演示不写业务数据。

# 架构阅读边界

- Host 负责浏览器 History、唯一顶栏/侧栏、原生 ESM 挂载和生命周期。
- 子应用发布真实会话描述、原权限/功能过滤菜单和原顶栏控件；各自后端负责身份、权限和数据。
- Authentik 管理界面是第五个 MFE，身份服务提供各应用的 OIDC / OAuth；业务会话分别建立，不合并业务数据库。
- MFE 集成不使用 iframe；OpenStock 内部 TradingView 图表的 iframe 是另一层功能。
- 同源模块相互信任，CSS scope 只负责视觉隔离。

成品未连接生产 API，没有导入真实业务数据；复用Console原根路由，生产发布状态见上述回执。验证结论与未测范围见 [项目权威](../../agent.md) 对应条目。

## See Also

- [项目清单](../modules/project-manifests.md)
- [系统概览](../architecture/overview.md)
- [Wiki 索引](../_index.md)

印钞机与电脉冲是用户选择的说明性造型，不代表真实投资收益或实时代理流量。活动时钟单调前进，保证回放时间轴反向时送纸和信号持续前行；低动态、离屏和文档隐藏时停止。慢速脉冲为3px/24px周期、约15px/s。饼图零值为空路径，初始静态SVG也为空；渲染扫角随同组实绩增加，避免归一化第一个非零值立即填满整圆。
