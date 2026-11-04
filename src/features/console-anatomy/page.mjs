import * as k from './kit/iso-kit.mjs';
import {apps,projectProfiles} from './model.mjs';
export function renderAnatomyPage(svg){
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const firstApp=apps[0].key;
const buttons=apps.map(a=>`<button class="app-tab" id="tab-${a.key}" role="tab" type="button" data-app="${a.key}" aria-selected="${a.key===firstApp}" aria-controls="project-panel" tabindex="${a.key===firstApp?0:-1}">${esc(a.name)}</button>`).join('');
const figure=k.plateHtml({fig:'FIG. 05 / KREEPER CONSOLE',title:'一个入口，连接五个应用',hint:'自动巡览 · 可选择项目查看功能',readout:apps[0].name+' / '+projectProfiles[firstApp].kind,keys:[{mark:'raised',label:'Console：统一工作区'},{mark:'edge',label:'五个应用：各自负责业务'},{mark:'lit',label:'Authentik：身份与访问管理'}],caption:'Console 统一项目入口，各应用保留自己的业务能力、访问权限和数据。图中数值与状态为演示样本。',body:`<div class="iso-stage" tabindex="0" role="group" aria-label="Kreeper Console动态系统图。自动巡览五个应用；方向键选择项目。">${svg}</div>`});
const initial=projectProfiles[firstApp];
let html=`<div class="page">
<!-- 页面标题 / 普通按钮：产品概览与署名，标题末尾使用实心品牌圆点。 -->
<section class="intro"><div><p class="eyebrow">SYSTEM ATLAS <span>—</span> 05</p><h1 id="console-home-title" data-shift5-block data-shift5-title>Console精妙架构，<br>直面日常痛点<span class="title-dot" aria-hidden="true"></span><span class="sr-only">。</span></h1><p class="lede">行情、节点、AI 请求、营销经营与身份管理。</p></div><div class="intro-aside"><p>五个应用，共用一个工作入口。<br>各自承担业务，协作形成完整平台。</p><span>By Kreeper &amp; Co</span></div></section>
<section class="workbench" data-shift5-block><div class="art-column">${figure}
<!-- 路由切换组件：16/12/4单跟随面；真实项目选中、悬浮/聚焦跟随和窄屏局部横滚。 -->
<div class="app-tabs-scroll"><div class="app-tabs route-switch" role="tablist" aria-label="选择项目"><span class="route-indicator" aria-hidden="true"></span>${buttons}</div></div></div>
<!-- 展示信息模块：按项目实际功能介绍定位和协作，不描述插图零件。 -->
<aside class="detail" id="project-panel" role="tabpanel" aria-label="当前项目的功能与定位" aria-labelledby="tab-${firstApp}"><p class="detail-kind" id="detail-kind">${esc(initial.kind)}</p><h2><a id="detail-name" class="project-link" href="${esc(apps[0].route)}">${esc(initial.name)}</a></h2><p class="detail-summary" id="detail-summary">${esc(initial.summary)}</p><div class="project-purpose"><h3 id="project-purpose-title">${esc(initial.purpose)}</h3><p id="project-purpose-text">${esc(initial.purposeText)}</p></div><section class="project-features" aria-label="主要功能"><h3>主要功能</h3><ul id="detail-features"></ul></section><section class="project-context"><h3 id="project-context-title">${esc(initial.contextTitle)}</h3><p id="project-context-text">${esc(initial.context)}</p></section></aside></section>
<section data-shift5-block class="ownership" aria-label="整体职责分工"><article><h3>Console 提供入口</h3><p>在统一工作区进入各应用，使用一致的项目导航与账户入口。</p></article><article><h3>应用提供功能</h3><p>行情与资产、代理服务、AI 接口和营销分析各有独立的业务能力。</p></article><article><h3>身份与权限协作</h3><p>Authentik 提供身份服务，各应用核验自己的访问权限并维护业务数据。</p></article></section>
<footer><span>KREEPER CONSOLE</span><span>By Kreeper &amp; Co</span></footer><p class="sr-only" id="announce" aria-live="polite"></p>
</div>`;

return html;
}
