// 顶栏：透明磨砂不加白底；首页按文字下方的实际表面选择黑/白前景。
export function mountHomeTopbarContrast(home: HTMLElement) {
  const header = home.closest('.app-main')?.querySelector<HTMLElement>('.layout-header')
  if (!header) return () => {}
  let frame = 0
  const colorAt = (x: number, y: number) => {
    for (const element of document.elementsFromPoint(x, y)) {
      if (header.contains(element)) continue
      const style = getComputedStyle(element)
      let rgb: number[]
      if (element === home) {
        // 与page.css同一渐变：白色0–20%，20–40%过渡，40%起黑色；白黑分界中心为30%。
        const rect = home.getBoundingClientRect()
        const height = style.backgroundSize.match(/^100% ([\d.]+)px$/)?.[1]
        const ratio = (y - rect.top) / (height ? Number(height) : rect.height)
        const gray = 255 * (1 - Math.min(1, Math.max(0, (ratio - .2) / .2)))
        rgb = [gray, gray, gray]
      } else {
        const values = style.backgroundColor.match(/[\d.]+/g)?.map(Number)
        if (!values || (values[3] ?? 1) < .5) continue
        rgb = values.slice(0, 3)
      }
      const linear = rgb.map(value => value / 255 <= .04045 ? value / 3294.6 : ((value / 255 + .055) / 1.055) ** 2.4)
      const luminance = linear[0]! * .2126 + linear[1]! * .7152 + linear[2]! * .0722
      return luminance > .179 ? '#000' : '#fff'
    }
    return '#000'
  }
  const update = () => {
    frame = 0
    for (const [selector, property] of [['.header-title', '--console-topbar-title-color'], ['.app-header-menu-toggle-icon', '--console-topbar-menu-color']] as const) {
      const target = header.querySelector(selector)
      if (!target) continue
      const rect = target.getBoundingClientRect()
      const color = colorAt(rect.left + rect.width / 2, rect.top + rect.height / 2)
      if (header.style.getPropertyValue(property) !== color) header.style.setProperty(property, color)
    }
  }
  // 展示信息模块：只为透明底的文字选择前景；已有深色卡片与机械图不参与。
  const pageText = '.intro h1,.intro p,.intro .eyebrow,.intro-aside>span,.detail-kind,.detail h2,.detail-summary,.project-features h3,.project-features li,.project-context h3,.project-context p,.iso-legend,footer'
  let textFrame = 0
  const updatePageText = () => {
    textFrame = 0
    const bounds = home.getBoundingClientRect()
    for (const element of home.querySelectorAll<HTMLElement>(pageText)) {
      const rect = element.getBoundingClientRect()
      const ratio = (rect.top + rect.height / 2 - bounds.top) / bounds.height
      const darkText = (1 - Math.min(1, Math.max(0, (ratio - .2) / .2))) > .46
      element.style.setProperty('--anatomy-strong', darkText ? '#242527' : '#ececef')
      element.style.setProperty('--anatomy-muted', darkText ? '#606369' : '#b9bbc1')
      element.style.color = darkText ? '#242527' : '#ececef'
      element.style.borderColor = darkText ? '#d5d5d8' : '#36363a'
    }
    schedule()
  }
  const scheduleText = () => { if (!textFrame) textFrame = requestAnimationFrame(updatePageText) }
  // 仅观察项目介绍文本；机械SVG逐帧动画不触发配色扫描。
  const observer = new MutationObserver(scheduleText)
  const panel = home.querySelector('#project-panel')
  if (panel) observer.observe(panel, { childList: true, characterData: true, subtree: true })
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
  window.addEventListener('scroll', schedule, { passive: true, capture: true })
  window.addEventListener('resize', scheduleText)
  schedule()
  scheduleText()
  return () => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(textFrame)
    observer.disconnect()
    window.removeEventListener('scroll', schedule, true)
    window.removeEventListener('resize', scheduleText)
    header.style.removeProperty('--console-topbar-title-color')
    header.style.removeProperty('--console-topbar-menu-color')
  }
}
