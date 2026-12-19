// 加载反馈：主动准备待揭示区域的实际字形，包含 display:none 的挂载区和 Lit Shadow DOM。
// 只等待本区域用到的字体；正常加载的揭示时序不变，卡住时交还给 CSS 字体回退。
export async function prepareContentFonts(roots: ParentNode[], signal?: AbortSignal): Promise<void> {
  if (!document.fonts || signal?.aborted) return
  const requests = new Map<string, Set<string>>()
  const styles = new WeakMap<Element, string>()
  const collect = (element: Element, text: string) => {
    if (!text.trim() || element.closest('script, style, template, svg')) return
    let font = styles.get(element)
    if (!font) {
      const style = getComputedStyle(element)
      font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      styles.set(element, font)
    }
    let glyphs = requests.get(font)
    if (!glyphs) {
      glyphs = new Set<string>()
      requests.set(font, glyphs)
    }
    for (const character of text) glyphs.add(character)
  }
  const visit = (root: ParentNode) => {
    // 加载反馈：单次遍历收集正文和表单字形，不为全树再分配一份节点列表。
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (node instanceof Element) {
        if (node.shadowRoot) visit(node.shadowRoot)
        if (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) {
          collect(node, node.value + node.placeholder)
        }
      } else if (node.parentElement) collect(node.parentElement, node.textContent ?? '')
    }
  }
  roots.forEach(visit)
  const ready = Promise.allSettled([...requests].map(([font, glyphs]) =>
    document.fonts.load(font, [...glyphs].join(''))))
  await waitForFontLoads(ready, signal)
}

export async function waitForFontLoads(ready: Promise<unknown>, signal?: AbortSignal, timeoutMs = 12000): Promise<void> {
  if (signal?.aborted) return
  let timer: ReturnType<typeof setTimeout> | undefined
  let cancel: () => void = () => {}
  const limit = new Promise<void>(resolve => {
    cancel = resolve
    signal?.addEventListener('abort', cancel, { once: true })
    timer = setTimeout(cancel, timeoutMs)
  })
  try { await Promise.race([ready, limit]) }
  finally { clearTimeout(timer); signal?.removeEventListener('abort', cancel) }
}
