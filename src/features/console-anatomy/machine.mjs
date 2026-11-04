import * as k from './kit/iso-kit.mjs';
import * as G from './kit/lathe.mjs';
import * as A from './kit/audit.mjs';
import {tubePieces,tubeSvg} from './kit/tube.mjs';
import {machineState,machineFrames,demo,fanPath,piePaths,useProjection} from './motion.mjs';

export function makeMachine({audit=false}={}){
 useProjection(k.iso);
 const W=1200,H=830,base={x:-254,y:-157,w:508,d:340,r:15};
 const P=k.fitProjection(k.boxCorners(base,-8,151),W,H,{pad:35,azimuth:49,elevation:36});
 const R=A.recorder(P),V=A.cameraBasis(P).V;let seq=0;
 const L=(d,tone='lo',opts={})=>k.lineSvg(d,{tone,...opts});
 const at=p=>k.iso(p,P);
 function put(piece,name,ref,svg,shape,{move=[0,0,0],ride,bias=0}={}){
  const item=R.put({piece,name,at:ref,svg,move,ride,bias,shapes:shape?[R.solid(shape)]:[]});item.id=seq++;return item;
 }
 function slab(piece,name,p,z,h,{tone='mid',inner='',owner=piece,...motion}={}){
  return put(piece,name,[p.x+p.w/2,p.y+p.d/2,z+h/2],k.solidSvg(k.slabOf(p,z,h,P,6,.6),{tone,inner}),A.slab(p,z,h,{name,owner},6),motion);
 }
 function cyl(piece,name,x,y,r,z,h,{tone='mid',inner='',owner=piece,...motion}={}){
  return put(piece,name,[x,y,z+h/2],k.solidSvg(k.cylinder(x,y,r,z,h,P,60,.5),{tone,inner}),A.cylinder(x,y,r,z,h,{name,owner}),motion);
 }
 function turned(piece,name,o,axis,s0,s1,r,{tone='mid',inner='',owner=piece,...motion}={}){
  const F=G.frameAlong(o,axis);
  return put(piece,name,G.add3(o,G.mul3(axis,(s0+s1)/2)),k.solidSvg(G.disc(s0,s1,r,F,P,{steps:60}),{tone,inner}),A.disc(F,s0,s1,r,{name,owner}),motion);
 }
 function rod(piece,name,x,y,r,z,h,travel,ride){
  const F=G.frameAlong([x,y,z],[0,0,1]);
  const item=put(piece,name,[x,y,z+h/2],k.solidSvg(k.cylinder(x,y,r,z,h,P,24,.2),{tone:'hi'}),A.slide(F,0,h,r,{name,owner:piece}),{move:[0,0,travel],ride});
  item.stretch={x,y,r,z,h,travel};return item;
 }
 function ring(piece,name,x,y,r0,r1,z,h,{tone='mid',inner='',...motion}={}){
  const F=G.frameAlong([x,y,z],[0,0,1]);
  return put(piece,name,[x,y,z+h/2],k.solidSvg(G.ringBand(0,h,r0,r1,F,P,{steps:72,hole:[h,r0]}),{tone,inner,className:'cut-ring'}),A.ring(F,0,h,r0,r1,{name,owner:piece}),motion);
 }
 function bolts(p,z,inset=5){return k.corners(p,inset).map(([x,y])=>L(k.ring(x,y,1.3,z,P,14),'mid')+k.dotsSvg([at([x,y,z])],{size:.5,tone:'hi'})).join('');}
 const seam=(p,z)=>L(k.sideSeam(p,z,P,6),'faint');
 const topRing=(x,y,r,z,t='mid')=>L(k.ring(x,y,r,z,P,60),t);
 function radial(x,y,r,z,n=40){const t=k.radialTicks(x,y,r,n,5,z,[2,4],P);return L(t.minor,'lo')+L(t.major,'mid');}
 function pointer(name,x,y,r,z){return `<path data-live="${name}" class="iso-line" data-tone="hi" data-free="end" d="${k.lineOnTop([x,y],[x+r*.6,y-r*.6],z,P)}" style="stroke-width:1.3"/>`;}
 function wheelInner(x,y,r,z,n=8){return topRing(x,y,r-1.5,z)+radial(x,y,r-1.5,z,32)+Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return L(k.lineOnTop([x+Math.cos(a)*3,y+Math.sin(a)*3],[x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2)],z,P),'lo')}).join('')+topRing(x,y,3,z);}
 function tube(piece,name,controls,r=1.7,{tone='mid',owner=name,limp=false}={}){
  const line=G.fillet(controls,7,10,{P,tube:r});
  R.route(name,line,r,{piece,owner,limp});
  tubePieces(line,r,P,{maxLength:22,spacing:1.6,caps:true}).forEach((part,i)=>{
   let markup=tubeSvg(part,{tone});
   if(name.startsWith('proxy.node-cable')){
    const id=`wire-core-${name.replaceAll('.','-')}-${i}`,d=k.pathOf(line.map(at));
    const core=`<defs><clipPath id="${id}"><path d="${part.body}"/></clipPath></defs><g clip-path="url(#${id})"><path class="wire-core" d="${d}"/><path class="wire-pulse" data-wire="${name}" d="${d}"/></g>`;
    markup=markup.replace('<path class="iso-line tb-edge"',core+'<path class="iso-line tb-edge"');
   }
   const item=put(piece,`${name}:${i}`,part.mid,markup,A.tube(part.points,part.radii,{name:`${name}:${i}`,owner}));item.route=name;item.chunk=i;
  });return line;
 }

 // 组件绘制动画 / 展示信息模块：单一机床床身、门架及中央选路器。
 k.corners(base,22).forEach(([x,y],i)=>slab('chassis',`stand.foot${i}`,{x:x-12,y:y-9,w:24,d:18,r:4},-8,8,{tone:'lo'}));
 slab('chassis','stand.bed',base,0,7,{inner:L(k.planOutline(k.insetPlan(base,6),7,P,6),'faint')+bolts(base,7,12)});
 for(const x of [-242,230]){
  slab('host',`frame.foot${x}`,{x:x-5,y:-149,w:22,d:30,r:3},7,5,{inner:bolts({x:x-5,y:-149,w:22,d:30,r:3},12,4)});
  const p={x,y:-145,w:12,d:22,r:2};slab('host',`frame.column${x}`,p,12,120,{inner:seam(p,120)});
 }
 const beam={x:-242,y:-145,w:484,d:22,r:3};
 slab('host','frame.header',beam,132,13,{tone:'hi',inner:bolts(beam,145,5)+L(k.planOutline({x:-218,y:-140,w:436,d:12,r:1.5},145,P,5),'lo')});
 const label={x:-57,y:-143,w:114,d:18,r:1};
 slab('host','frame.nameplate',label,145,.8,{inner:k.faceTextSvg(k.topMatrix([0,-131],145.8,P,'x'),'KREEPER  /  CONSOLE',{size:3.8,tone:'hi',anchor:'middle'})});
 const hostBody={x:-36,y:3,w:68,d:35,r:5};
 slab('host','selector.plinth',{x:-43,y:-3,w:82,d:47,r:6},7,5,{inner:bolts({x:-43,y:-3,w:82,d:47,r:6},12,5)});
 slab('host','selector.manifold',hostBody,12,13,{inner:seam(hostBody,22)});
 cyl('host','selector.bearing',-2,20,24,25,6,{inner:topRing(-2,20,21,31)});
 cyl('host','selector.dial',-2,20,22,31,2,{tone:'hi',inner:topRing(-2,20,20,33)+radial(-2,20,20,33,40)+pointer('host',-2,20,16,33.1)});
 for(let i=0;i<5;i++){const t=Math.PI*(-.8+i*.4);cyl('host',`selector.contact${i}`,-2+Math.cos(t)*18,20+Math.sin(t)*18,1.25,33,1,{tone:'hi'});}
 cyl('host','selector.hub',-2,20,3.2,33,3,{tone:'hi'});
 tube('host','host.spine',[[-2,3,18],[-2,-30,18],[66,-30,18],[66,-134,18],[66,-134,132]],2.3);


 // Kreeproxy：节点接线、订阅清单、监控端口；线路是电气链路而非流体。
 const proxyDeck={x:-226,y:-115,w:120,d:128,r:7};
 slab('kreeproxy','proxy.deck',proxyDeck,7,6,{inner:bolts(proxyDeck,13,6)});
 const patch={x:-222,y:-111,w:112,d:12,r:2};
 slab('kreeproxy','proxy.patch-panel',patch,13,68,{tone:'hi',inner:seam(patch,74)+bolts(patch,81,4)});
 for(const [i,x] of [-204,-168,-132].entries()){
  for(const z of [36,59]){
   turned('kreeproxy',`proxy.port.${i}.${z}`,[x,-99,z],[0,1,0],0,3,5,{tone:'hi',inner:L(G.circleOf(G.frameAlong([x,-99,z],[0,1,0]),3,2.5,P,30),'lo')});
  }
  const np={x:x-12,y:-27,w:24,d:27,r:2};
  slab('kreeproxy',`proxy.node${i}`,np,13,19,{inner:seam(np,27)});
  slab('kreeproxy',`proxy.node-lid${i}`,np,32,2,{tone:'hi',inner:bolts(np,34,3)+Array.from({length:3},(_,j)=>L(k.planOutline({x:x-7,y:-20+j*5,w:14,d:1.4,r:.7},34,P,5),'lo')).join('')});
  cyl('kreeproxy',`proxy.node-led${i}`,x,-6,2,34,1,{tone:'hi'});
  tube('kreeproxy',`proxy.node-cable${i}`,[[x,-96,59],[x,-77,59],[x,-55,25],[x,-27,25]],1.8,{owner:`proxy.node-cable${i}`});
 }
 slab('kreeproxy','proxy.route-rail',{x:-213,y:-110,w:90,d:6,r:1},81,3,{tone:'hi'});
 slab('kreeproxy','proxy.route-selector',{x:-211,y:-112,w:14,d:10,r:1},84,5,{tone:'hi',move:[72,0,0],ride:'node',inner:bolts({x:-211,y:-112,w:14,d:10,r:1},89,3)});
 const sub={x:-224,y:-76,w:18,d:34,r:1};
 slab('kreeproxy','proxy.subscription-tray',sub,13,4);
 slab('kreeproxy','proxy.subscription-sheet',sub,17,.7,{tone:'hi',inner:Array.from({length:5},(_,i)=>L(k.lineOnTop([-221,-71+i*5],[-209,-71+i*5],17.7,P),'lo',{free:'both'})).join('')});
 slab('kreeproxy','proxy.subscription-clip',{x:-222,y:-77,w:14,d:3,r:.6},17.7,1.5);
 slab('kreeproxy','proxy.control-socket',{x:-116,y:-81,w:6,d:12,r:1},13,12);

 // Kreepai：显卡式电路板、可见芯片、双散热风扇、请求队列与上游I/O。
 const aiDeck={x:98,y:-113,w:139,d:139,r:7};
 slab('kreepai','ai.deck',aiDeck,7,6,{inner:bolts(aiDeck,13,6)});
 for(const [x,y] of [[112,-99],[222,-99],[112,11],[222,11]])cyl('kreepai',`gpu.standoff.${x}.${y}`,x,y,3,13,9,{tone:'hi'});
 let traces='';
 for(let i=0;i<3;i++)traces+=L(k.onTop([[124+i*40,-102],[124+i*40,-96],[160+i*6,-96],[160+i*6,-87]],24,P),'lo');
 for(let i=0;i<5;i++)traces+=L(k.onTop([[113.5+i*7,-84],[113.5+i*7,-72],[148,-72],[148,-83+i*2]],24,P),'faint');
 slab('kreepai','gpu.pcb',{x:105,y:-106,w:124,d:124,r:2},22,2,{tone:'mid',inner:traces+bolts({x:105,y:-106,w:124,d:124,r:2},24,7)});
 slab('kreepai','gpu.io-bracket',{x:105,y:-110,w:124,d:4,r:1},13,23,{tone:'hi'});
 for(let i=0;i<3;i++){
  const port={x:114+i*40,y:-106,w:20,d:8,r:.8};
  slab('kreepai',`gpu.upstream-io${i}`,port,24,9,{tone:'hi',inner:L(k.planOutline({x:port.x+3,y:-104,w:14,d:4,r:.5},33,P,5),'lo')});
 }
 for(let i=0;i<5;i++)slab('kreepai',`gpu.request-register${i}`,{x:111+i*7,y:-90,w:5,d:12,r:.5},24,3,{tone:'hi'});
 const chip={x:151,y:-90,w:32,d:22,r:1.2};
 slab('kreepai','gpu.scheduler-chip',chip,24,4,{tone:'hi',inner:bolts(chip,28,3)});
 slab('kreepai','gpu.silicon-die',{x:157,y:-87,w:20,d:16,r:.6},28,3,{tone:'hi',inner:L(k.planOutline({x:159,y:-85,w:16,d:12,r:.2},31,P,4),'lo')});
 for(let j=0;j<4;j++)for(const x of [147,183])slab('kreepai',`gpu.chip-pin${x}.${j}`,{x,y:-87+j*4,w:4,d:2,r:.2},24,1.8,{tone:'hi'});
 slab('kreepai','gpu.heatsink-base',{x:111,y:-67,w:112,d:61,r:2},24,4);
 for(let j=0;j<9;j++)slab('kreepai',`gpu.cooling-fin${j}`,{x:114+j*12.5,y:-63,w:2.5,d:53,r:.35},28,9,{tone:'hi'});
 for(const [i,x] of [140,194].entries()){
  cyl('kreepai',`gpu.fan-rotor${i}`,x,-36,19.6,37,3,{tone:'mid',inner:`<path class="fan-blades" data-live="gpu-fan${i}" d="${fanPath(x,-36,18,0,40.1,P)}"/>`});
  const facing=Math.atan2(V[1],V[0]);
  for(let half=0;half<2;half++){
   const a=facing-Math.PI/2+half*Math.PI;
   const arc=(r,reverse=false)=>Array.from({length:49},(_,j)=>{const t=a+(reverse?48-j:j)/48*Math.PI;return[x+Math.cos(t)*r,-36+Math.sin(t)*r]});
   const polygon=[...arc(23),...arc(20.8,true)];
   put('kreepai',`gpu.fan-shroud${i}.${half}`,[x,-36,39.5],k.solidSvg(k.extrude(polygon,37,5,P,{convex:false}),{tone:'hi'}),A.extruded(polygon,37,5,{name:`gpu.fan-shroud${i}.${half}`,owner:'kreepai'}));
  }
  cyl('kreepai',`gpu.fan-hub${i}`,x,-36,4.2,40,3,{tone:'hi',inner:topRing(x,-36,2.3,43)});
 }
 slab('kreepai','gpu.pcie-edge',{x:111,y:9,w:112,d:6,r:.4},24,1,{tone:'hi'});
 for(let j=0;j<13;j++)slab('kreepai',`gpu.bus-contact${j}`,{x:113+j*8,y:10,w:4,d:4,r:.2},25,.7,{tone:'hi'});
 const counter={x:194,y:-91,w:29,d:16,r:1};
 slab('kreepai','gpu.usage-register',counter,24,3,{tone:'hi',inner:L(k.planOutline({x:197,y:-88,w:23,d:10,r:.5},27,P,4),'lo')+k.faceTextSvg(k.topMatrix([208.5,-79.5],27.1,P,'x'),'0 / 5',{size:4,tone:'hi',anchor:'middle'}).replace('<text ','<text data-live="ai-count" ')});
 slab('kreepai','ai.control-socket',{x:98,y:-57,w:7,d:12,r:1},13,12);

 // OpenStock：真实金融图形决定轮廓——蜡烛、时间游标、纸带与三类资产分仓。
 const stockDeck={x:-225,y:48,w:140,d:115,r:8};
 slab('openstock','stock.deck',stockDeck,7,6,{inner:bolts(stockDeck,13,7)});
 const board={x:-218,y:59,w:119,d:8,r:2};let chartGrid='';
 for(const z of [34,56,78])chartGrid+=L(k.pathOf([at([-216,67,z]),at([-101,67,z])]),'faint');
 for(let j=0;j<9;j++)chartGrid+=L(k.pathOf([at([-211+j*13,67,13]),at([-211+j*13,67,102])]),'faint');
 slab('openstock','stock.market-board',board,13,89,{tone:'hi',inner:chartGrid+seam(board,98)});
 for(const x of [-218,-101])slab('openstock',`stock.chart-frame${x}`,{x,y:67,w:2,d:2,r:.3},13,89,{tone:'hi'});
 const candles=demo.candles;
 candles.forEach(([open,close,low,high],i)=>{
  const x=-211+i*14,z0=Math.min(open,close),z1=Math.max(open,close),cp={x:x-3.6,y:67,w:7.2,d:3.5,r:.25};
  slab('openstock',`stock.candle${i}`,cp,z0,z1-z0,{tone:close>=open?'hi':'mid',move:[0,0,4],ride:`candle${i}`});
  rod('openstock',`stock.wick-low${i}`,x,68.75,.55,low,z0-low,4,`candle${i}`);
  const F=G.frameAlong([x,68.75,high],[0,0,-1]);
  const wick=put('openstock',`stock.wick-high${i}`,[x,68.75,(z1+high)/2],k.solidSvg(k.cylinder(x,68.75,.55,z1,high-z1,P,24,.1),{tone:'hi'}),A.slide(F,0,high-z1,.55,{name:`stock.wick-high${i}`,owner:'openstock'}),{move:[0,0,4],ride:`candle${i}`});
  wick.stretch={x,y:68.75,r:.55,z:z1,h:high-z1,travel:-4,down:true};
 });
 slab('openstock','stock.time-rail',{x:-218,y:59,w:119,d:8,r:1},102,3,{tone:'hi'});
 slab('openstock','stock.time-cursor',{x:-215.5,y:57,w:9,d:12,r:1},105,5,{tone:'hi',move:[98,0,0],ride:'market',inner:topRing(-211,63,1.3,110)});
 // 用户指定的印钞机造型：双通道纸张由进纸罩、上下辊送入收钞托。
 const press={x:-221,y:90,w:110,d:73,r:3};
 slab('openstock','printer.bed',press,13,3,{inner:bolts(press,16,4)});
 slab('openstock','printer.infeed',{x:-209,y:90,w:88,d:25,r:1},16,13.6);
 for(let i=0;i<3;i++)slab('openstock',`printer.blank-paper${i}`,{x:-206,y:92,w:82,d:7,r:.5},29.6+i*.4,.4,{tone:'hi'});
 for(const x of [-215,-120])slab('openstock',`printer.feed-post${x}`,{x,y:99,w:5,d:9,r:.8},16,18);
 slab('openstock','printer.feed-hood',{x:-210,y:99,w:90,d:9,r:1},30,4,{tone:'hi',inner:bolts({x:-210,y:99,w:90,d:9,r:1},34,3)});
 for(const x of [-219,-120])slab('openstock',`printer.roller-bearing${x}`,{x,y:114,w:9,d:16,r:1.5},16,26,{inner:seam({x,y:114,w:9,d:16,r:1.5},38)});
 turned('openstock','printer.lower-roll',[-210,122,24],[1,0,0],0,90,5.6,{tone:'hi'});
 turned('openstock','printer.upper-roll',[-210,122,35.6],[1,0,0],0,90,5.6,{tone:'hi'});
 turned('openstock','printer.drive-shaft',[-221,122,29],[1,0,0],0,2,2.2,{tone:'hi'});
 turned('openstock','printer.drive-wheel',[-225,122,29],[1,0,0],0,4,8,{tone:'hi',inner:L(G.circleOf(G.frameAlong([-225,122,29],[1,0,0]),4,6.6,P,48),'lo')+`<path class="iso-line" data-live="printer-wheel" data-tone="hi" data-free="end" d="${k.pathOf([at([-221,122,29]),at([-221,128,29])])}"/>`});
 slab('openstock','printer.outfeed-tray',{x:-209,y:133,w:88,d:30,r:1},16,11.8,{inner:seam({x:-209,y:133,w:88,d:30,r:1},25)});
 function noteInk(x,y,z){
  const seal=Array.from({length:65},(_,j)=>{const t=j/64*Math.PI*2;return[x+18+Math.cos(t)*6,y+9+Math.sin(t)*4]});
  const rosette=Array.from({length:97},(_,j)=>{const t=j/96*Math.PI*2,r=1+Math.sin(t*12)*.13;return[x+18+Math.cos(t)*5*r,y+9+Math.sin(t)*3.1*r]});
  return L(k.planOutline({x:x+1.8,y:y+1.6,w:32.4,d:14.8,r:1.3},z,P,8),'mid')+L(k.onTop(seal,z,P),'lo')+L(k.onTop(rosette,z,P),'lo')+[-1,1].map(sign=>topRing(x+18+sign*13,y+9,1.6,z,'mid')).join('');
 }
 for(const [i,x] of [-205,-162].entries()){
  for(let j=0;j<3;j++)slab('openstock',`printer.collected-note${i}.${j}`,{x:x-2,y:133,w:40,d:29,r:.8},27.8+j*.6,.6,{tone:'hi',inner:j===2?noteInk(x,144,29.6):''});
  const note=slab('openstock',`printer.moving-note${i}`,{x,y:100,w:36,d:18,r:.8},29.6,.4,{tone:'hi',inner:noteInk(x,100,30),move:[0,44,0],ride:`note${i}`});
  note.fade=`note${i}`;
 }
 slab('openstock','stock.control-socket',{x:-91,y:88,w:6,d:12,r:1},13,12);

 // 营销：底表、实绩/目标比较与销控格；不把“浏览数据”画成生产销售。
 const mDeck={x:78,y:54,w:151,d:109,r:8};
 slab('marketing','marketing.deck',mDeck,7,6,{inner:bolts(mDeck,13,6)});
 const ledger={x:89,y:67,w:43,d:44,r:1};
 slab('marketing','marketing.source-tray',ledger,13,3);
 for(let i=0;i<3;i++)slab('marketing',`marketing.source-sheet${i}`,{...ledger,x:ledger.x+i,y:ledger.y+i,w:ledger.w-i*2,d:ledger.d-i*2},16+i*.7,.7,{tone:'hi',inner:i===2?Array.from({length:5},(_,j)=>L(k.lineOnTop([93,77+j*6],[128,77+j*6],18.1,P),'lo',{free:'both'})).join(''):''});
 slab('marketing','marketing.ledger-clip',{x:99,y:68,w:23,d:4,r:1},18.1,2);
 slab('marketing','marketing.comparator-base',{x:147,y:66,w:75,d:38,r:3},13,7,{inner:bolts({x:147,y:66,w:75,d:38,r:3},20,4)});
 for(let i=0;i<3;i++){
  const x=155+i*23;
  slab('marketing',`marketing.target-ruler${i}`,{x,y:73,w:4,d:11,r:.4},20,42,{tone:'hi',inner:L(k.pathOf([at([x,84,32]),at([x+4,84,32]),at([x+4,84,38]),at([x,84,38]),at([x,84,44]),at([x+4,84,44]),at([x+4,84,50]),at([x,84,50]),at([x,84,56]),at([x+4,84,56]),at([x+4,84,62]),at([x,84,62])]),'lo')});
  cyl('marketing',`marketing.actual-sleeve${i}`,x+12,78.5,4.8,20,6);
  rod('marketing',`marketing.actual${i}`,x+12,78.5,2.5,26,4,30,`actual${i}`);
  slab('marketing',`marketing.actual-cap${i}`,{x:x+7,y:73,w:10,d:11,r:.6},30,2,{tone:'hi',move:[0,0,30],ride:`actual${i}`});
 }
 slab('marketing','marketing.inventory-bed',{x:88,y:123,w:103,d:35,r:2},13,3);
 const statuses=demo.marketing.statuses;
 for(let i=0;i<12;i++){
  const x=92+i%6*16,y=127+Math.floor(i/6)*15,h=[2,5,8][statuses[i]];
  const unit={x,y,w:12,d:10,r:.8};slab('marketing',`marketing.unit${i}`,unit,16,h,{tone:statuses[i]===2?'hi':'mid',inner:statuses[i]===2?L(k.onTop([[x+3,y+5],[x+5,y+7],[x+9,y+3]],16+h,P),'lo',{free:'both'}):''});
 }
 slab('marketing','marketing.filter-rail',{x:88,y:113,w:103,d:5,r:1},13,4,{tone:'hi'});
 slab('marketing','marketing.filter-slider',{x:90,y:112,w:15,d:7,r:1},17,4,{tone:'hi',move:[78,0,0],ride:'filter'});
 cyl('marketing','marketing.pie-post',210,136,4,13,18);
 cyl('marketing','marketing.pie-case',210,136,17,31,4,{tone:'hi',inner:topRing(210,136,15.8,35)+piePaths([0,0,0],0).map((points,i)=>`<path data-live="marketing-pie${i}" class="pie-sector pie-sector-${i}" d="${points.length?k.onTop(points.map(([x,y])=>[210+x*15.3,136+y*15.3]),35.1,P)+'Z':''}"/>`).join('')});
 slab('marketing','marketing.control-socket',{x:78,y:82,w:6,d:12,r:1},13,12);

 // Authentik：凭证卡经过身份/策略检查，签发结果交给各应用，保留四份独立会话。
 const authDeck={x:-47,y:-126,w:94,d:80,r:5};
 slab('authentik','identity.deck',authDeck,7,7,{inner:bolts(authDeck,14,6)});
 const policy={x:-39,y:-122,w:78,d:10,r:2};
 slab('authentik','identity.policy-cabinet',policy,14,49,{inner:seam(policy,59)});
 for(let i=0;i<3;i++)slab('authentik',`identity.policy-record${i}`,{x:-34+i*24,y:-112,w:20,d:1.5,r:.3},24,28,{tone:'hi',inner:L(k.pathOf([at([-30+i*24,-110.5,36]),at([-18+i*24,-110.5,36])]),'lo',{free:'both'})});
 slab('authentik','identity.card-track',{x:-27,y:-110,w:54,d:56,r:2},14,18.5,{inner:seam({x:-27,y:-110,w:54,d:56,r:2},28)});
 const badge={x:-20,y:-108,w:40,d:29,r:2};
 const portrait=topRing(-9,-96,3.4,33.1)+L(k.onTop([[-15,-86],[-15,-90],[-9,-93],[-3,-90],[-3,-86],[-15,-86]],33.1,P),'mid');
 const badgeRules=Array.from({length:3},(_,i)=>L(k.lineOnTop([0,-101+i*6],[14,-101+i*6],33.1,P),'lo',{free:'both'})).join('');
 slab('authentik','identity.credential-card',badge,32.5,.6,{tone:'hi',move:[0,24,0],ride:'credential',inner:portrait+badgeRules});
 for(const x of [-39,30])slab('authentik',`identity.press-column${x}`,{x,y:-82,w:9,d:15,r:1.5},14,77,{inner:seam({x,y:-82,w:9,d:15,r:1.5},85)});
 slab('authentik','identity.press-beam',{x:-39,y:-82,w:78,d:15,r:2},91,8,{tone:'hi',inner:bolts({x:-39,y:-82,w:78,d:15,r:2},99,4)});
 cyl('authentik','identity.verifier',0,-74.5,8,62,29,{tone:'hi',inner:topRing(0,-74.5,6.5,91)});
 const SF=G.frameAlong([0,-74.5,62],[0,0,-1]);
 const stem=put('authentik','identity.stamp-stem',[0,-74.5,57],k.solidSvg(k.cylinder(0,-74.5,3,52,10,P,32,.2),{tone:'hi'}),A.slide(SF,0,10,3,{name:'identity.stamp-stem',owner:'authentik'}),{move:[0,0,-12.9],ride:'stamp'});
 stem.stretch={x:0,y:-74.5,r:3,z:52,h:10,travel:12.9,down:true};
 cyl('authentik','identity.stamp',0,-74.5,13,46,6,{tone:'hi',move:[0,0,-12.9],ride:'stamp',inner:topRing(0,-74.5,10.5,52)});
 slab('authentik','identity.permit-shelf',{x:-32,y:-54,w:64,d:16,r:2},14,4);
 for(let i=0;i<4;i++)slab('authentik',`identity.app-permit${i}`,{x:-29+i*15,y:-51,w:12,d:11,r:.7},18,1.4,{tone:'hi',inner:topRing(-23+i*15,-45.5,2,19.4)});
 slab('authentik','identity.control-socket',{x:-26,y:-60,w:12,d:6,r:1},14,15);

 // 接入线只表示Host导航/挂载合同，不表示业务请求必须经过Host。
 const links={
  kreeproxy:[[-36,10,18],[-97,10,18],[-97,-75,18],[-110,-75,18]],
  openstock:[[-36,31,18],[-65,31,18],[-65,94,18],[-85,94,18]],
  kreepai:[[32,10,18],[80,10,18],[80,-51,18],[98,-51,18]],
  marketing:[[32,31,18],[63,31,18],[63,88,18],[78,88,18]],
  authentik:[[-20,3,18],[-20,-17,18],[-20,-17,24],[-20,-54,24]],
 };
 const routes=Object.fromEntries(Object.entries(links).map(([key,controls])=>[key,tube(key,`control.${key}`,controls,1.3)]));
 const frames=audit?machineFrames():[];
 const states=audit?[0,...frames.filter((_,i)=>i%4===0)]:[0,...['all','openstock','kreeproxy','kreepai','marketing','authentik'].flatMap(active=>[0,.25,.5,.75,1].map(t=>({label:`${active}-${t}`,shares:machineState(t,active)})))];
 A.settle(R,P,{states,step:.65});
 const items=R.items.map(item=>({id:item.id,key:item.key,piece:item.piece,ride:item.ride,stretch:item.stretch,fade:item.fade,move:item.move??[0,0,0],lift:(item.move??[0,0,0]).reduce((s,v,j)=>s+v*V[j],0)}));
 const body=`<path class="iso-halo" d="${k.haloOf(base,-8,7,P)}"/><g data-machine>${R.items.toSorted((a,b)=>a.key-b.key).map(item=>`<g class="machine-item" data-piece="${item.piece}" data-id="${item.id}" data-part="${item.name}">${item.svg}</g>`).join('')}</g>`;
 const svg=k.figureSvg({width:W,height:H,label:'Console机械信息工作站。动态行情蜡烛图和双通道印钞机、三条内部电脉冲流动的节点线路和订阅清单、显卡式AI芯片、双风扇和上游通道、营销房源状态格、动态目标实绩柱和饼图、Authentik身份凭证检查台。中央五档应用选择器连接五个应用。',body});
 return{svg,geometry:{P,items,count:R.solids.length,solidCount:R.solids.filter(s=>s.kind!=='tube').length,tubeSegments:R.solids.filter(s=>s.kind==='tube').length,tubes:R.tubes.length,routes},audit:()=>{
  const result=A.audit(R,P,{frames,apart:false});console.log(A.report(result));const failures=A.failures(result);
  console.log(`audit · ${R.solids.length} recorded shapes · ${R.tubes.length} cables · ${frames.length} operating states · ${states.length} depth states`);
  console.log(failures?`audit failed: ${failures} problems`:'audit passed');return failures;
 }};
}
