import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { makeMachine } from '../src/features/console-anatomy/machine.mjs'
import { renderAnatomyPage } from '../src/features/console-anatomy/page.mjs'
import { apps, projectProfiles } from '../src/features/console-anatomy/model.mjs'
import { ISO_CSS } from '../src/features/console-anatomy/kit/iso-kit.mjs'

const root = fileURLToPath(new URL('../src/features/console-anatomy/', import.meta.url))
function writeGenerated(path, content) {
  try { if (readFileSync(path, 'utf8') === content) return } catch (error) { if (error.code !== 'ENOENT') throw error }
  writeFileSync(path, content)
}
const machine = makeMachine({ audit: process.argv.includes('--audit') })
// 许可随懒加载页面一并分发，template不进入展示或交互流程。
const licenses = [readFileSync(`${root}kit/LICENSE`, 'utf8'), ...readdirSync(`${root}assets/fonts`)
  .filter(name => name.endsWith('.txt')).sort().map(name => readFileSync(`${root}assets/fonts/${name}`, 'utf8'))]
  .join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
writeGenerated(`${root}generated/page.html`, `${renderAnatomyPage(machine.svg)}\n<template id="console-anatomy-licenses">${licenses}</template>`)
writeGenerated(`${root}generated/data.json`, JSON.stringify({
  apps: apps.map(({ key, name, route }) => ({ key, name, route })),
  projectProfiles,
  geometry: machine.geometry,
}) + '\n')
// 组件绘制动画：Kit 的深色实体材质保留在 SVG，页面和图例沿用浅色。
const drawingCss = ISO_CSS.replace('.iso{', ':scope,.iso-svg{').replace(/\.iso(?=\[data-theme)/g, ':scope')
writeGenerated(`${root}generated/style.css`, readFileSync(`${root}page.css`, 'utf8')
  .replace('__KIT_CSS__', drawingCss).replaceAll("url('assets/", "url('../assets/"))
console.log(`Console homepage: ${machine.geometry.solidCount} solids; five application profiles.`)
if (process.argv.includes('--audit')) process.exitCode = machine.audit() ? 1 : 0
