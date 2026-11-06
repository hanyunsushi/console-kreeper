import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const demo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(demo, '../..');
const page = path.resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) || path.join(root, 'output/design-system-preview/page'));
const target = path.join(page, 'liquid-glass-preview');
await fs.access(path.join(page, 'examples/Gallery.vue'));
// 顶栏：标准Shell自行管理材质，禁止重复挂载旧实验观察器。
if (!process.argv.includes('--remove') && (await fs.readFile(path.join(page, 'components/KreeperShell.vue'), 'utf8')).includes('mountTopbarLiquidGlass')) {
  console.log(`Standard Shell already owns Liquid Glass: ${page}`);
  process.exit(0);
}
await fs.mkdir(target, {recursive:true});
for (const file of ['live.js', 'live.css', 'preset.json']) await fs.copyFile(path.join(demo, file), path.join(target, file));
await fs.cp(path.join(demo, 'vendor'), path.join(target, 'vendor'), {recursive:true});
for (const file of ['vendor/html2canvas.mjs', 'vendor/html2canvas-LICENSE', 'preview.js', 'preview.css']) await fs.rm(path.join(target, file), {force:true});
const main = path.join(page, 'main.ts');
const marker = "\n// Liquid Glass: local showcase experiment\n";
const original = (await fs.readFile(main, 'utf8')).split(marker)[0];
if (!process.argv.includes('--remove')) {
  await fs.writeFile(main, original + marker + "import {mountLiquidGlass} from './liquid-glass-preview/live.js';\nmountLiquidGlass();\n");
  console.log(`Liquid Glass attached: ${page}`);
} else {
  await fs.writeFile(main, original);
  console.log(`Liquid Glass detached: ${page}`);
}
