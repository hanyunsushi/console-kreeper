import { svgSymbols, type SvgSymbolName } from './svg-symbols'

// 卡片SVG：界面功能统一Apple SF Symbols真实默认/Fill配对，字重Regular；不静默回退。
export const interfaceSymbols = {
  overview: { name: 'ChartLineUptrendXyaxisCircle', filledName: 'ChartLineUptrendXyaxisCircleFill' },
  proxy: { name: 'LockShield', filledName: 'LockShieldFill' },
  ai: { name: 'BrainHeadProfile', filledName: 'BrainHeadProfileFill' },
  marketing: { name: 'ChartLineTextClipboard', filledName: 'ChartLineTextClipboardFill' },
  control: { name: 'GridCircle', filledName: 'GridCircleFill' },
  explorer: { name: 'RectangleStack', filledName: 'RectangleStackFill' },
  data: { name: 'ListBulletRectangle', filledName: 'ListBulletRectangleFill' },
  settings: { name: 'Gearshape', filledName: 'GearshapeFill' },
  document: { name: 'TextDocument', filledName: 'TextDocumentFill' },
  money: { name: 'DollarsignCircle', filledName: 'DollarsignCircleFill' },
  inventory: { name: 'GaugeWithNeedle', filledName: 'GaugeWithNeedleFill' },
  receipts: { name: 'Banknote', filledName: 'BanknoteFill' },
  source: { name: 'Externaldrive', filledName: 'ExternaldriveFill' },
  information: { name: 'TextBubble', filledName: 'TextBubbleFill' },
  search: { name: 'MagnifyingglassCircle', filledName: 'MagnifyingglassCircleFill' },
  success: { name: 'CheckmarkShield', filledName: 'CheckmarkShieldFill' },
  warning: { name: 'CircleBadgeExclamationmark', filledName: 'CircleBadgeExclamationmarkFill' },
  refresh: { name: 'ArrowClockwiseCircle', filledName: 'ArrowClockwiseCircleFill' },
  account: { name: 'PersonCropCircle', filledName: 'PersonCropCircleFill' },
  menu: { name: 'Line3HorizontalCircle', filledName: 'Line3HorizontalCircleFill' },
  back: { name: 'ChevronLeftCircle', filledName: 'ChevronLeftCircleFill' },
  expand: { name: 'ChevronDownCircle', filledName: 'ChevronDownCircleFill' },
  forward: { name: 'ChevronRightCircle', filledName: 'ChevronRightCircleFill' },
  date: { name: 'CalendarCircle', filledName: 'CalendarCircleFill' },
  dictionary: { name: 'BookClosed', filledName: 'BookClosedFill' },
  close: { name: 'XmarkCircle', filledName: 'XmarkCircleFill' },
  home: { name: 'House', filledName: 'HouseFill' },
} as const satisfies Record<string, { name: SvgSymbolName; filledName: SvgSymbolName }>
export type InterfaceSymbolName = keyof typeof interfaceSymbols
export function resolveInterfaceSymbol(name: InterfaceSymbolName, filled = false) {
  const pair = interfaceSymbols[name]
  const symbolName = filled ? pair.filledName : pair.name
  return { name: symbolName, symbol: svgSymbols[symbolName] }
}
