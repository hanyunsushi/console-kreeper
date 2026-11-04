// Architecture facts are independent of the illustrative mechanical geometry.
export const checkedOn = '2026-11-03';
export const apps = [
  {
    key: 'openstock', name: 'OpenStock', short: '股票与个人资产', route: '/openstock/dashboard', stack: 'React · Next.js / Vite',
    summary: '把市场行情、自选股和个人资产放在同一个工作台。',
    features: ['市场行情与股票详情', '自选股、新闻与提醒', '现金、持仓占比与总资产历史', '自定义持仓与币安多账户余额', '个人资料、显示货币与账户设置'],
    backend: 'Next.js · MongoDB · FastAPI 行情适配器', data: '用户、会话、自选股、资产与提醒保存在独立 MongoDB；币安凭据按用户加密保存。',
    external: '腾讯 / AKShare / BaoStock 等行情源；Finnhub 为需配置服务端 Key 的路径。TradingView 图表可使用应用内 iframe，与 MFE 挂载方式分开。',
    auth: '独立 Authentik 客户端与本应用会话；行情、资产及币安读取由 Next 后端校验身份。',
    api: '/api/openstock/', native: 'Next 独立站与 Console 复用真实 React 业务视图。',
    source: '/Users/hinaw/openstock/.llm-wiki/architecture/overview.md',
  },
  {
    key: 'kreeproxy', name: 'Kreeproxy', short: '代理与节点运维', route: '/kreeproxy/', stack: 'Vue 3 · Vite',
    summary: '青舟的代理节点、订阅服务和服务器运维控制台。',
    features: ['公开服务器监控与管理员运行指标', '节点、链路与服务器部署', '用户、分组、套餐与订阅交付', 'OCI / Cloudflare 上游用量与余额', '系统设置与数据库备份'],
    backend: 'Go · SQLite · sing-box 控制与遥测', data: '业务配置、用户与节点属于青舟 SQLite；Go 服务控制自己的 sing-box 与监控采集。',
    external: '节点执行与订阅分发，以及原应用配置的 OCI、Cloudflare 和备份服务。',
    auth: '后端核验自己的 HttpOnly 会话 Cookie 与管理员权限；OIDC 回调仍由青舟后端完成。',
    api: '/api/kreeproxy/api/', native: '保留青舟现有正文视觉；只适配外壳接入、路由和生命周期。',
    source: '/Users/hinaw/qing-zhou-fork/.llm-wiki/architecture/overview.md',
  },
  {
    key: 'kreepai', name: 'Kreepai', short: 'AI API Gateway', route: '/kreepai/home', stack: 'Vue 3 · Vite · Pinia',
    summary: '基于 Sub2API 管理 AI 接口接入、请求调度和运营计费。',
    features: ['AI 网关、模型与上游请求调度', '账号、分组、渠道与代理管理', 'API Key、额度、套餐与计费', '用量分析、日志与渠道监测', '外部订阅供应商与余额管理'],
    backend: 'Go / Gin · PostgreSQL · Redis', data: '认证、用量、计费与网关调度归 Sub2API；PostgreSQL 和 Redis 均由本应用独立维护。',
    external: '配置的 AI 服务商、上游账号与外部订阅供应商；推理流量经过网关，管理页面通过本应用 API。',
    auth: '沿用本应用访问与刷新令牌、角色和功能开关；Host 只接收不含凭据的会话描述。',
    api: '/api/kreepai/api/v1/', native: '独立站与 MFE 共享应用业务和第一设计系统层；保留原账户与公共导航。',
    source: '/Users/hinaw/sub2api-src/.llm-wiki/architecture/overview.md',
  },
  {
    key: 'marketing', name: '营销数据看板', short: '营销经营中枢', route: '/marketing/', stack: 'React · Vite · ECharts',
    summary: '把销售、回款、库存、目标和客户来源组织成经营视图。',
    features: ['经营总览：销售、回款、库存与目标', '股转测算与实际销售对比', '销控图与房源状态', '全数据块与已审核公式指标', '销售 / 收支等底表和数据设置'],
    backend: '独立受保护 API · 运行时 CSV / JSON', data: 'API 读取独立清洗后的运行时 CSV / JSON。业务源表、导入与结算有各自流程，浏览和切页不会重建结算。',
    external: '工作簿经独立准备流程形成运行时数据；本图不包含销售记录、客户信息或真实经营数值。',
    auth: '营销后端验证 Authentik 会话与实际角色；确认登录后才读取经营数据。',
    api: '/api/marketing/api/', native: '嵌入原 React 应用的五个页面，页面状态在应用内维护。',
    source: '/Users/hinaw/marketing-dashboard/.llm-wiki/architecture/overview.md',
  },
  {
    key: 'authentik', name: 'Authentik', short: '身份与访问管理', route: '/authentik/', stack: 'Lit · 原生 Admin / User',
    summary: '既是可进入的身份管理应用，也是其他应用使用的身份提供方。',
    features: ['用户、组、角色与访问策略', '应用程序与 OAuth / OIDC Provider', '认证 Flow、MFA 与邀请注册', '管理员界面与用户应用门户', '会话、事件、任务与通知管理'],
    backend: 'Django 核心 · 独立身份库', data: '身份、Provider、Flow 与策略由 Authentik 核心拥有；各业务应用继续保存自己的会话和业务记录。',
    external: '登录、MFA 和注册使用原生顶层 Flow。Console 中的管理模块通过独立 OAuth 身份访问原生 API。',
    auth: '此 MFE 使用独立 Code + PKCE 客户端；API scope 与服务端权限共同限制操作。',
    api: '/api/authentik/api/v3/', native: '原 Lit Admin / User 业务组件嵌入；登录 Flow 在顶层完成。',
    source: '/Users/hinaw/authentik/.llm-wiki/modules/console-microfrontend.md',
  },
];

export const host = {
  stack: 'Vue 3 · Vue Router · 原生 ESM',
  owns: ['浏览器 History 与项目路由命名空间', '统一顶栏、侧栏与内容挂载区', '串行 mount / navigate / unmount 生命周期', '显示子应用发布的真实菜单与原顶栏控件', '版本化 ESM / CSS 资源与样式作用域'],
  contract: ['onNavigate', 'onNavigation', 'onSession', 'onHeader', 'onVersion'],
};

export const runtime = [
  { title: '定位项目', text: 'Host 识别项目命名空间，保留同一个顶栏和侧栏；同项目页面切换同步给现有子应用。' },
  { title: '挂载真实应用', text: '切换项目时串行卸载旧应用，加载固定版本的 ESM / CSS，再调用 mount；路由交给原应用处理。' },
  { title: '发布真实界面', text: '子应用核验会话，发布原权限过滤菜单、身份描述和原顶栏控件。菜单独立于正文加载保留。' },
  { title: '访问独立后端', text: '业务请求进入自己的 API 命名空间和后端。卸载时清理自有请求、订阅、弹层和监听。' },
];

export const identity = [
  { title: '应用发起登录', text: '由当前应用的原登录入口开始，使用该应用自己的 OIDC / OAuth 客户端。' },
  { title: 'Authentik 核验身份', text: '顶层身份 Flow 处理登录和 MFA；已有 IdP 会话可用于单点登录。' },
  { title: '本应用接收回调', text: '各应用分别校验授权回调并建立自己的会话；Authentik 管理 MFE 使用 Code + PKCE。' },
  { title: '后端决定权限', text: '各应用后端核验自己的会话和角色。Host 的菜单缓存与可见性只负责显示，不授予访问权。' },
];

export const mechanisms={
 all:{name:'机械信息工作站',kind:'Console · 五应用架构',object:'五档应用接入选择器',summary:'同一外壳承载五种不同的信息工作：观察行情、组织节点、调度AI请求、对照经营指标和核验身份。形状来自各自真实功能，五路电气接入束只表示导航与挂载。',action:'选择应用，只改变当前挂载视角；不把业务串成流水线。',parts:['动态K线与双通道印钞机：OpenStock','节点接线与订阅清单：Kreeproxy','显卡式芯片调度板：Kreepai','房源状态格、比较柱与饼图：营销看板','身份卡检查与独立应用许可：Authentik']},
 openstock:{name:'OpenStock',kind:'行情观测与资产归集',object:'动态K线与印钞机',summary:'上方八根立体蜡烛随合成行情变化；下方采用用户指定的印钞机造型，两路抽象票面由进纸罩和上下压辊送入收钞托。',action:'K线继续变化，驱动轮旋转，两路票面连续送出并进入收钞纸叠。',parts:['蜡烛实体和上下影线：价格变化','时间导轨与游标：历史行情读取','进纸罩、上下辊与驱动轮：印钞机械动作','双通道票面与收钞托：连续出纸的视觉比喻']},
 kreeproxy:{name:'Kreeproxy',kind:'节点、链路与订阅运维',object:'节点接线台',summary:'端口、连线和节点机盒构成相连拓扑；三条导线内部均有电脉冲沿弯曲路径流动，滑片定位当前节点。侧边清单与状态灯对应订阅交付和监控。',action:'三条线芯持续流动；暂停演示时电脉冲、滑片和其他机构一并停止。',parts:['接线端口和三条节点线：节点与链路','节点机盒与状态灯：部署、运行与监控','选路滑片：选择当前查看的节点','清单夹与订阅页：用户分组和订阅交付']},
 kreepai:{name:'Kreepai',kind:'显卡与芯片式 AI 调度',object:'双风扇 AI 调度板',summary:'用显卡的电路板、外露芯片、请求寄存器、上游I/O、PCI触点和双风扇表达AI计算与调度。它的功能仍是AI网关：管理请求、渠道、用量和计费。',action:'双风扇随演示进度旋转，I/O标记当前通道，计数窗口读出已完成请求。',parts:['五个请求寄存器：合成请求队列','外露芯片与电路走线：请求调度','三个I/O端口：独立上游通道','散热鳍片与双风扇：显卡造型和活动状态','计数窗口：完成请求与用量读出']},
 marketing:{name:'营销数据看板',kind:'经营对照、销控与底表',object:'目标柱、构成饼图与房源阵列',summary:'底表与房源状态格保留经营视图；三对比较柱展示示例产品A/B/C的目标与实绩，旁边饼图由同一组实绩计算构成比例。',action:'比较柱随实绩升降，饼图同时展开与重分配扇区；两图使用相同演示数据。',parts:['底表纸叠：销售、收支等独立运行数据','筛选导轨：时间与项目范围','三对比较柱：示例产品的实绩与目标','动态饼图：同组实绩的构成比例','房源状态格：已售、预留和待售的销控视图']},
 authentik:{name:'Authentik',kind:'身份核验与授权交接',object:'身份凭证检查台',summary:'带人像的身份卡先进入核验位置，再经过身份与策略检查，压台表示签发授权的交接。旁边四份独立许可代表四个业务应用各自建立会话。',action:'进卡 → 身份/策略核验 → 授权交接 → 应用独立会话。',parts:['身份卡：登录凭证与用户身份','背部策略档案：组、策略、Flow与Provider管理','检查头与签发压台：核验后才进行授权交接','四份独立许可：业务会话分属各应用，不由Host菜单授予权限']},
};

// 展示信息模块：项目定位与业务协作；独立于机械插图的设计映射。
export const projectProfiles={
 openstock:{name:'OpenStock',kind:'行情与个人资产',summary:apps[0].summary,purpose:'从市场观察到个人资产',purposeText:'查看市场变化与股票详情，跟踪自选标的，把现金、持仓和账户余额放在一起了解。',features:apps[0].features,contextTitle:'在平台中的作用',context:'负责行情观察与个人资产管理。身份认证通过 Authentik 接入，个人持仓与账户数据由 OpenStock 独立管理。'},
 kreeproxy:{name:'Kreeproxy',kind:'代理服务与节点运维',summary:'管理代理节点、连接链路、订阅交付和服务器运行状态，把服务配置与日常运维放在同一个控制台。',purpose:'让代理服务可交付、可维护',purposeText:'从节点部署到用户订阅，再到运行监控与上游用量，覆盖代理服务的主要管理环节。',features:apps[1].features,contextTitle:'在平台中的作用',context:'承担代理基础设施与订阅服务管理。原有节点配置、用户分组和访问权限继续由 Kreeproxy 的服务端维护。'},
 kreepai:{name:'Kreepai',kind:'AI 接口与用量运营',summary:'统一接入 AI 服务，管理模型、上游账号与请求调度，同时提供 API Key、额度、套餐和用量计费能力。',purpose:'连接 AI 能力与使用者',purposeText:'为调用方提供统一的 AI 接口，并帮助运营者配置渠道、观察用量与维护服务。',features:apps[2].features,contextTitle:'在平台中的作用',context:'负责 AI 请求接入、渠道调度与计费运营。请求经过 AI 网关，账号权限、用量和账务由 Kreepai 独立管理。'},
 marketing:{name:'营销数据看板',kind:'经营分析与房源管理',summary:apps[3].summary,purpose:'用同一套经营数据判断进展',purposeText:'对照销售实绩与目标，了解回款、库存与房源状态，并通过底表追溯指标依据。',features:apps[3].features,contextTitle:'在平台中的作用',context:'负责经营分析与数据展示。使用独立准备的销售、收支等运行数据；查看报表与切换页面不会写回原始工作簿。'},
 authentik:{name:'Authentik',kind:'身份与访问管理',summary:'统一管理用户身份、登录流程与访问策略，为各应用提供单点登录和身份核验，同时保留管理员界面与用户门户。',purpose:'让身份统一，让权限有边界',purposeText:'管理用户、组、应用接入与认证流程，让各应用在统一身份基础上建立自己的会话。',features:apps[4].features,contextTitle:'在平台中的作用',context:'既是可进入的身份管理应用，也是其他应用的身份提供方。业务访问权仍由各应用后端校验，菜单可见性不授予权限。'},
};
