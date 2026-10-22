import { h } from 'vue'
import type { MenuOption } from 'naive-ui'

// 侧边栏 / 卡片SVG：运行时与快照共用同一白名单，保留静态路径且不执行脚本或外部资源。
export function normalizeNavigationSvg(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 32768 || typeof DOMParser === 'undefined') return
  const source = /<svg\b[^>]*\bxmlns=/.test(value)
    ? value
    : value.replace(/^<svg(?=[\s>])/, '<svg xmlns="http://www.w3.org/2000/svg"')
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  if (svg.localName !== 'svg' || svg.namespaceURI !== 'http://www.w3.org/2000/svg') return
  const tags = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'title'])
  const attributes = new Set(['xmlns', 'viewBox', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity', 'd', 'points', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'transform'])
  for (const node of [svg, ...svg.querySelectorAll('*')]) {
    if (!tags.has(node.localName)) { node.remove(); continue }
    for (const attr of [...node.attributes]) {
      if (!attributes.has(attr.name) || /url\s*\(|javascript:|data:/i.test(attr.value)) node.removeAttribute(attr.name)
    }
  }
  svg.setAttribute('aria-hidden', 'true')
  return svg.outerHTML
}

export function navigationSvgIcon(value: unknown): MenuOption['icon'] | undefined {
  const svg = normalizeNavigationSvg(value)
  if (!svg) return
  return () => h('span', { class: 'console-navigation-svg-icon', innerHTML: svg })
}
