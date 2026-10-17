import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const outputDir = path.join(root, '.frontend-index')
const routeSource = fs.readFileSync(path.join(root, 'src/router/index.ts'), 'utf8')
const projectSource = fs.readFileSync(path.join(root, 'src/apps/projects.ts'), 'utf8')
fs.mkdirSync(outputDir, { recursive: true })
fs.writeFileSync(path.join(outputDir, 'route-map.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  routes: [...routeSource.matchAll(/path:\s*['"]([^'"]+)['"]/g)].map(match => match[1]),
  projects: [...projectSource.matchAll(/key:\s*['"](kreeproxy|kreepai)['"]/g)].map(match => match[1]),
}, null, 2) + '\n')
console.log(`wrote ${path.relative(root, path.join(outputDir, 'route-map.json'))}`)
