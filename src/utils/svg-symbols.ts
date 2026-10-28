import source from '../reference/svg/sf-symbols.json'

/** 卡片SVG：名称来自已登记的真实库导出；不以相似图形静默替代缺失条目。 */
export type SvgSymbolName = keyof typeof source.symbols
export const svgSymbols = source.symbols
export const svgExportName = (name: SvgSymbolName) => `sf${name}`
export const svgVariant = (name: SvgSymbolName) => name.endsWith('Fill') ? '填充变体' : '默认变体'
