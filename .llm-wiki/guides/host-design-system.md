---
title: Console自身前端设计系统接入
updated: 2026-12-17
scope: Console Host源码、构建与生产接入
---

## 页面加载、占位图与菜单文字

入口 `src/apps/RemoteApplication.vue`。`RemoteApplication` 在 `mounted` 后取得实际正文区域。模块、字体及子应用首屏准备共用一个挂载到 body 的点阵。每次 `beginPageLoading()` 登记独立等待，调用返回的函数只释放对应等待。重试清空旧集合，代次检查拦截过期挂载。窗口缩放同步测量，滚动按帧合并。失败显示圆形 K、原错误信息与重试操作。

浅色页面点阵为黑色，按钮内继承文字色。下拉菜单和选择列表内的标签、分组、说明与选中项均为 400，嵌套文字同样适用。触发器按按钮类别使用 400 或 500。SVG 的轮廓和填充状态沿用原组件。

# 实现所有权

`src/styles/kreeper.css`复用canonical的loading→fonts→tokens→base→buttons→components公开加载顺序。基础颜色、按钮反馈、提示/状态与占位图来自设计系统现行合同；四字族、版本辅助私有字体及Courier Prime角色保持，Host没有新增图表或迁移子应用数字字体。

正文顶栏现行默认是透明磨砂（22px 模糊、1.5 饱和度），不挂载光学层。此前的 Liquid Glass 接入随 `console-20261106-topbar-glass-a` 部署，运行与恢复边界见[历史回执](topbar-glass-release-20261106.json)；原资产仍保留。

`src/utils/theme.ts`从同一Apple色表取Naive主题。`KreeperShell.vue`保留原动作协议、顶栏挂载目标、品牌版本槽、匿名/权限菜单、page/application正文适配。`SidebarSymbol.tsx`只渲染显式SF元数据；Host首页/项目首页用House配对，项目入口由`src/apps/projects.ts`的`projectSymbolRoles`统一登记，首页的`project.icon`和侧栏的`sidebarSymbolsForProject`共用：股票ChartLineUptrendXyaxisCircle、青舟LockShield、AI BrainHeadProfile、营销ChartLineTextClipboard，均有真实Fill配对。关闭时默认轮廓，hover/focus仅Apple蓝，展开才Fill；18px项目/16px普通菜单及footer尺寸保持。Authentik保留官方品牌，原应用发布的业务菜单图标继续使用真实资源。原SharedLayoutBg、项目连续悬浮分组、路由key与Motion参数保持；其他方向箭头沿原式。

侧栏footer接SF圆形箭头配对。桌面文字目标由Vue保留为独占叶节点，`KreeperSidebarMenu.footerLabelTarget`传给React；portal把文字置于原按钮内，Motion树仍挂在同一`RAIL_STAGGER_VARIANTS`父级下，复用`RAIL_LABEL_VARIANTS`，不另写CSS淡入或延迟。文字固定单行且不参与折叠图标居中；低动态分支直接到终值。筛选无结果时以`v-show`隐藏菜单，保持该Motion根和footer文字，不卸载重建。移动footer仍随Drawer整体出入，无桌面portal残留；这个参数属于Host适配，未改canonical接口。

`ConsoleHomeView.vue`保留84px窄卡片、页面白底和一级FAFAFA、原字体准备/Shift5生命周期；卡片grid按自身正文可用宽度响应，hover仅用现行中性阴影与颜色反馈。页面没有二/三级独立模块，不为展示背景而制造空容器。

网站Logo复制canonical白底蓝点K，Apple Touch和Web App图标由该PNG等比生成；HTML favicon采用canonical圆形K SVG，未引用的旧PNG/ICO文件不作为现行标签页入口。品牌资源规则归[品牌专项](/Users/hinaw/.codex/skills/kreeper-first-design-system/references/branding.md)。图形来源与许可保留于`src/reference/svg/`，Apple图形许可与包装代码许可分别记录；本地接入不作为跨平台分发权利证明。

青舟采用锁盾牌，AI采用人头大脑轮廓，首页项目卡片保留24px槽位、默认轮廓及hover只变色，不造Fill选中态。BrainHeadProfile/Fill的真实路径来自同一固定上游提交，源文件摘要随本地资源登记保留；interface-symbols和sf-symbols是Host按项目扩充的两份映射/数据，其余11项接入资产保持canonical，不宣称13项仍逐字节相同。此次未修改canonical设计系统。

# 五项目样式边界

`postcss.config.mjs`处理所有`src/styles/*.css`，以`@scope (:root) to (...)`排除kreeproxy、kreepai、marketing、openstock、authentik五类surface；变量与html滚动规则显式匹配`:scope`。子应用自己的正文、原顶栏控件和body浮层仍需提供对应surface包装。五项目边界已随Host定向发布；具体运行与回滚状态归[项目权威](../../agent.md)，验证归[发布回执](host-design-release-20261028.json)。

# 验收与复查

执行`pnpm test`、`pnpm build`、`pnpm run index:build`与`git diff --check`。证据目录`output/console-design-20261028/`含接入时13项canonical资产SHA、8项受保护生命周期/导航/字体准备SHA、构建和浏览器结果。46项Host测试及类型/构建通过；1920/1440/1280/1167/1024/768/390/360px无整页横溢出，首页卡片84px，1167展开/收起及390px抽屉通过；灰色hover、300ms过渡、无伪层、键盘焦点和筛选空状态另验。

本地4318使用明确合成的五项目mount夹具，验证每个正文/浮层按钮保留原37px/3px角/自有配色。它只证明Host样式边界，不是五个真实子应用的认证态页面验收。原一键demo缺少青舟已构建产物，未重建业务仓库。首屏字体实际就绪后检查，未新增冷缓存慢网、物理触摸、系统低动态或跨引擎测试；既有Home fragment透传监听器开发告警和构建大chunk/Motion提示保留。这些本地夹具结果不等同于生产验收；正式部署另按下述发布证据记录，未修改子应用源码。

侧栏定向复查在`output/console-sidebar-sf-20261028/`：三个新增SF项目入口的hover只变色、开关切真实Fill；1167px桌面实测264/72px轨道、18px项目图形及16px footer，收起文字与首页文字的采样x/opacity一致，展开保持原错峰且文字高20px/无上下移动。快速重入、筛选无结果、手机/桌面切换无重复portal；1440/1280/1024/390/360px无页面横溢出，手机抽屉300px。46测试、类型构建与索引通过；浏览器未记录error，物理触摸、系统低动态与跨引擎仍未实测。

首页/侧栏图形同步复查见`output/console-project-icons-20261028/`；真实首页SSR和真实侧栏React渲染交叉校验四个项目配对，防止两处选型分叉。桌面浏览器另验真实轮廓、Fill、hover和尺寸；生产运行、回滚与恢复证据归[发布回执](host-design-release-20261028.json)和[权威](../../agent.md)。

生产桌面与390px首页在字体准备结束后可见，LockShield与首页一致，展开切真实LockShieldFill，72px收起/300px手机抽屉及16px footer通过。既有会话的AI仪表盘和营销经营总览均完成加载、滚动后顶栏/侧栏top0，无页面横溢出；其余受保护业务路由未全面验收。源站与公网HTTP/摘要校验、备份和当前加三个回滚由发布回执记录，不把静态资源通过等同于全部业务验收。

## 横屏触摸设备与 standalone 安全区（已发布）

Host 的 `KreeperShell` 仍以 768px 为移动 Drawer 断点，iPad/iPhone 横屏保留可见的 264px 桌面侧栏，不把用户要求的横屏侧栏默认隐藏。横屏粗指针设备的侧栏改用固定视口坐标，并由主区补齐侧栏宽度；只有窄屏使用 300px Drawer。固定壳与 Drawer 使用稳定 `100svh`；Drawer 只让 `.sidebar-menu` 滚动，品牌区和 footer 保持固定。页面级自绘滚动条及桌面 16px body 槽位仍对触摸设备撤销，细指针桌面行为不变。

standalone Web App 才读取 `safe-area-inset-*`，并分别一次性分配给顶栏/品牌顶部、侧栏 footer 底部和 Shell 左右边界；普通浏览器 tab 不额外留白，旧 iOS 的 `navigator.standalone` 由 `standalone-web-app` 标记兼容。390×844、1024×768（细指针对照）和 1366×768 已完成本地浏览器几何/回退核对；真实 iOS/iPad 横竖屏与旋转仍未验收。

该 Host-only 修正已发布为 `console-20261119-touch-landscape-a`，current 为该版本、previous 为 `console-20261119-low-frequency-d`；manifest 1,232 项，SHA-256 为 `ba57cb382d081bb4883307e8789a7e323f248e483960575578d89f5e8a20d52e`，1,186 个子应用文件逐字节保留。发布前恢复点为 `/home/ubuntu/oci-recovery/console/20261119T155505Z`；静态路由/资源、缺失资源 404、12 容器与服务身份及健康均通过。精确保留清理移除 `console-20261113-frosted-a`，未删除卷、镜像或业务数据。回执见[横屏触摸布局发布回执](console-20261119-touch-landscape-release.json)；物理 iOS/iPad、登录业务和完整恢复演练未纳入结论。

随后发布 `console-20261120-touch-rotation-a` 修正横竖屏切换后的第二轮漂移：触摸设备非 Drawer 模式下顶栏与侧栏均固定，主区同步避让，footer inline-size 锁定，视口/方向变化合帧处理。current 为该版本、previous 为 `console-20261119-touch-landscape-a`；manifest SHA-256 为 `2fc8fc5f6e13c52ab9f785298f03485a14bcfa11704a663f8d7833f794f43986`，恢复点为 `/home/ubuntu/oci-recovery/console/20261120T064317Z`。精确保留清理移除 `console-20261119-sub2api-v023-a`，回执见[旋转稳定发布回执](console-20261120-touch-rotation-release.json)。

固定区与 Web App 可视视口的当前实现见[Shell 坐标合同](../architecture/route-and-shell-contract.md#standalone-visual-viewport-anchoring)，不改变侧栏宽度、菜单净距或顶栏材质。

## OpenStock 顶栏与 Web App 侧栏贴边（本地修正）

OpenStock 的 Teleport 包装是子应用 CSS 的 scope 根，会绘制原业务底色。Host 只清除 `#console-application-topbar` 的 OpenStock 直接挂载容器的背景，不覆盖按钮：账户按钮保留独立站同款 16% 白色半透明底、边框及原交互反馈，资源/语言按钮常态透明，展开后的面板不变。独立站原生 `.workspace-actions` 本身无白底；原生顶栏在支持背景滤镜时为透明磨砂，不支持时才使用实色后备。

侧栏菜单以分界线内缘到悬浮面的 16px 净距为目标，不为间距加宽外框。菜单内轨按外栏内容宽与导航可用宽之差计算实际滚动槽，右侧只补槽未占完的部分；无占位的覆盖式滚动条自然得到完整净距。原生槽超过 16px 时两侧按槽宽对称避让。普通浏览器与 Web App 的展开栏都是 264px，收起 72px、窄屏 Drawer 300px，768px 断点不变。常驻固定栏和 Drawer 的外框根据上下视口边缘撑开，内部不再以绝对 `svh` 高度定位 footer；其底距采用正常 12px 与系统安全区的较大值，仅在容不下原按钮时增加 footer 高度。

# See Also

- [顶栏反馈](../modules/topbar-hover.md)
- [路由与Shell](../architecture/route-and-shell-contract.md)
- [Setup](setup.md)
- [Wiki Index](../_index.md)
- [Project Authority](../../agent.md)

## 子应用导航间距与SVG反馈（2026-10-29）

groupItems将同级连续普通入口合为一个SharedLayoutBg列表；原先逐叶建列表让gap:2px无法作用于相邻叶子，并切断悬浮面跨行移动。项目父级与静态分组仍独立，不改Motion树、spring、披露/收起variants或路由事件。实际Shell挂载编译营销与生产的五条入口间距均2px，父级48px/叶子32px保持。

承载层hover/focus同时命中子应用传入和session快照的SVG/currentColor；未选中hover只变蓝，选中轮廓继续由子应用提供。Host账户、菜单及footer也使用蓝色hover/focus；账户展开真实Fill来自原组件状态。运行来源、生产验证和保留归[本批回执](marketing-controls-release-20261029.json)，没有迁移其他子应用的图标库或业务视觉。
