// 侧边栏 / 卡片SVG：悬停与聚焦仅变色；真实选中状态切换Fill，保持图形尺寸。
import React from 'react'
import {svgSymbols,svgExportName,svgVariant,type SvgSymbolName} from '../utils/svg-symbols'
export function SidebarSymbol({name,selectedName,active,open,expandable,reduce}:{name:SvgSymbolName;selectedName?:SvgSymbolName;active:boolean;open:boolean;expandable:boolean;reduce:boolean}){
 const selected=expandable?open:active,current=selected&&selectedName?selectedName:name
 const symbol=svgSymbols[current]
 return <span className="sidebar-symbol" data-library="SF Symbols" data-weight="Regular" data-symbol={current} data-symbol-state={selected?'selected':'rest'} data-motion-reduced={reduce} aria-hidden="true">
  <svg className="sidebar-symbol-svg" viewBox={symbol.viewBox} preserveAspectRatio="xMidYMid meet" fill="currentColor" stroke="none" data-export={svgExportName(current)} data-variant={svgVariant(current)} data-icon-library="SF Symbols" data-icon-export={svgExportName(current)} data-icon-weight="Regular" data-icon-variant={selected&&selectedName?'filled':'outline'} focusable="false">{symbol.paths.map((path,index)=><path {...path} key={index} fill="currentColor"/>)}</svg>
 </span>
}
