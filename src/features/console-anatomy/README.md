# Console 首页架构图

`ConsoleHomeView.vue`在原根路由`/`挂载此功能。首页纯白背景，说明卡片、页签与图例沿浅色第一设计系统；原黑色机械材质只在SVG内生效，承托面为半透明磨砂。保留Host磨砂顶栏/侧栏，五个项目标题链接使用`src/apps/projects.ts`的`defaultPath`。页签与图中机构只选择说明；默认OpenStock、8秒连续巡览，低动态静止、离屏与隐藏文档暂停逐帧工作。

- `machine.mjs`、`motion.mjs`、`model.mjs`维护几何、合成状态和业务介绍。
- `page.mjs`维护可信静态HTML模板；`page.css`维护局部CSS，`@scope (.console-anatomy)`和独立Atlas字体别名防止进入Shell与业务应用。
- `interaction.mjs`只查询首页根节点；返回清理函数，由Vue卸载时取消rAF、两个observer和所有事件监听，不写全局主题/History。
- 伸缩部件通过本地适配的`kit/iso-kit.mjs` `prepareExtrusion`缓存固定圆环、面朝向、倒角和相机参数，各面共享顶点的路径文字；圆环/相机/选项必须保持不变，改变时重新准备。每帧仍计算真实高度、凸包与遮挡顺序，精度和动画时序不变；原`extrude`接口保留。性能证据及路径黄金摘要见Wiki首页指南和`tests/anatomy-geometry.test.mjs`。
- `generated/`是随源码提交的生成结果，`pnpm build`通过prebuild自动生成；单独运行`pnpm anatomy:build`也可更新；几何变化用`pnpm anatomy:build --audit`。仅客户端所需HTML、CSS、几何数据和控制器进入懒加载首页块，构建期几何与审计模块不进入运行时。
- 原离线说明页保留在Wiki指向的本地交付目录；首页后续维护以本目录为准，不依赖工作区外的临时路径。

`kit/`来自Anatomy，MIT许可见`kit/LICENSE`。字体是第一设计系统现有OFL来源的局部子集，派生名与SHA256见`assets/fonts/provenance.json`，许可证同目录保留。图中数值全部为合成演示，不向业务API请求或写入真实数据。
