// Synthetic demonstrations only. Function state, geometry and readout use this one model.
export const demo={
 candles:[[27,36,24,44],[37,31,26,47],[35,49,29,55],[50,57,43,66],[58,47,42,68],[49,67,44,75],[66,75,59,84],[73,88,68,95]],
 get prices(){return this.candles.map(c=>c[1])},
 nodes:['节点 A','节点 B','节点 C'],
 channels:['通道 A','通道 B','通道 C'],
 marketing:{actual:[72,48,85],target:[100,100,100],statuses:[2,2,0,1,2,0,1,2,0,2,0,1]},
};
export function fanPath(x,y,r,angle,z,P){
 return fanPolygons(angle).map(points=>projectPath(points.map(([u,v])=>[x+u*r,y+v*r,z]),P)+'Z').join('');
}
function projectPath(points,P){
 // Same projection parameters as kit.iso, injected below by the builder/runtime.
 return points.map((p,i)=>{const q=projectPoint(p,P);return(i?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2)}).join('');
}
export let projectPoint=(p,P)=>{throw Error('fan projection not connected')};
export function useProjection(fn){projectPoint=fn;}
export function fanPolygons(angle){return Array.from({length:7},(_,i)=>{
 const a=angle+i*Math.PI*2/7,points=[];
 for(let j=0;j<8;j++){const u=j/7,r=.25+u*.73,t=a+u*.37;points.push([Math.cos(t)*r,Math.sin(t)*r]);}
 for(let j=7;j>=0;j--){const u=j/7,r=.25+u*.73,t=a+.28+u*.16;points.push([Math.cos(t)*r,Math.sin(t)*r]);}
 return points;
});}
export function piePaths(shares,rotation=-Math.PI/2){let a=rotation;return shares.map(share=>{if(share<=1e-8)return [];const n=Math.max(1,Math.ceil(share*80)),p=[[0,0]];for(let j=0;j<=n;j++){const t=a+share*Math.PI*2*j/n;p.push([Math.cos(t),Math.sin(t)]);}a+=share*Math.PI*2;p.push([0,0]);return p;});}
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const x=clamp(t);return x*x*(3-2*x)};
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
export function machineState(t,active='all',clock=t){
 t=clamp(t);const on=k=>active==='all'||active===k;
 const node=Math.min(2,Math.floor(t*3));
 const channel=Math.min(2,Math.floor(t*3));
 const credential=ramp(t,.03,.22)*(1-ramp(t,.82,1));
 const stamp=ramp(t,.30,.42)*(1-ramp(t,.62,.74));
 const s={market:on('openstock')?ramp(t,.02,.94):0,node:on('kreeproxy')?smooth(clamp(t*3-node))/2+Math.min(node,1)/2:0,
 channel:on('kreepai')?(channel+smooth(clamp((t*3)%1))*.05)/2:0,
 filter:on('marketing')?ramp(t,.03,.27):0,credential:on('authentik')?credential:0,stamp:on('authentik')?stamp:0};
 // Selector positions remain continuous while choosing the next discrete port.
 s.node=on('kreeproxy')?ramp(t,.08,.43)*.5+ramp(t,.55,.89)*.5:0;
 s.channel=on('kreepai')?ramp(t,.08,.27)*.5+ramp(t,.43,.65)*.5:0;
 for(let i=0;i<2;i++)s['note'+i]=on('openstock')?((clock*5+i*.5)%1+1)%1:i*.5;
 for(let i=0;i<8;i++)s['candle'+i]=(1-Math.cos((t*2+i*.13)*Math.PI*2))/2;
 for(let i=0;i<3;i++)s['actual'+i]=on('marketing')?demo.marketing.actual[i]/100*ramp(t,.30+i*.07,.64+i*.07):0;
 return s;
}
export function demonstration(t,active='all',clock=t){
 const s=machineState(t,active,clock),index=Math.min(7,Math.round(s.market*7)),node=Math.min(2,Math.round(s.node*2)),channel=Math.min(2,Math.round(s.channel*2));
 const completed=[.04,.30,.37,.70,.90].filter(at=>t>=at).length;
 const total=s.actual0+s.actual1+s.actual2,shares=total>0?[s.actual0/total,s.actual1/total,s.actual2/total]:[0,0,0];
 const finalTotal=demo.marketing.actual.reduce((a,b)=>a+b,0)/100;
 const pieSweeps=[s.actual0/finalTotal,s.actual1/finalTotal,s.actual2/finalTotal],pieReveal=total/finalTotal;
 const pieAlpha=pieSweeps.map(v=>smooth(v/.012));
 const noteAlpha=[s.note0,s.note1].map(p=>ramp(p,0,.08)*(1-ramp(p,.90,1)));
 const printed=Math.floor(clock*5)+Math.floor(clock*5+.5);
 return {s,index,node,channel,completed,shares,total,pieSweeps,pieReveal,pieAlpha,noteAlpha,printed,wireOffset:clock*240,printerAngle:clock*20*Math.PI,fanAngle:t*10*Math.PI,identity:t<.23?'读取身份卡':t<.42?'核验身份与策略':t<.62?'签发授权交接':t<.82?'应用建立各自会话':'退出检查台',
 readouts:{all:'五个应用独立工作 · 接入线只表示挂载与导航',openstock:`合成行情 ${(demo.prices[index]+4*s['candle'+index]).toFixed(1)} · 印钞演示 ${printed} 张`,kreeproxy:`示意链路 · ${demo.nodes[node]}${Math.abs(s.node*2-node)>.01?' 切换中':' 已选'} · 三路电脉冲流动`,kreepai:`合成请求 · ${demo.channels[channel]} · 已完成 ${completed}/5`,marketing:`示例产品 A / B / C 达标率 ${Math.round(s.actual0*100)}% / ${Math.round(s.actual1*100)}% / ${Math.round(s.actual2*100)}%`,authentik:`授权交接演示 · ${t<.23?'读取身份卡':t<.42?'身份 / 策略核验':t<.62?'签发授权':t<.82?'应用独立会话':'退卡'}`}};
}
export function machineFrames(){return ['all','openstock','kreeproxy','kreepai','marketing','authentik'].flatMap(active=>Array.from({length:121},(_,f)=>({label:active+'-'+f,shares:machineState(f/120,active)})));}
export function settle(s,target,dt,calm=false){if(calm){s.x=target;return false;}s.x+=(target-s.x)*(1-Math.exp(-dt/.16));if(Math.abs(target-s.x)<.0001){s.x=target;return false;}return true;}
