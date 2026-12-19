import { h } from 'vue'
import type { MenuOption } from 'naive-ui'

const tags = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'title'])
const attributes = new Set(['xmlns', 'viewBox', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity', 'd', 'points', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'transform'])
const icons = new Map<string, string>()

// 侧边栏 / 卡片SVG：运行时与快照共用同一白名单，保留静态路径且不执行脚本或外部资源。
export function normalizeNavigationSvg(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 32768 || typeof DOMParser === 'undefined') return
  const cached = icons.get(value)
  if (cached !== undefined) return cached
  const source = /<svg\b[^>]*\bxmlns=/.test(value)
    ? value
    : value.replace(/^<svg(?=[\s>])/, '<svg xmlns="http://www.w3.org/2000/svg"')
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  if (svg.localName !== 'svg' || svg.namespaceURI !== 'http://www.w3.org/2000/svg') return
  for (const node of [svg, ...svg.querySelectorAll('*')]) {
    if (!tags.has(node.localName)) { node.remove(); continue }
    for (const attr of [...node.attributes]) {
      if (!attributes.has(attr.name) || /url\s*\(|javascript:|data:/i.test(attr.value)) node.removeAttribute(attr.name)
    }
  }
  svg.setAttribute('aria-hidden', 'true')
  const result = svg.outerHTML
  // 侧边栏：只复用已过滤的静态图标，限制条目数和单项长度，不缓存组件或会话。
  if (value.length <= 8192 && result.length <= 8192) {
    if (icons.size >= 128) icons.delete(icons.keys().next().value!)
    icons.set(value, result)
  }
  return result
}

export function navigationSvgIcon(value: unknown): MenuOption['icon'] | undefined {
  const svg = normalizeNavigationSvg(value)
  if (!svg) return
  return () => h('span', { class: 'console-navigation-svg-icon', innerHTML: svg })
}

// 品牌标识：受限PNG数据以正圆无内距满铺，不扩展SVG脚本或外部资源白名单。
export function normalizeNavigationImage(value: unknown): string | undefined {
  return typeof value === 'string' && value.length <= 32768 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(value) ? value : undefined
}
export function navigationImageIcon(value: unknown): MenuOption['icon'] | undefined {
  const src = normalizeNavigationImage(value)
  return src ? () => h('img', { class: 'console-navigation-image-icon', src, alt: '', width: 16, height: 16, style: 'display:block;width:16px;height:16px;object-fit:cover;border-radius:50%;padding:0', 'aria-hidden': 'true' }) : undefined
}
