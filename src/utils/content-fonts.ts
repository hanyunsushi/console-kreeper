// 加载反馈：主动准备待揭示区域的实际字形，包含 display:none 的挂载区和 Lit Shadow DOM。
// 只等待本区域用到的字体；下载失败允许浏览器回退，慢下载不以固定秒数提前揭示。
export async function prepareContentFonts(roots: ParentNode[], signal?: AbortSignal): Promise<void> {
  if (!document.fonts || signal?.aborted) return
  const requests = new Map<string, Set<string>>()
  const collect = (element: Element, text: string) => {
    if (!text.trim() || element.closest('script, style, template, svg')) return
    const style = getComputedStyle(element)
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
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
  if (!signal) { await ready; return }
  let cancel: () => void = () => {}
  const aborted = new Promise<void>(resolve => { cancel = resolve; signal.addEventListener('abort', cancel, { once: true }) })
  try { await Promise.race([ready, aborted]) }
  finally { signal.removeEventListener('abort', cancel) }
}
