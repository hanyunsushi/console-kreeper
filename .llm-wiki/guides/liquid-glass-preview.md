---
title: Liquid Glass 本地示范
updated: 2026-11-06
---

# 范围与参数

当前材质已纳入canonical设计系统的`assets/utils/topbar-liquid-glass.ts`、材质CSS和`KreeperShell`生命周期，标准示范自动启用；规范/参数归[顶栏专项](/Users/hinaw/agent-skills/custom/kreeper-first-design-system/references/topbar.md#正文顶栏liquid-glass)。仅正文 `.layout-header` 使用该材质；公共顶栏、下拉菜单、侧栏顶部品牌区、分割线及全部路由切换使用各自原组件样式和交互。Console业务应用及子应用未部署此玻璃材质。

`demos/liquid-glass/`保留本地实验与优化前对比工具，不再作为标准示范必需入口。5191已撤去额外实验挂载，使用同一标准Shell；不可同时运行实验和标准材质以免重复观察与SVG定义。

`preset.json` 完整保存Studio于 `2026-11-06T01:26:07.340Z` 导出的配置，来自本机下载文件 `liquid-glass-2026-11-06T01-26-07.json`。顶栏没有独立厚度覆盖：折射厚度12.67、背景距离0.096、折射系数1.68、色散6.71、模糊核半径17、白色tint alpha0.5；其余Fresnel、glare及shadow参数由该JSON维护。Studio的演示形状和鼠标弹簧不改变真实UI几何。

参数换算沿用上游App的百分比除100、角度转弧度；tint按原shader的0.8权重合成，Gaussian sigma为radius/3/DPR。来源固定commit见下文。

# 实时合成与样式隔离

`live.js` 根据顶栏几何生成SVG折射图、方向高光图和中性阴影图。横向无限平面的每行光学值相同，因此仅计算每行首像素，再以32位原字节填充整行；纹理仍保留原完整宽高与RGBA像素，不降低分辨率。浏览器 `backdrop-filter:url(#filter)` 实时采样背景，经过Gaussian模糊、RGB三通道位移和合并形成折射。光学图仅随几何变化生成/复用，不包含网页内容；没有DOM截图、html2canvas、网页纹理、滚动监听、防抖定时器或JS逐帧渲染。

顶栏以横向无限平面计算距离场，仅上下边参与折射与高光，不在侧栏接缝或视口两端生成独立侧边。顶栏64px高度与原1px边框占位保持，边框颜色透明，边缘由预设厚度内的折射、高光和阴影形成。旧顶栏背景、投影及背景滤镜由实验CSS清除，`::before`为唯一玻璃层，位于原前景下方且pointer-events:none。

`makeFilter`使用三个通道共同有效的alpha覆盖合成色散；覆盖不完整的边缘采用同一次完整RGB折射采样，避免RGB裁切覆盖不齐形成固定蓝线。中性几何阴影与背景合成后参与模糊/折射；顶栏外投影水平裁切，避免侵入侧栏。背景、Gaussian与光学输入保留原滤镜范围；其后14个逐像素位移/通道/覆盖合成结果明确限制在顶栏矩形内，减少不可见中间面的处理面积，尺寸变化时同步其边界。外投影继续由原CSS负责。

挂载只查询 `.layout-header`。路由切换没有实验材质data属性、custom property、额外伪层或样式覆盖；原Vue选中值和route-indicator工具继续维护单一跟随面、文字、定位与240ms过渡。侧栏品牌区及菜单也由原组件维护。MutationObserver只在新增顶栏或已挂载顶栏脱离DOM时重新扫描，正文和菜单的普通子节点变化不触发全页查询；几何key不变时不读取computed style。卸载/HMR恢复实验属性并移除SVG定义。

# 来源与边界

光学方程转写自MIT的 [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio)，固定commit `f7b28c36305a862f5cffed3ddd51511cf1204f56`。Snell折射与色散按原式换算，Gaussian保留设备像素语义。参数映射参见该版本 `src/App.tsx`，sigma参见 `src/utils/index.ts`。来源与许可证见 `vendor/studio/PROVENANCE.md`、`LICENSE`；原始shader作为参考保留，不参与运行时打包。

白色Fresnel/glare使用高光图合成，未移植Studio依赖背景颜色的逐像素LCH调色；黑色alpha阴影也不等同原shader逐通道减色，不声称与Studio逐像素一致。SVG背景滤镜仅在IAB（Chromium）验证，其他引擎未验，不宣称全浏览器等效。

# 运行与还原

标准示范按[本地运行指南](setup.md#standalone-design-showcase)生成后直接采用canonical材质，无需attach。以下attach/remove仅用于不含标准材质的旧示范或隔离对比，不作为新版日常入口（实验无运行时npm依赖）：

```sh
node demos/liquid-glass/scripts/attach.mjs
```

入口为 `http://127.0.0.1:5191/`。脚本将材质层复制到生成目录 `output/design-system-preview/page/liquid-glass-preview/` 并在其 `main.ts` 挂载，不改共享组件。重复执行可同步，附加路径可指定其他生成目录。

```sh
node demos/liquid-glass/scripts/attach.mjs --remove
```

remove只撤去额外实验入口；新版canonical生成器会通过Shell自身启用标准材质。若需要还原设计决定，应按Git回退对应组件/样式/运行时，而不是仅移除实验入口。源码及原始预设保留。

# 验证

实际完整示范中，仅正文顶栏带实验材质标记，厚度12.67/高度64px。路由切换恢复原z0单一伪层、文字z1、无背景滤镜及无额外伪层；没有实验属性，原定位/圆角/尺寸/240ms过渡与点击、键盘和悬浮语义由原组件维护。下拉和品牌区也不匹配实验选择器。

语法、完整示范Vite构建、Wiki链接及权威软链接用于本地验证；没有生产发布、跨引擎或物理触摸验收。

## 性能与保真边界

同机IAB对照保存在`output/liquid-glass-performance-20261106/`。修改前完整渲染器保存在其`before/`，可用以下命令重放像素/滤镜依赖检查：

```sh
node demos/liquid-glass/scripts/verify-performance.mjs output/liquid-glass-performance-20261106/before/demos/liquid-glass/live.js
```

28组宽度、高度、DPR和平面/圆角输入的三张光学图共20,157,024字节一致；滤镜依赖与原采样输入保持，仅14个输出区域增加明确边界。在1280×720和390×844的独立静态背景对照中，顶栏与外投影截图分别对比184,320和54,000像素，差异均为0；这是当前IAB场景的像素证据，不扩为所有引擎与任意页面验收。

浏览器光学图生成的20个有效样本中位数9.0→2.5ms（约72%下降，包含Canvas/PNG导出）；100次普通正文子节点替换导致的全页扫描100→0。4秒移动背景采样153→166帧、超过33.4ms的帧17→6，但中位帧间隔仍为25ms；这只说明该短样本的小幅改善，不是整页FPS或CPU/GPU百分比保证。一次顺序整次挂载采样有明显同步波动，未据此认定整次挂载提速。真实背景模糊和三通道折射的持续合成成本仍存在。

实际完整示范另核对1481×816↔390×844尺寸切换：滤镜节点复用、输出边界随宽高更新、手机无页面横溢；只有正文顶栏带材质标记，64px高度和原Sigma/厚度保持。`preset.json`、`live.css`和预览`main.ts`字节不变。没有降低模糊、色散、透明度、纹理分辨率或更新频率。

## See Also

- [本地运行](setup.md)
- [设计系统包维护](design-system-package.md)
- [项目权威](../../agent.md)
