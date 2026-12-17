import css from './authentik-topbar-style.css?raw'

// 顶栏：Authentik 的现有 Lit 控件没有统一暴露样式 parts。
// 只跟踪挂载点及导航结构的替换，不遍历正文，也不监听属性、菜单内容或滚动。
export function styleAuthentikTopbar(target: HTMLElement): () => void {
  const styles = new Map<ShadowRoot, HTMLStyleElement>()
  const observer = new MutationObserver(sync)

  function sync() {
    observer.disconnect()
    observer.observe(target, { childList: true })
    const header = target.querySelector(':scope > ak-console-header')?.shadowRoot
    const navigation = header?.querySelector('ak-nav-buttons')?.shadowRoot
    const active = new Set<ShadowRoot>()
    if (header) {
      observer.observe(header, { childList: true })
      active.add(header)
    }
    if (navigation) {
      observer.observe(navigation, { childList: true, subtree: true })
      active.add(navigation)
      for (const control of navigation.querySelectorAll('ak-user-switcher, ak-action-button')) {
        if (control.shadowRoot) active.add(control.shadowRoot)
      }
    }
    for (const [root, style] of styles) {
      if (active.has(root)) continue
      style.remove()
      styles.delete(root)
    }
    for (const root of active) {
      if (styles.has(root)) continue
      const style = document.createElement('style')
      style.textContent = css
      root.append(style)
      styles.set(root, style)
    }
  }

  sync()
  return () => {
    observer.disconnect()
    for (const style of styles.values()) style.remove()
    styles.clear()
  }
}
