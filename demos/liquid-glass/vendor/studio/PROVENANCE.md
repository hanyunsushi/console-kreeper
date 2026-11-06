# Liquid Glass Studio

Source: https://github.com/iyinchao/liquid-glass-studio

Commit: `f7b28c36305a862f5cffed3ddd51511cf1204f56`

License: MIT, Charles Yin. See `LICENSE`.

`shaders/` is copied from upstream `src/shaders/`; `GLUtils.ts` is copied from upstream `src/utils/GLUtils.ts`, without modifications. These upstream files are source references, not runtime imports. `../../live.js` transcribes Snell refraction, dispersion and directional Fresnel/glare equations into optical maps for native SVG backdrop filters. Gaussian sigma follows `src/utils/index.ts`. White highlights adapt the current white preset; background-dependent LCH grading is not reproduced. Existing host geometry replaces the demo shapes; only the content topbar uses the exported preset thickness 12.67. Route indicators, dropdowns and the sidebar brand region retain their original material.
