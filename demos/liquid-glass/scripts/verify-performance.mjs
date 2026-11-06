import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';

// 顶栏：与给定修改前版本比较完整光学像素及滤镜依赖，避免用参数一致冒充效果一致。
const demo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) throw new Error('Usage: node verify-performance.mjs <baseline-live.js>');
const preset = JSON.parse(await fs.readFile(path.join(demo, 'preset.json'), 'utf8'));
function renderer(source) {
  const textures = [];
  const document = {
    createElement() {
      const canvas = {width:0, height:0};
      canvas.getContext = () => ({
        createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
        putImageData: image => {canvas.pixels = image.data;},
      });
      canvas.toDataURL = () => {
        textures.push({width:canvas.width, height:canvas.height, pixels:canvas.pixels});
        return `texture-${textures.length}`;
      };
      return canvas;
    },
    createElementNS(namespace, tagName) {
      return {tagName, attributes:{}, children:[],
        setAttribute(name,value) {this.attributes[name] = value;},
        getAttribute(name) {return this.attributes[name] ?? null;},
        append(...nodes) {this.children.push(...nodes);},
      };
    },
  };
  const context = vm.createContext({preset, document, Math, Uint32Array, innerHeight:816, devicePixelRatio:2});
  const definitions = source.split('export function mountLiquidGlass')[0].replace(/^import .*;\s*$/gm, '');
  vm.runInContext(`${definitions}\nglobalThis.opticalMaps = opticalMaps; globalThis.makeFilter = makeFilter;`, context);
  return {context, textures, maps:context.opticalMaps, filter:context.makeFilter};
}
const baseline = renderer(await fs.readFile(process.argv[2], 'utf8'));
const optimized = renderer(await fs.readFile(path.join(demo, 'live.js'), 'utf8'));
let bytes = 0, cases = 0;
for (const width of [1,360,390,1167,1217,1481,1920]) {
  for (const [height,viewport,dpr,slab] of [[64,816,1,true],[64,844,2,true],[65,800,3,true],[64,816,2,false]]) {
    for (const r of [baseline, optimized]) {
      r.context.innerHeight = viewport; r.context.devicePixelRatio = dpr;
      r.textures.length = 0;
    }
    const a = baseline.maps(width,height,slab ? 0 : 18,slab,preset.controls.refThickness);
    const b = optimized.maps(width,height,slab ? 0 : 18,slab,preset.controls.refThickness);
    assert.equal(a.scale,b.scale);
    for (let i=0;i<3;i++) {
      assert.deepEqual(optimized.textures[i],baseline.textures[i],`${width}×${height}, DPR${dpr}, slab${slab}, texture${i}`);
      bytes += baseline.textures[i].pixels.byteLength;
    }
    cases++;
  }
}
const before = baseline.filter('check',1217,64,'map',400,'shadow');
const after = optimized.filter('check',1217,64,'map',400,'shadow');
const pointwise = new Set(['feDisplacementMap','feColorMatrix','feBlend','feComposite','feComponentTransfer']);
let bounded = 0;
function normalize(node, stripBounds=false) {
  const attributes = {...node.attributes};
  if (stripBounds && 'width' in attributes && !['filter','feImage'].includes(node.tagName)) {
    assert(pointwise.has(node.tagName));
    for (const key of ['x','y','width','height']) delete attributes[key];
    bounded++;
  }
  return {tagName:node.tagName, attributes, children:node.children.map(child=>normalize(child,stripBounds))};
}
assert.deepEqual(normalize(after,true),normalize(before));
assert.equal(bounded,14);
function measure(r) {
  r.context.innerHeight=816; r.context.devicePixelRatio=2;
  const timings=[];
  for (let n=0;n<9;n++) {
    r.textures.length=0;
    const start=performance.now();r.maps(1217,64,0,true,preset.controls.refThickness);
    if (n>1) timings.push(performance.now()-start);
  }
  timings.sort((a,b)=>a-b);
  return {medianMs:timings[3],samplesMs:timings};
}
console.log(JSON.stringify({cases,comparedTextureBytes:bytes,texturePixels:'byte-identical',filterGraph:'unchanged except 14 pointwise output bounds',baseline:measure(baseline),optimized:measure(optimized),measurementScope:'Node math and ImageData memory only; excludes PNG encoding, browser compositor and GPU'},null,2));
