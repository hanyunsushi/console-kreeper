---
title: Route and Shell Contract
updated: 2026-10-19
---

# Routes and lifecycle

`src/apps/routes.ts` translates `/kreeproxy/admin/nodes` to `/admin/nodes` and `/kreepai/admin/accounts` to `/admin/accounts`, preserving query strings and fragments. Project entry paths remain `/kreeproxy/` (server monitor) and `/kreepai/home`. `src/router/index.ts` now gives `/` to the Host's `ConsoleHomeView.vue`; unknown Host paths return there. This source change is separate from the deployed Console release. `src/main.ts` waits for the initial Host route before mounting.

Project disclosure changes only expansion, not the URL; selecting a page navigates. One Shell remains mounted across child changes. `RemoteApplication.vue` is keyed by project and serializes mount/unmount through `remote-lifecycle.ts`; stale imports/mounts cannot dispose a newer child. Navigation arriving while a mount is pending resolves to the latest Host path. Errors keep navigation available and expose retry.

The Shell normalizes AutoComplete's null update to an empty search string. Selecting a search result may clear the control; this must not make the search computation or retained topbar fail to render.

Remote import/style/mount waiting uses the shared 20px `DotMatrixLoader` and `page-loading.ts` positioning in the visible intersection of `.layout-content`, excluding the retained header/sidebar. Its accessible label identifies the project without visible loading prose. Reduced motion uses the shared calm opacity animation. Generation tokens prevent stale completion from removing a newer load; error/retry messaging remains visible.

Initial child guard redirects and navigation replayed from the Host replace the current browser entry. `navigateFromHost` marks that synchronization until the original child navigation finishes; ordinary child navigation still pushes a new entry through `MicroAppView`. This prevents an anonymous `/kreeproxy/admin` request followed by `/login` from inserting an extra entry that traps browser Back inside the same application.

## Child contract

An ESM entry exports `mount(container, { initialPath, onNavigate, onTopbarActions, onSession?, onNavigation?, topbarTarget?, onHeader? })`, returning a handle with `unmount`, `navigate` and optional `dispatchTopbarAction`/`logout`. The Host renders current-page actions and supplies one `topbarTarget` inside its readiness gate. Original application header components Teleport their controls there in their own Vue/router/store context. `onHeader({ mounted, title, ready? })` suppresses synthesized Host admin/account copies and supplies the original route title. Header owner symbols prevent old unmount cleanup from clearing replacement controls. Each child's `console-topbar.ts` supplies login/registration according to its real session, route and registration/backend-mode settings, or a dashboard shortcut on authenticated public pages. These controls belong in the topbar; anonymous sidebar navigation contains exactly one homepage leaf per project; authenticated projects restore their original published business menu with permission-filtered groups and children. Kreepai also supplies its sanitized documentation link and original two-language switch/reload handler. Optional `language`/`book` icons use the fixed Shell styling and existing portrait icon-only contract; text-only login/registration remain visible. Anonymous visitors have direct topbar controls rather than an empty account menu. Account/logout appears only for the active authenticated application.

`createConsoleActionBridge` merges application controls with current-page descriptors. Old page cleanup cannot clear a replacement handler or persistent application controls; hidden/busy/disabled descriptors cannot dispatch. Actions invoke original application/page callbacks. QingZhou nodes/users/servers and Kreepai accounts/users/groups/channels/proxies/external subscriptions have page adapters; the Kreepai admin dashboard publishes refresh. Those Kreepai page action rows omit duplicate refresh/create buttons in embedded mode while preserving local tools, bulk actions, empty-state entries and standalone controls. Other pages retain their existing controls and do not publish speculative Host actions. Original header controls mount only into the Host target, never as a second header in the content region. QingZhou public/dashboard menus retain their original options and handlers. Kreepai reuses AppHeader with announcement, configured docs, feature-gated model plaza/subscriptions, locale, balance, avatar/role/email, profile/keys/GitHub/support/onboarding/logout; its MFE-only styling follows the shared topbar geometry.

The optional `onPageLayout('page' | 'content')` callback lets each child report whether its resolved route owns a full page layout. Initial and successful internal/Host-replayed navigation report the layout; stale mount generations cannot change it. QingZhou uses its inherited `requiresAuth` metadata. Kreepai uses its resolved metadata and preserves the authenticated `model-plaza?embedded=1` AppLayout variant. The Host does not duplicate public route lists or infer authorization from presentation.

`KreeperShell.contentLayout` changes only the main content container. `page` removes the Host's dashboard padding/max-width, establishes the `console-page` inline-size container and exposes `--console-page-height` as the viewport minus the retained 64px header. Header/sidebar rendering and the original page's internal spacing/type/colors remain intact. Child-only `runtime/page-layout.css` maps full-page minimum height and the original authentication breakpoint to the available content region; standalone CSS/builds are unaffected. `content` retains the original dashboard container. Mobile uses the existing menu/Drawer behavior for all routes.

Session/navigation subscriptions stop on unmount. Unmount removes hooks, stores, request scopes and owned overlays without logging out or erasing persistent credentials. Sub2API's background auth/subscription tasks and pending route prefetch are stopped. These are same-origin trusted modules, not mutually untrusted applications.

## Console home, brand links and application version

`ConsoleHomeView.vue` renders project links from `projects.ts` without mounting a child or reading its identity. `App.vue` has no selected project on `/`; it clears the previous header/actions/version when project ownership changes. The existing Kreeper logo and Shell brand links use `brandHome="/"`; the Shell routes an ordinary brand click through Host navigation and closes the mobile drawer when applicable.

The mount context also accepts optional `onVersion(version: string)`. `ConsolePresentation.version` joins the existing staged presentation, and `RemoteApplication.vue` rejects stale publications by mount generation. AI publishes `appStore.siteVersion` from public settings; QingZhou publishes the backend `/api/health` version through its own API prefix. These describe application versions, not the Console artifact release. Older children may omit the callback.

`apps/version.ts` trims nonempty strings. The footer receives `brandVersion`/`brandVersionLabel`: a selected project uses only its own publication, while `/` uses `VITE_CONSOLE_RELEASE_ID` or `window.__CONSOLE_RELEASE_ID__`. App passes an empty string for an unknown version; the Shell shows “版本未提供” instead of another project's or the Host release number. An omitted `brandVersion` disables the optional footer for other Shell consumers. The footer stays at the bottom-right in document flow, without a fixed overlay. The Host agent has synchronized the canonical Shell asset/test and reported Host tests/typecheck/build plus DS contracts and a seven-width fixture passing. Actual application-version arrival/failure and rapid-switch receipts remain with the main implementer; current verification ownership is recorded in Project Authority.

AI's request-gated page entrance belongs to its shared native/MFE layer, documented in [AI loading and motion](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#request-gated-loading-and-motion). Host module/style/mount waiting and atomic topbar readiness remain separate lifecycles; this optional version protocol does not move page requests or authentication into the Shell.

## Atomic project presentation

Each child resolves its real public configuration before initial action/session publication. QingZhou skips the duplicate embedded App config fetch; Kreepai refreshes configuration for every mount. RemoteApplication stages action/session/layout/navigation events until the mounted child and Vue update are ready, then emits one `ConsolePresentation` and its navigation tree. The Shell receives `topbarReady=false` during preparation: the entire action group stays geometrically present but hidden/inert, with aria-busy. It becomes visible as one group after the presentation commits. Generations reject late mounts/publications. Kreepai also reports header readiness after the original cached/deduplicated subscription request settles, so subscription controls appear with the complete group. Subsequent original action loading/disabled updates remain live.

Main content keeps at least the visible body height. QingZhou passes the retained content area to `usePageLoadingPosition(fallbackRegion?)`, so initial child/root loading and Host loading share one center. The monitor maps its original 1080/760/380px responsive declarations to the named `console-page` container; it does not redesign the cards. Project content has a 2px transparent leading gap below its 48px header; shared component geometry is owned by the first design system.

## Authentication ownership and return routes

Original application account buttons request the existing `console-session-action` queue through `useConsoleLogout`; standalone headers keep their original handlers. The account menu invokes only the mounted application's original logout action. Logout and mount/unmount use the same queue so a fast project switch cannot abort session revocation. The Host immediately clears the requested project's authenticated snapshot and protected navigation, retaining explicitly public leaves. It rejects late protected navigation from an anonymous/unknown session; the other project's session is retained. Business guards/backends remain authoritative.

QingZhou uses its HttpOnly `qz_token` cookie; the backend scopes it to `/api/kreeproxy/` for the exact Console Host, including deletion cookies. The gateway preserves its `__Host-` OIDC proof cookies at `Path=/`. AI continues using its own bearer/refresh tokens, with temporary authentication cookie paths prefixed by `/api/kreepai` at the gateway. Both embedded memory histories have a product base, so RouterLink hrefs retain `/kreeproxy` or `/kreepai` for opening in a new tab; internal route names/paths and standalone history modes remain unchanged.

`auth-entry.ts` normalizes known AI login/email/password/OAuth return paths into `/kreepai`, retaining the original query/hash. QingZhou's legacy `/#/oauth2/callback` becomes `/kreeproxy/oauth2/callback`. Unknown/external return paths are not imported. These handoffs do not validate provider state or exchange tokens; the original child/backend still does.

QingZhou's OIDC redirect URI requires `/api/auth/oauth2/callback`. Vite middleware and Nginx issue a same-origin 307 from that exact path to `/api/kreeproxy/api/auth/oauth2/callback` with the unchanged query. Responses are no-store/no-referrer; the Nginx template excludes authentication callback paths from access logs so authorization codes/state are not recorded. The handoff does not exchange tokens or replace backend state verification.

The two backend source adapters now select fixed Console API/frontend callbacks only for the exact preserved Console Host, while retaining original-domain settings and account mappings. The gateway source preserves QingZhou proof cookies and namespaces AI authentication cookies. Registration instructions, compatibility and local acceptance are owned by [Console OIDC Setup](../guides/console-oidc.md). These source changes are not production deployment or proof of an external IdP login; current evidence and rollout scope belong to [Project Authority](../../agent.md).

## API and static routes

- Default development uses `/apps/kreeproxy/microfrontend/` and `/apps/kreepai/microfrontend/`.
- Sealed releases pin both application outputs and Host assets below `/releases/<id>/`; browser routes remain at `/kreeproxy/...` and `/kreepai/...`.
- `/api/kreeproxy/api/*` strips `/api/kreeproxy` before reaching QingZhou `/api/*`.
- `/api/kreepai/api/v1/*` strips `/api/kreepai` before reaching Sub2API `/api/v1/*`.
- Sub2API setup status uses `/setup/status`; optional inference uses `/v1/*`.

Vite's local proxies and `deploy/nginx.conf.example` retain this single-domain API mapping. Versioned artifact layout, runtime configuration, gateway trust and rollback are owned by [Immutable Console Releases](../guides/releases.md). Production TLS, credentials and external OAuth callbacks remain distinct acceptance gates.

## 认证模式内部切换

Host继续保留统一顶栏/侧栏。Kreeproxy在常驻AuthPage里只准备右侧表单；Kreepai由App保留一个AuthLayout，原路由视图只提供原有表单和footer，并使用设计系统二级导航。两应用保留login/register/forgot-password的独立URL、历史记录、后端开关与校验；左侧说明不重挂载、不进入pending、不因表单高度重排。整页分栏0圆角、右侧小点阵与原控件的专项样式同步到canonical设计系统。

## Backend authentication rejection feedback

The Console gateway still forwards QingZhou authentication to its original backend. A 401 from the login form is displayed as a persistent form error; it does not start another login navigation. Only expired protected requests retain that redirect. Child NMessageProvider teleports into the application style target so message positioning remains inside its CSS scope; standalone defaults remain intact. This UI feedback adapter does not share sessions, modify credentials or override backend authorization.

## Asynchronous original navigation

The bridge retains original icons, sanitized SVG callbacks, disabled state and original default expansion alongside groups and child routes. `sidebar: false` marks public search/title entries that were not original business sidebar rows. Host does not synthesize generic folder/document icons or add public Key usage/model plaza rows to the signed-in sidebar.

Shared Motion `ProjectChildren`/`SubmenuChildren` distinguish first disclosure from later asynchronous insertion. First disclosure retains parent stagger/exit variants; subsequently inserted rows use `initial=false` to mount at the current open state. Existing rail label context and reduced-motion behavior remain separate. Original expansion metadata adds newly received defaults without reopening groups manually closed by the user.


## Preserve original action placement

AI page actions remain inside original AI pages; the Host receives original AppHeader controls and original public navigation only. AI has no feature-search input, so Shell headerSearch is disabled for it, removing DOM/shortcut/empty-column geometry. QingZhou search uses current-project descriptors. Its existing page-action adapter is outside the AI correction scope. The native admin tree places external subscriptions beneath system settings, and Host preserves that hierarchy. Nested SharedLayoutBg receives actual rows rather than a Fragment-only intermediate component.
