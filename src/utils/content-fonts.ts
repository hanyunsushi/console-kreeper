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
    const glyphs = requests.get(font) ?? new Set<string>()
    for (const character of text) glyphs.add(character)
    requests.set(font, glyphs)
  }
  const visit = (root: ParentNode) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (node.parentElement) collect(node.parentElement, node.textContent ?? '')
    }
    for (const element of root.querySelectorAll('*')) {
      if (element.shadowRoot) visit(element.shadowRoot)
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        collect(element, element.value + element.placeholder)
      }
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
