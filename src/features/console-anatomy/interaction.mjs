import {translateAlong,lineOnTop,onTop,circleRing,prepareExtrusion,solidSvg,iso} from './kit/iso-kit.mjs';
import {demonstration,fanPath,piePaths,useProjection} from './motion.mjs';
export function mountAnatomy(rootElement,{apps,geometry,projectProfiles,onNavigate}){
const abort=new AbortController();let disposed=false;
const listen=(target,type,callback)=>target.addEventListener(type,callback,{signal:abort.signal});
useProjection(iso);
const $=q=>rootElement.querySelector(q),$$=q=>[...rootElement.querySelectorAll(q)];
const escapeHtml=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const params=new URLSearchParams(),still=matchMedia('(prefers-reduced-motion: reduce)');
const keys=apps.map(a=>a.key),tabs=$$('[data-app]'),rail=$('.app-tabs'),railScroll=$('.app-tabs-scroll'),indicator=$('.route-indicator');
let active=keys.includes(params.get('app'))?params.get('app'):keys[0];
let running=!still.matches&&params.get('run')!=='0',touring=!still.matches&&params.get('tour')!=='0',visible=true,frame=0,last=0,tourClock=0;
let phase=Math.max(0,Math.min(1,params.has('phase')?(Number(params.get('phase'))||0):(still.matches?.55:.35))),direction=1,flowClock=phase;
const stage=$('.iso-stage'),root=$('[data-machine]'),nodes=new Map($$('[data-id]').map(n=>[Number(n.dataset.id),n]));
const live=new Map($$('[data-live]').map(n=>[n.dataset.live,n]));
const pulses=$$('[data-wire]').map(n=>[n,Number(n.dataset.wire.at(-1))*4]);let hovered=null;
const set=(node,name,value)=>{if(node.getAttribute(name)!==value)node.setAttribute(name,value);};
const needle=({name,x,y,r,z,angle})=>set(live.get(name),'d',lineOnTop([x,y],[x+Math.cos(angle)*r,y+Math.sin(angle)*r],z,geometry.P));
// 组件绘制动画：静态部件只初始化一次；伸缩部件保留同一组SVG节点和原几何精度。
const items=geometry.items.map((item,index)=>({...item,index,node:nodes.get(item.id),sort:item.key,
 extrusion:item.stretch?prepareExtrusion(circleRing(item.stretch.x,item.stretch.y,item.stretch.r,24),geometry.P,{convex:true,bevel:.2}):null,paths:null}));
const moving=items.filter(item=>item.stretch||item.fade||item.move.some(Boolean));
items.filter(item=>!moving.includes(item)).forEach(item=>item.node.setAttribute('transform',translateAlong(geometry.P,[0,0,0])));
const nodeGroups=Array.from({length:3},(_,i)=>$$(`[data-part="proxy.node-led${i}"], [data-part^="proxy.node-cable${i}:"]`));
const channelGroups=Array.from({length:3},(_,i)=>$$(`[data-part="gpu.upstream-io${i}"]`));
const wheelA=iso([-221,122,29],geometry.P);let needsSort=true,lastNode=-1,lastChannel=-1,lastPie='';
const compareDepth=(a,b)=>a.sort-b.sort||a.index-b.index;
let depthOrder=null,lastNeedleSelection=-1;
// 路由切换组件：单一跟随面按按钮实测，悬浮/键盘聚焦不改变真实选中。
function followTab(button){
 if(!button)return;
 const r=button.getBoundingClientRect(),outer=rail.getBoundingClientRect();
 indicator.style.width=r.width+'px';indicator.style.height=r.height+'px';indicator.style.transform=`translate(${r.left-outer.left}px,${r.top-outer.top}px)`;
}
function selectedTab(){return tabs.find(n=>n.dataset.app===active);}
function restoreIndicator(){followTab(hovered||tabs.find(n=>n===document.activeElement)||selectedTab());}
function revealTab(button){
 const b=button.getBoundingClientRect(),r=railScroll.getBoundingClientRect();
 if(b.left<r.left)railScroll.scrollLeft-=r.left-b.left+4;
 else if(b.right>r.right)railScroll.scrollLeft+=b.right-r.right+4;
}
// 展示信息模块：定位、主要功能及协作关系均由实际项目资料驱动。
function panel(){
 const p=projectProfiles[active];
 $('#detail-kind').textContent=p.kind;$('#detail-name').textContent=p.name;$('#detail-name').setAttribute('href',apps.find(a=>a.key===active).route);$('#detail-summary').textContent=p.summary;
 $('#project-purpose-title').textContent=p.purpose;$('#project-purpose-text').textContent=p.purposeText;
 $('#detail-features').innerHTML=p.features.map(f=>typeof f==='string'?`<li>${escapeHtml(f)}</li>`:`<li><strong>${escapeHtml(f.title)}</strong><span>${escapeHtml(f.text)}</span></li>`).join('');
 $('#project-context-title').textContent=p.contextTitle;$('#project-context-text').textContent=p.context;
 tabs.forEach(n=>{const selected=n.dataset.app===active;n.setAttribute('aria-selected',String(selected));n.tabIndex=selected?0:-1;});
 $('#project-panel').setAttribute('aria-labelledby','tab-'+active);
 nodes.forEach(n=>{const p=n.dataset.piece;n.toggleAttribute('data-on',p===active);n.toggleAttribute('data-dim',p!==active&&p!=='chassis');});
 $('[data-readout]').textContent=p.name+' / '+p.kind;
 stage.setAttribute('aria-label',`${p.name}，${p.kind}。自动巡览；方向键选择项目。`);
 revealTab(selectedTab());restoreIndicator();
}
function select(key,user=true){active=key;tourClock=0;panel();stage.dataset.active=active;if(user)$('#announce').textContent=projectProfiles[key].name+'，'+projectProfiles[key].kind;run();}
function place(){
 const demoState=demonstration(phase,'all',flowClock),values=demoState.s;
 moving.forEach(item=>{
  const n=item.node,value=values[item.ride]||0,sort=item.key+item.lift*value;
  if(sort!==item.sort){item.sort=sort;needsSort=true;}
  if(item.fade){const opacity=demoState.noteAlpha[Number(item.fade.at(-1))].toFixed(4);if(n.style.opacity!==String(Number(opacity)))n.style.opacity=opacity;}
  if(item.stretch){
   const r=item.stretch,h=r.h+r.travel*value;
   if(n.dataset.height!==h.toFixed(3)){
    const paths=item.extrusion(r.down?r.z-r.travel*value:r.z,h);
    if(!item.paths){
     n.innerHTML=solidSvg(paths,{tone:'hi'});
     item.paths=[['fill','.iso-fill'],['top','.iso-top'],['crease','.iso-crease'],['bevel','.iso-bevel'],['outline','.iso-edge']]
      .map(([key,selector])=>({key,node:n.querySelector(selector)})).filter(path=>path.node);
     n.querySelectorAll('.iso-shade').forEach(node=>item.paths.push({key:'shades',shade:Number(node.dataset.shade),node}));
    }else item.paths.forEach(path=>set(path.node,'d',path.shade===undefined?paths[path.key]:paths.shades[path.shade]));
    n.dataset.height=h.toFixed(3);
   }
   if(n.hasAttribute('transform'))n.removeAttribute('transform');
  }else set(n,'transform',translateAlong(geometry.P,item.move.map(v=>v*value)));
 });
 // 组件绘制动画：保留原深度排序和同深度顺序，只移动实际换位的节点。
 if(needsSort){
  if(!depthOrder||depthOrder.some((item,index)=>index>0&&compareDepth(depthOrder[index-1],item)>0)){
   depthOrder=(depthOrder??items.slice()).sort(compareDepth);let cursor=root.firstElementChild;
   depthOrder.forEach(item=>{if(item.node===cursor)cursor=cursor.nextElementSibling;else root.insertBefore(item.node,cursor);});
  }
  needsSort=false;
 }
 pulses.forEach(([n,offset])=>set(n,'stroke-dashoffset',String(-demoState.wireOffset+offset)));
 const wheelB=iso([-221,122+Math.cos(demoState.printerAngle)*6.6,29+Math.sin(demoState.printerAngle)*6.6],geometry.P);
 set(live.get('printer-wheel'),'d',`M${wheelA.join(' ')}L${wheelB.join(' ')}`);
 const count=demoState.completed+' / 5';if(live.get('ai-count').textContent!==count)live.get('ai-count').textContent=count;
 for(let i=0;i<2;i++)set(live.get('gpu-fan'+i),'d',fanPath([140,194][i],-36,18,demoState.fanAngle*(i?-.9:1),40.1,geometry.P));
 const pie=demoState.pieSweeps.join(',');if(pie!==lastPie){piePaths(demoState.pieSweeps).forEach((points,i)=>{const n=live.get('marketing-pie'+i);set(n,'d',points.length?onTop(points.map(([x,y])=>[210+x*15.3,136+y*15.3]),35.1,geometry.P)+'Z':'');n.style.opacity=demoState.pieAlpha[i].toFixed(5);});lastPie=pie;}
 if(demoState.node!==lastNode){nodeGroups.forEach((group,i)=>group.forEach(n=>n.toggleAttribute('data-working',demoState.node===i)));lastNode=demoState.node;}
 if(demoState.channel!==lastChannel){channelGroups.forEach((group,i)=>group.forEach(n=>n.toggleAttribute('data-working',demoState.channel===i)));lastChannel=demoState.channel;}

 const selected=keys.indexOf(active);
 if(selected!==lastNeedleSelection){needle({name:'host',x:-2,y:20,r:16,z:33.1,angle:Math.PI*(-.8+selected*.4)});lastNeedleSelection=selected;}
 set(stage,'data-phase',phase.toFixed(4));set(stage,'data-flow',flowClock.toFixed(4));set(stage,'data-running',String(running));set(stage,'data-active',active);set(stage,'data-touring',String(touring));
}
function tick(now){if(disposed)return;frame=0;const elapsed=last?(now-last)/1000:1/60,dt=Math.min(elapsed,1/30);last=now;
 if(running&&!still.matches){flowClock+=dt/16;phase+=direction*dt/16;if(phase>=1){phase=1;direction=-1;}if(phase<=0){phase=0;direction=1;}}
 if(touring&&!still.matches){tourClock+=elapsed;if(tourClock>=8)select(keys[(keys.indexOf(active)+1)%keys.length],false);}
 place();if(visible&&!document.hidden&&((running||touring)&&!still.matches)&&!frame)frame=requestAnimationFrame(tick);
}
function run(){if(disposed)return;if(!frame&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(tick);}}
tabs.forEach(n=>{
 listen(n,'click',()=>select(n.dataset.app));
 listen(n,'pointerenter',e=>{if(e.pointerType!=='touch'){hovered=n;followTab(n);}});
 listen(n,'focus',()=>followTab(n));
 listen(n,'keydown',e=>{let target=null;const i=keys.indexOf(n.dataset.app);
  if(['ArrowRight','ArrowDown'].includes(e.key))target=keys[(i+1)%keys.length];else if(['ArrowLeft','ArrowUp'].includes(e.key))target=keys[(i+keys.length-1)%keys.length];else if(e.key==='Home')target=keys[0];else if(e.key==='End')target=keys.at(-1);
  if(target){e.preventDefault();select(target);selectedTab().focus({preventScroll:true});}
 });
});
listen(rail,'pointerleave',()=>{hovered=null;restoreIndicator();});
listen(rail,'focusout',()=>{if(!disposed)restoreIndicator();});
const resizeObserver=new ResizeObserver(()=>restoreIndicator());resizeObserver.observe(rail);
document.fonts.ready.then(()=>{if(!disposed)restoreIndicator();});
nodes.forEach(n=>{if(keys.includes(n.dataset.piece))listen(n,'click',()=>select(n.dataset.piece));});
listen(stage,'keydown',e=>{let target=null;const i=keys.indexOf(active);
 if(['ArrowRight','ArrowDown'].includes(e.key))target=keys[(i+1)%keys.length];else if(['ArrowLeft','ArrowUp'].includes(e.key))target=keys[(i+keys.length-1)%keys.length];else if(e.key==='Home'||e.key==='Escape')target=keys[0];else if(e.key==='End')target=keys.at(-1);
 if(target){e.preventDefault();select(target);}
});
const intersectionObserver=new IntersectionObserver(es=>{visible=es.at(-1).isIntersecting;if(visible)run();else if(frame){cancelAnimationFrame(frame);frame=0;}},{rootMargin:'120px'});intersectionObserver.observe(stage);
listen(document,'visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else run();});
listen(still,'change',()=>{running=!still.matches&&params.get('run')!=='0';touring=!still.matches&&params.get('tour')!=='0';tourClock=0;panel();run();});
listen($('#detail-name'),'click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();onNavigate($('#detail-name').getAttribute('href'));
});
panel();place();run();
return ()=>{disposed=true;abort.abort();resizeObserver.disconnect();intersectionObserver.disconnect();if(frame)cancelAnimationFrame(frame);frame=0;};
}
