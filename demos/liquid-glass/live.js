import preset from './preset.json';
import './live.css';

const controls = preset.controls;
const NS = 'http://www.w3.org/2000/svg';
const selector = '.layout-header';
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

function distance(x, y, width, height, radius, slab) {
  // 顶栏：贯穿横向的连续材质，侧栏接缝与视口两端不产生独立玻璃边缘。
  if (slab) return Math.abs(y - height / 2) - height / 2;
  const dx = Math.abs(x - width / 2) - width / 2 + radius;
  const dy = Math.abs(y - height / 2) - height / 2 + radius;
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - radius;
}

// Studio的Snell折射、RGB色散及方向高光参数生成光学图，不读取网页像素。
// 原shader按画布高度归一化法线，折射位移换算回CSS像素后高度约去。
function opticalMaps(width, height, radius, slab, thickness) {
  const mapCanvas = document.createElement('canvas');
  const lightCanvas = document.createElement('canvas');
  mapCanvas.width = lightCanvas.width = width;
  mapCanvas.height = lightCanvas.height = height;
  const mapContext = mapCanvas.getContext('2d');
  const lightContext = lightCanvas.getContext('2d');
  const map = mapContext.createImageData(width, height);
  const light = lightContext.createImageData(width, height);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = width; shadowCanvas.height = height;
  const shadowContext = shadowCanvas.getContext('2d');
  const shadow = shadowContext.createImageData(width, height);
  // 顶栏：横向平面每行光学值相同；只算首像素，再原字节复制，保持完整尺寸纹理。
  const mapPixels = new Uint32Array(map.data.buffer);
  const lightPixels = new Uint32Array(light.data.buffer);
  const shadowPixels = new Uint32Array(shadow.data.buffer);
  const c = controls;
  const peak = Math.tan(Math.PI / 2 - Math.asin(1 / c.refFactor));
  const scale = 2.1 * Math.SQRT2 * 1000 * c.refDistance * peak;
  const normalMagnitude = Math.SQRT2 * 1000 / (innerHeight * devicePixelRatio);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < (slab ? 1 : width); x++) {
      const px = x + 0.5, py = y + 0.5;
      const d = distance(px, py, width, height, radius, slab);
      const nx = distance(px + 0.5, py, width, height, radius, slab) - distance(px - 0.5, py, width, height, radius, slab);
      const ny = distance(px, py + 0.5, width, height, radius, slab) - distance(px, py - 0.5, width, height, radius, slab);
      const depth = Math.max(0, -d);
      let edge = 0;
      if (d <= 0 && depth < thickness) {
        const incidence = Math.asin(clamp((1 - depth / thickness) ** 2));
        const transmitted = Math.asin(Math.sin(incidence) / c.refFactor);
        edge = Math.tan(incidence - transmitted);
      }
      const offset = -Math.SQRT2 * 1000 * c.refDistance * edge;
      const i = (y * width + x) * 4;
      // 128经SVG的255/256映射恰为0.5，平面区不会产生中性位移。
      map.data[i] = clamp(128 + nx * offset / scale * 256, 0, 255);
      map.data[i + 1] = clamp(128 + ny * offset / scale * 256, 0, 255);
      map.data[i + 3] = 255;
      // 顶栏：原预设的中性阴影只参与材质，不改变控件几何。
      const shadowDistance = distance(px - c.shadowPosition.x, py + c.shadowPosition.y, width, height, radius, slab);
      shadow.data[i + 3] = 255 * Math.exp(-Math.abs(shadowDistance) / c.shadowExpand) * 0.6 * c.shadowFactor / 100;

      const fresnel = clamp(Math.max(0, 1 + d / 1500 * (500 / c.refFresnelRange) ** 2 + c.refFresnelHardness / 100) ** 5);
      const geometry = clamp(Math.max(0, 1 + d / 1500 * (500 / c.glareRange) ** 2 + c.glareHardness / 100) ** 5);
      let angle = Math.atan2(-ny, nx);
      if (angle < 0) angle += 2 * Math.PI;
      angle = (angle - Math.PI / 4 + c.glareAngle * Math.PI / 180) * 2;
      const farSide = (angle > Math.PI * 1.5 && angle < Math.PI * 3.5) || angle < -Math.PI * 0.5;
      const glare = clamp(((0.5 + Math.sin(angle) * 0.5) * (farSide ? 1.2 * c.glareOppositeFactor / 100 : 1.2) * c.glareFactor / 100) ** (0.1 + c.glareConvergence / 50));
      const f = clamp(fresnel * c.refFresnelFactor / 100 * 0.7 * normalMagnitude);
      const g = clamp(glare * geometry * normalMagnitude);
      light.data[i] = light.data[i + 1] = light.data[i + 2] = 255;
      light.data[i + 3] = edge > 0 ? 255 * (1 - (1 - f) * (1 - g)) : 0;
    }
    if (slab) {
      const start = y * width, end = start + width;
      mapPixels.fill(mapPixels[start], start + 1, end);
      lightPixels.fill(lightPixels[start], start + 1, end);
      shadowPixels.fill(shadowPixels[start], start + 1, end);
    }
  }
  mapContext.putImageData(map, 0, 0);
  lightContext.putImageData(light, 0, 0);
  shadowContext.putImageData(shadow, 0, 0);
  return {map:mapCanvas.toDataURL(), light:lightCanvas.toDataURL(), shadow:shadowCanvas.toDataURL(), scale};
}

function makeFilter(id, width, height, map, scale, shadow) {
  const filter = svgNode('filter', {
    id, x:'-100%', y:'-100%', width:'300%', height:'300%',
    'color-interpolation-filters':'sRGB',
  });
  if (shadow) {
    filter.append(svgNode('feImage', {href:shadow, x:0, y:0, width, height, preserveAspectRatio:'none', result:'surface-shadow'}));
    filter.append(svgNode('feComposite', {in:'surface-shadow', in2:'SourceGraphic', operator:'over', result:'shadowed-background'}));
  }
  // Studio的blurRadius为高斯核半径，sigma=radius/3；保持设备像素语义。
  filter.append(svgNode('feGaussianBlur', {
    in:shadow ? 'shadowed-background' : 'SourceGraphic', stdDeviation:controls.blurRadius / (3 * devicePixelRatio),
    edgeMode:'duplicate', result:'blurred',
  }));
  filter.append(svgNode('feImage', {href:map, x:0, y:0, width, height, preserveAspectRatio:'none', result:'map'}));
  const neutral = svgNode('feComponentTransfer', {in:'map', result:'lens'});
  neutral.append(svgNode('feFuncR', {type:'linear', slope:255 / 256}), svgNode('feFuncG', {type:'linear', slope:255 / 256}));
  filter.append(neutral);
  for (const [channel, dispersion, matrix] of [
    ['red', 1 + 0.02 * controls.refDispersion, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['green', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['blue', 1 - 0.02 * controls.refDispersion, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
  ]) {
    filter.append(svgNode('feDisplacementMap', {
      in:'blurred', in2:'lens', scale:scale * dispersion,
      xChannelSelector:'R', yChannelSelector:'G', result:`${channel}-displaced`,
    }));
    filter.append(svgNode('feColorMatrix', {in:`${channel}-displaced`, type:'matrix', values:matrix, result:channel}));
  }
  filter.append(svgNode('feBlend', {in:'red', in2:'green', mode:'screen', result:'red-green'}));
  filter.append(svgNode('feBlend', {in:'red-green', in2:'blue', mode:'screen', result:'dispersed'}));
  {
    // 顶栏：共同采样区域才合成色散，裁切边缘避免RGB覆盖不齐露蓝线。
    filter.append(svgNode('feComposite', {in:'red-displaced', in2:'green-displaced', operator:'in', result:'coverage-rg'}));
    filter.append(svgNode('feComposite', {in:'coverage-rg', in2:'blue-displaced', operator:'in', result:'coverage-rgb'}));
    const coverage = svgNode('feComponentTransfer', {in:'coverage-rgb', result:'dispersion-mask'});
    coverage.append(svgNode('feFuncA', {type:'gamma', amplitude:1, exponent:8, offset:0}));
    filter.append(coverage);
    filter.append(svgNode('feComposite', {in:'dispersed', in2:'dispersion-mask', operator:'in', result:'interior'}));
    filter.append(svgNode('feComposite', {in:'green-displaced', in2:'dispersion-mask', operator:'out', result:'edge'}));
    filter.append(svgNode('feComposite', {in:'interior', in2:'edge', operator:'arithmetic', k2:1, k3:1}));
  }
  // 顶栏：只约束最终可见输出的中间面；背景、模糊与光学输入保留原采样范围。
  // 后续均为逐像素运算，裁去顶栏外结果不改变顶栏内的折射/色散/边缘覆盖。
  for (const primitive of filter.children) {
    if (['surface-shadow', 'shadowed-background', 'blurred', 'map', 'lens'].includes(primitive.getAttribute('result'))) continue;
    for (const [name, value] of Object.entries({x:0, y:0, width, height})) primitive.setAttribute(name, String(value));
  }
  return filter;
}

export function mountLiquidGlass() {
  const root = document.querySelector('#app');
  const svg = svgNode('svg', {width:0, height:0, 'aria-hidden':true, class:'liquid-glass-definitions'});
  const definitions = svgNode('defs');
  svg.append(definitions);
  document.body.append(svg);
  const surfaces = new Map();
  const cache = new Map();
  let sequence = 0;
  let filterSequence = 0;

  function update(element) {
    const surface = surfaces.get(element);
    const rect = element.getBoundingClientRect();
    const targetWidth = rect.width;
    const targetHeight = rect.height;
    if (!(targetWidth > 0 && targetHeight > 0)) return;
    const width = Math.max(1, Math.round(targetWidth));
    const height = Math.max(1, Math.round(targetHeight));
    const slab = true;
    const thickness = controls.refThickness;
    const radius = 0;
    const key = [width, height, radius, slab, thickness, devicePixelRatio, innerHeight].join(':');
    if (surface.key === key) return;
    const style = getComputedStyle(element);
    let material = cache.get(key);
    if (!material) {
      material = opticalMaps(width, height, radius, slab, thickness);
      cache.set(key, material);
      root.dataset.glassMapBuilds = String(++sequence);
    }
    if (!surface.filter) {
      surface.filter = makeFilter(`kreeper-live-glass-${++filterSequence}`, width, height, material.map, material.scale, material.shadow);
      definitions.append(surface.filter);
    } else {
      // 尺寸变化只更新属性，复用原滤镜节点。
      for (const [result, href] of [['map', material.map], ['surface-shadow', material.shadow]]) {
        const image = surface.filter.querySelector(`feImage[result="${result}"]`);
        for (const [name, value] of Object.entries({href, width, height})) image.setAttribute(name, String(value));
      }
      surface.filter.querySelector('feGaussianBlur').setAttribute('stdDeviation', String(controls.blurRadius / (3 * devicePixelRatio)));
      for (const primitive of surface.filter.children) {
        if (primitive.tagName === 'feImage' || !primitive.hasAttribute('width')) continue;
        primitive.setAttribute('width', String(width));
        primitive.setAttribute('height', String(height));
      }
    }
    surface.key = key;
    element.style.setProperty('--liquid-glass-filter', `url("#${surface.filter.id}")`);
    element.style.setProperty('--liquid-glass-light', `url("${material.light}")`);
    element.style.setProperty('--liquid-glass-height', `${height}px`);
    element.style.setProperty('--liquid-glass-tint', `rgba(${controls.tint.r},${controls.tint.g},${controls.tint.b},${controls.tint.a * 0.8})`);
    element.style.setProperty('--liquid-glass-shadow', `${controls.shadowPosition.x}px ${-controls.shadowPosition.y}px ${controls.shadowExpand}px rgba(0,0,0,${0.6 * controls.shadowFactor / 100})`);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) element.style.setProperty(`--liquid-border-${side.toLowerCase()}`, style[`border${side}Width`]);
    element.dataset.liquidGlass = 'live';
    element.dataset.glassThickness = String(thickness);
  }

  function restore(element) {
    surfaces.get(element)?.filter?.remove();
    delete element.dataset.liquidGlass;
    delete element.dataset.glassThickness;
    for (const property of [...element.style]) if (property.startsWith('--liquid-')) element.style.removeProperty(property);
    resizeObserver.unobserve(element);
  }
  function scan() {
    for (const element of surfaces.keys()) {
      if (!element.isConnected || !element.matches(selector)) { restore(element); surfaces.delete(element); }
    }
    for (const element of document.querySelectorAll(selector)) {
      if (!surfaces.has(element)) {
        const surface = {};
        surfaces.set(element, surface);
        update(element);
        resizeObserver.observe(element);
      }
    }
  }

  const resizeObserver = new ResizeObserver(entries => { for (const {target} of entries) update(target); });
  // 顶栏：正文/菜单的普通更新不再全页扫描；仅新增顶栏或已挂载顶栏脱离DOM时扫描。
  const mutationObserver = new MutationObserver(records => {
    if ([...surfaces.keys()].some(element => !element.isConnected)
      || records.some(record => [...record.addedNodes].some(node => node.nodeType === 1
        && (node.matches(selector) || node.querySelector(selector))))) scan();
  });
  mutationObserver.observe(root, {childList:true, subtree:true});
  function resize() { for (const element of surfaces.keys()) update(element); }
  addEventListener('resize', resize, {passive:true});
  scan();
  // 没有DOM截图、网页纹理、滚动监听、计时器或JS逐帧渲染；背景由浏览器实时合成。
  const dispose = () => {
    mutationObserver.disconnect();
    resizeObserver.disconnect();
    removeEventListener('resize', resize);
    for (const element of surfaces.keys()) restore(element);
    delete root.dataset.glassMapBuilds;
    surfaces.clear(); cache.clear(); svg.remove();
  };
  import.meta.hot?.dispose(dispose);
  return dispose;
}
