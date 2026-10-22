// 品牌标识 / 加载反馈：只等待品牌文字字形，不阻塞路由、Logo和原菜单准备。
export async function prepareBrandFonts(): Promise<void> {
  if (!document.fonts) return
  document.documentElement.classList.add('console-brand-fonts-pending')
  try {
    await Promise.allSettled([
      document.fonts.load('500 16px "Console Brand Heading"', 'Kreeper Console'),
      document.fonts.load('400 12px "Console Brand Caption"', '服务控制台'),
      document.fonts.load('400 10px "Console Brand UI"', '0123456789.v-'),
    ])
  } finally {
    document.documentElement.classList.remove('console-brand-fonts-pending')
  }
}
