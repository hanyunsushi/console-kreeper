# Liquid Glass Studio光学来源

上游：[iyinchao/liquid-glass-studio](https://github.com/iyinchao/liquid-glass-studio)，固定提交`f7b28c36305a862f5cffed3ddd51511cf1204f56`，MIT，Copyright (c) 2024 Charles Yin，原文见[LICENSE](LICENSE)。

[运行实现](../../utils/topbar-liquid-glass.ts)转写原Snell折射、RGB色散、Fresnel及方向高光方程；Gaussian sigma沿上游`src/utils/index.ts`的radius/3。preset.json为用户导出的完整预设，未经重调。Web适配使用原UI几何和原分辨率光学图；横向平面逐行原字节复用，SVG逐像素结果仅保留顶栏可见输出区域。组件卸载清理SVG、ResizeObserver与窗口监听。

仅正文layout-header采用此材质；公共顶栏、侧栏品牌、菜单和路由切换继续采用其原表面。白色高光/alpha阴影是Web适配，未重现依赖背景颜色的LCH逐像素调色，不宣称与Studio整套shader逐像素一致或所有引擎等效。材质参数、范围和复用入口归[顶栏](../../../.llm-wiki/modules/topbar-hover.md)。

Host本地性能适配保留原光学控制和三通道图形，只裁去零水平位移所不需的高斯核外中间面；侧栏宽度变化复用至少视口宽的完整纹理。此改动随`console-20261106-home-topbar-performance-a`部署，canonical包未更新；原始RGBA摘要、浏览器微小舍入差异与性能边界归同一顶栏模块。
