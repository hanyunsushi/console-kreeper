import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'

const source=await readFile(new URL('../src/utils/topbar-liquid-glass.ts',import.meta.url),'utf8')
const preset=JSON.parse(await readFile(new URL('../src/reference/liquid-glass/preset.json',import.meta.url),'utf8'))
const fixtures=JSON.parse(await readFile(new URL('../src/reference/liquid-glass/pixel-fixtures.json',import.meta.url),'utf8'))
const compiled=ts.transpileModule(source.split('let filterSequence = 0;')[0],{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace(/^import .*;\s*$/gm,'')
function runtime(dpr,viewportHeight){
 const images=[]
 const document={
  createElement(){const canvas={};canvas.getContext=()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:image=>{canvas.pixels=image.data}});canvas.toDataURL=()=>{images.push(canvas.pixels);return `texture-${images.length}`};return canvas},
  createElementNS(namespace,tagName){return {tagName,attributes:{},children:[],setAttribute(name,value){this.attributes[name]=String(value)},getAttribute(name){return this.attributes[name]??null},append(...nodes){this.children.push(...nodes)}}},
 }
 return {...runInNewContext(`${compiled}\n;({opticalMaps,makeFilter,updateSamplingBounds})`,{preset,document,innerHeight:viewportHeight,devicePixelRatio:dpr}),images}
}

test('topbar optics retain the original full-resolution golden RGBA maps and zero horizontal displacement',()=>{
 for(const c of fixtures.cases){
  const r=runtime(c.dpr,c.viewportHeight);r.opticalMaps(c.width,c.height,0,true,preset.controls.refThickness)
  const hash=createHash('sha256')
  for(const image of r.images){assert.equal(image.length,c.width*c.height*4);hash.update(image)}
  assert.equal(hash.digest('hex'),c.rgbaSHA256)
  for(let i=0;i<r.images[0].length;i+=4)assert.equal(r.images[0][i],128)
 }
})

test('topbar bounds preserve vertical sampling, RGB dispersion and the complete horizontal blur halo after resize',()=>{
 for(const dpr of [.5,1,2,3]){
  const r=runtime(dpr,844),f=r.makeFilter('fixture',1217,64,'map',400,'shadow')
  assert.equal(f.attributes.x,'-100%');assert.equal(f.attributes.width,'300%')
  for(const [width,height] of [[1217,64],[390,64],[1192,65]]){
   r.updateSamplingBounds(f,width,height)
   for(const n of f.children.filter(n=>['blurred','shadowed-background'].includes(n.attributes.result))){
    const halo=Number(n.attributes.width)/2-width/2
    assert.ok(halo>=32&&halo>=preset.controls.blurRadius/dpr)
    assert.equal(Number(n.attributes.x),-halo)
    assert.equal(Number(n.attributes.y),-height)
    assert.equal(Number(n.attributes.height),height*3)
   }
  }
  const displacements=f.children.filter(n=>n.tagName==='feDisplacementMap')
  assert.equal(displacements.length,3)
  assert.deepEqual(displacements.map(n=>Number(n.attributes.scale)),[400*(1+.02*preset.controls.refDispersion),400,400*(1-.02*preset.controls.refDispersion)])
  assert.equal(Number(f.children.find(n=>n.tagName==='feGaussianBlur').attributes.stdDeviation),preset.controls.blurRadius/(3*dpr))
 }
})
