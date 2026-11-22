import pageUrl from './generated/page.html?url&no-inline'

let markup: Promise<string> | undefined

// Keep the original SVG/HTML bytes out of the executable route chunk. Load once
// per tab and let a failed request be retried without poisoning subsequent visits.
export function loadHomeMarkup() {
  return markup ??= fetch(pageUrl, { credentials: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(20000) })
    .then(async response => {
      if (!response.ok) throw new Error('首页图文资源暂时无法加载')
      const source = await response.text()
      if (!source.startsWith('<div class="page">')) throw new Error('首页图文资源未就绪')
      return source
    }).catch(error => { markup = undefined; throw error })
}
