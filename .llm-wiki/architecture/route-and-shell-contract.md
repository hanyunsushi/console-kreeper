---
title: Route and Shell Contract
updated: 2026-12-19
---

# Routes and lifecycle

`src/apps/routes.ts` translates `/kreeproxy/admin/nodes` to `/admin/nodes` and `/kreepai/admin/accounts` to `/admin/accounts`, preserving query strings and fragments. Project entry paths remain `/kreeproxy/` (server monitor) and `/kreepai/home`. `src/router/index.ts` now gives `/` to the Host's `ConsoleHomeView.vue`; unknown Host paths return there. `src/main.ts` waits for the initial Host route before mounting.

Project disclosure changes only expansion, not the URL; selecting a page navigates. One Shell remains mounted across child changes. `RemoteApplication.vue` is keyed by project and serializes mount/unmount through `remote-lifecycle.ts`; stale imports/mounts cannot dispose a newer child. Navigation arriving while a mount is pending resolves to the latest Host path. Errors keep navigation available and expose retry.

Styles and the ESM entry are preloaded in parallel outside the shared queue; only import evaluation, mount/dispose, replayed navigation and logout use the original mutual exclusion. Font readiness remains a real paint gate, outside the queue and cancellable when leaving; after 12 seconds the unrevealed content uses the normal CSS font fallback. A superseded waiter cannot publish or end the next page's loader. A legacy shared operation that never returns shows a reload recovery instead of unsafely launching a second concurrent mount.

Only the known Host project segment is normalized to lowercase; child path case, query and fragment are preserved. Replayed navigation uses a revision as well as the mount generation: only the current request can change the navigation error, and its next successful request clears that error without resetting the mount or Shell.

The Shell normalizes AutoComplete's null update to an empty search string. Selecting a search result may clear the control; this must not make the search computation or retained topbar fail to render.

Remote import/style/mount waiting uses the shared 20px `DotMatrixLoader` and `page-loading.ts` positioning in the visible intersection of `.layout-content`, excluding the retained header/sidebar. Its accessible label identifies the project without visible loading prose. Reduced motion uses the shared calm opacity animation. Generation tokens prevent stale completion from removing a newer load; error/retry messaging remains visible.

Initial child guard redirects and navigation replayed from the Host replace the current browser entry. `navigateFromHost` marks that synchronization until the original child navigation finishes; ordinary child navigation still pushes a new entry through `MicroAppView`. This prevents an anonymous `/kreeproxy/admin` request followed by `/login` from inserting an extra entry that traps browser Back inside the same application.

## Child contract

An ESM entry exports `mount(container, { initialPath, onNavigate, onTopbarActions, onSession?, onNavigation?, topbarTarget?, onHeader? })`, returning a handle with `unmount`, `navigate` and optional `dispatchTopbarAction`/`logout`. The Host renders current-page actions and supplies one `topbarTarget` inside its readiness gate. Original application header components Teleport their controls there in their own Vue/router/store context. `onHeader({ mounted, title, ready? })` suppresses synthesized Host admin/account copies and supplies the original route title. Header owner symbols prevent old unmount cleanup from clearing replacement controls. Each child's `console-topbar.ts` supplies login/registration according to its real session, route and registration/backend-mode settings, or a dashboard shortcut on authenticated public pages. These controls belong in the topbar; anonymous sidebar navigation contains exactly one homepage leaf per project; authenticated projects restore their original published business menu with permission-filtered groups and children. Kreepai also supplies its sanitized documentation link and original two-language switch/reload handler. Optional `language`/`book` icons use the fixed Shell styling and existing portrait icon-only contract; text-only login/registration remain visible. Anonymous visitors have direct topbar controls rather than an empty account menu. Account/logout appears only for the active authenticated application.

`createConsoleActionBridge` merges application controls with current-page descriptors. Old page cleanup cannot clear a replacement handler or persistent application controls; hidden/busy/disabled descriptors cannot dispatch. Actions invoke original application/page callbacks. QingZhou nodes/users/servers and Kreepai accounts/users/groups/channels/proxies/external subscriptions have page adapters; the Kreepai admin dashboard publishes refresh. Those Kreepai page action rows omit duplicate refresh/create buttons in embedded mode while preserving local tools, bulk actions, empty-state entries and standalone controls. Other pages retain their existing controls and do not publish speculative Host actions. Original header controls mount only into the Host target, never as a second header in the content region. QingZhou public/dashboard menus retain their original options and handlers. Kreepai reuses AppHeader with announcement, configured docs, feature-gated model plaza/subscriptions, locale, balance, avatar/role/email, profile/keys/GitHub/support/logout; its MFE-only styling follows the shared topbar geometry.

The optional `onPageLayout('page' | 'content')` callback lets each child report whether its resolved route owns a full page layout. Initial and successful internal/Host-replayed navigation report the layout; stale mount generations cannot change it. QingZhou uses its inherited `requiresAuth` metadata. Kreepai uses its resolved metadata and preserves the authenticated `model-plaza?embedded=1` AppLayout variant. The Host does not duplicate public route lists or infer authorization from presentation.

`KreeperShell.contentLayout` changes only the main content container. `page` removes the Host's dashboard padding/max-width, establishes the `console-page` inline-size container and exposes `--console-page-height` as the viewport minus the retained 64px header. Header/sidebar rendering and the original page's internal spacing/type/colors remain intact. Child-only `runtime/page-layout.css` maps full-page minimum height and the original authentication breakpoint to the available content region; standalone CSS/builds are unaffected. `content` retains the original dashboard container. Mobile uses the existing menu/Drawer behavior for all routes.

An unreported session is not anonymous and an unreported menu is not empty. Leave the last confirmed snapshot in place until a real publication supersedes it. If the current mount publishes its tree before session confirmation, hold the tree and project it when the actual session arrives. Checkout/logout of the old identity clears the protected tree; late authenticated presentation during logout is ignored until the child confirms its anonymous session. This is a presentation contract, not backend authorization.

Session/navigation subscriptions stop on unmount. Unmount removes hooks, stores, request scopes and owned overlays without logging out or erasing persistent credentials. Sub2API's background auth/subscription tasks and pending route prefetch are stopped. These are same-origin trusted modules, not mutually untrusted applications.

## Console home, brand links and application version

`ConsoleHomeView.vue` renders project links from `projects.ts` without mounting a child or reading its identity. `App.vue` has no selected project on `/`; it clears the previous header/actions/version when project ownership changes. The existing Kreeper logo and Shell brand links use `brandHome="/"`; the Shell routes an ordinary brand click through Host navigation and closes the mobile drawer when applicable.

Production loads the exact generated home markup as a hashed static HTML asset in parallel with the lazy home view. This removes the SVG text from the executable JS chunk, not from the download; markup and existing Shift5 reveal are preserved. A failed fetch can be retried without refreshing another project. The anatomy renderer skips identical SVG writes and re-sorts only when depth order changes; SVG geometry, stable depth ties, timing and controls remain unchanged. Menu decoration is cached separately from the sidebar query, equivalent version events do not rewrite the stored snapshot, and the desktop scrollbar disconnects observers while hidden on narrow or coarse-pointer/no-hover viewports.

The mount context accepts optional `onVersion(version: string)` and `onVersionStatus(status)`; the returned handle may expose `checkVersion()`. The Host stages these with the owning project's `ConsolePresentation`, rejects disposed generations, and clears them on project changes. Status is idle/checking/current/available/error with an optional latest string. AI reports its original public-settings version and uses `appStore.fetchVersion(true)`; QingZhou reports `/api/health` and uses its original authorized `/api/admin/update/check`. No Host update installer or cross-application API client is added. Older children may omit the extensions.

`apps/version.ts` trims nonempty strings. A selected project uses only its own publication; `/` uses the Console package product version, such as `v0.1.0`. Release identifiers remain operational metadata. Unknown versions never reuse another project's value. `ProjectVersion.vue` renders a button and arrowless version popover in the Shell's optional `brand-version` slot. It is a sibling of the home link in both desktop and mobile drawer, so checking updates never navigates home. The `console-version-check` event is dispatched only to the matching current child handle. The read-only check displays current/latest version, availability or failure; applying an update remains the original application's responsibility.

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

## Complete navigation across public routes and refresh

Original navigation publication belongs to each mounted application's lifetime, including its public homepage. QingZhou shares its original menu factory with DashboardLayout; Kreepai mounts its original headless AppSidebar once outside route-owned layouts in embedded mode. Their existing permission and feature filtering remain authoritative. See [project manifests](../modules/project-manifests.md#navigation-readiness-and-project-icons).

Navigation visibility is independent of topbar/body readiness. App restores only per-tab navigation descriptors, the last confirmed menu visibility and sanitized static original SVGs through `apps/navigation-snapshot.ts`; no credential or username is persisted by this feature. The snapshot is a display cache, never an authentication assertion. Same-project navigation and returning to a mounted project retain the original menu. Refresh starts with that original tree while the application restores and checks its own session; confirmed anonymous or logout immediately replaces protected entries and updates the display snapshot. The Console does not bind the optional generic loading row to topbarReady. No automatic expansion override is introduced.


## Application-owned business content

`KreeperShell.contentLayout=application` removes only the Host content padding, max-width and auto-centering margin. App selects it for Kreepai business layouts; full-page routes retain their existing page mapping. Kreepai AppLayout uses its own original responsive16/24/32px content inset in both native and embedded modes, with actual-width container thresholds and no1360px cap. QingZhou content keeps its existing22/28/40px inset and1360px default. These are application layout choices, not a global first-design-system requirement.

## Brand-region version geometry

The active application reports its own version; the Shell displays it at the lower right of its64px brand region (desktop/mobile drawer), not below business content. Product versions stay short and use10px/12px body text; build/dirty/dev suffixes are not appended by the Shell. Long upstream values are bounded; collapsed rail hides version copy. Logo uses the real asset with8px corners and no filter/shadow. Brand link still navigates to Console's own root. Optional version does not replace QingZhou standalone branding or its own update workflow. Current application version is the original upstream baseline; build provenance and Console release IDs are separate metadata.

## Shared tooltip decoration ownership

Arrowless hints are part of the existing overlay contract. QingZhou closes native arrow props and its scoped shared fallback also covers library-default show-arrow states. AI removes handwritten decorative arrow elements at the native component owner; Console consumes these compiled assets and does not inject replacements. Sorting/card hover fixes likewise live in native AI. Flyout content/handlers and each application API are unchanged. See[AI review](/Users/hinaw/sub2api-src/.llm-wiki/modules/ai-design-review.md#arrowless-overlays-and-account-card-controls); rollout facts remain in[authority](../../agent.md).

## Visible route-overlay bounds

QingZhou's body-mounted Shift5 root overlay is scoped as `:scope.qz-shift5-route-transition`, not as its own descendant. `shift5.ts` fixes its geometry to the target/visible-viewport intersection below the retained header, with explicit important top/left/width/height to override legacy reset rules. It never becomes a document-flow block or inherits the full tall settings page as a fixed overlay. The correction is shared with the canonical utility; existing page scrolling and secondary navigation remain application-owned.

AI and marketing enforce the same boundary in their own build adapters. Overlay selectors become `:scope.qz-shift5-route-transition` / `:scope.shift5-overlay` only after document-root geometry is stripped, preserving the overlay's own `position: fixed`. Ordinary page resets still cannot change the Host's body or Shell. Both overlays use the visible content/viewport intersection. A normal descendant selector misses an overlay that is itself a scope root; converting it before root-geometry stripping removes its fixed positioning. Either error inserts the temporary overlay into body flow, extending the scroll range beyond the Shell and dragging sticky navigation upward until overlay removal clamps scrollTop. Regression acceptance records overlay positioning, body/Shell heights and sidebar/header rects while scrolling during reveal, rather than replacing sticky navigation with fixed positioning or suppressing the original animation.

## Browser and installed Web App identity

`index.html` uses the canonical circular K SVG favicon, independently of the active child. The website sidebar retains the canonical white-background blue-dot K PNG; Apple Touch and installed-Web-App PNGs derive from it. Existing 16/32px PNG and ICO files are no longer the HTML favicon entry. Current source/resource ownership is in [Host design adoption](../guides/host-design-system.md); old immutable releases retain their own files.


Vite pins HTML icon/manifest URLs under the selected release. Manifest icon sources are relative to that immutable manifest; `id`, `start_url` and `scope` remain `/`, so installation always opens Console home and app identity does not change with an artifact version or selected project. This is icon/standalone metadata, not an offline/service-worker implementation. Future changes to the original Logo must regenerate all derived icon sizes together. OS-managed icons for an already installed Apple Web App may retain the installation-time image; fresh document/icon responses do not prove an existing Home Screen installation has refreshed.


## Console home motion lifecycle

ConsoleHomeView uses the canonical Shift5 content reveal for Host-owned content, on first visit and every remount after returning from a project. An initial component gate hands off synchronously to the existing route-page-shell, so no completed home frame flashes before revealing. The Host's existing page-loading tracker and canonical font/media readiness run before the original189ms content overlay and1008ms block/text timings. Explicit data-shift5-block markers keep the title, illustration/workbench and responsibility section as separate blocks; the surrounding layout remains layout only. Header/sidebar stay mounted and outside this scope. There are no home business requests or artificial loading rows.

The copied utility keeps the canonical curves/delays; only marked-block/title selection is a Host adapter extension. Component beforeUnmount resets/cancels its overlay, animations and owned load token, preventing a fast navigation from leaving an invisible route shell. Reduced motion skips Shift5 reveal and keeps usable final content; inherited CSS may settle at its existing0.01ms duration. The anatomy tabs retain the canonical240ms follower and keyboard behavior; their track uses the shared light neutral surface. The page uses container breakpoints for the available content width. No global motion suppression, child application animation override or new design category is introduced.

## Homepage architecture illustration and project entry

ConsoleHomeView directly mounts the locally generated anatomy figure at `/`, inside the existing page layout with no additional Shell padding. It replaces the project cards. The right-hand application name is a real anchor; the controller resolves the same manifest-owned `defaultPath` and uses the existing Vue Router for unmodified primary clicks. Modified clicks and normal anchor behaviors remain available. Tabs select the description only; their automatic tour does not mount an application or select a Shell project.

The homepage is pure white, with light controls and information cards. The dark mechanical palette is scoped to the SVG; its supporting plate is translucent and frosted, not part of the drawing. There is no theme button or document-level theme change. The CSS scope and unique font aliases keep Shell and application styling independent. The instance controller returns a disposer that aborts all listeners, disconnects both observers and cancels its animation frame on route departure; returning mounts one fresh instance. Synthetic animation makes no business API requests. Geometry/template/CSS updates use `pnpm anatomy:build`; geometry audits add `--audit`. Ownership and licensing are described in the [anatomy guide](../guides/architecture-anatomy.md).

## Global Console homepage entry

App supplies two ordered Host-owned leaves through `homeOption`: “公司官网” (`https://www.kreeper.cc/`, the canonical transparent Kreeper Logo at16×16px, preserving its original brand colors and canvas), followed by “控制台首页” (`/`, SF House/HouseFill). This local Host Shell accepts either a single MenuOption or an array, preserving existing callers; the canonical design-system Shell is unchanged. Both leaves appear after the sidebar filter and before the project tree, and participate in the same combined filtering, React Motion list, collapsed icon slot, keyboard behavior and mobile navigate-and-close handler. Neither has a project owner or enters a child permission tree. App.navigate recognizes only the fixed company URL for same-tab `window.location.assign`; internal `/` paths continue through Vue Router. The company website is a direct destination, with no Console detail route or submenu.

The AI public homepage visual correction belongs to its native HomeView; standalone and MFE share the same source and bundled official provider marks. Host adds no page CSS, terminal override or new business/API behavior. See [AI homepage ownership](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#default-public-homepage).

## Project-list spacing

Host `styles/sidebar-motion.css` explicitly centers ordinary `.n-menu-item-content` grid children with `align-items:center`. This aligns the16px icon with the20px text line box; the default grid alignment previously placed the icon2px above the text center. Project parent rows already center their18px mark against the two-line label. Collapsed ordinary parent arrows use absolute positioning so their existing Motion fade/translation does not create a second grid row and displace the16px icon. This rule is synchronized with the standalone QingZhou/AI menus and canonical asset. Existing icon sizes, horizontal columns, row heights and hover/Motion geometry remain unchanged. Local desktop/nested-leaf and390px Drawer measurements show zero icon-to-label center offset; collapsed icons share their row center. Evidence is in ignored `output/sidebar-alignment-20261106/`; the synchronized release and verification limits are recorded in the [release receipt](../guides/sidebar-alignment-release-20261106.json).

`groupItems` in `components/sidebar-motion-react.tsx` keeps each contiguous run of project parents inside one SharedLayoutBg list, including when Console home precedes the projects. That list owns one hover state and one shared layoutId, so its neutral background moves between project rows with the original spring. Ordinary leaves and static business groups retain their existing separate scopes; project children keep their own nested hover scopes.

The list's existing2px gap separates project siblings. The project-only rule in `styles/sidebar-motion.css` adds2px top padding when a project list follows another root wrapper, preserving the home-to-project gap without duplicating sibling spacing. Padding stays outside each48px desktop/mobile or40px collapsed hover/active projection. Existing project-to-first-child2px and content-bottom12px remain. Ordinary single-project business lists do not match this rule.

`tests/sidebar-motion.test.mjs` renders the real Motion tree with a Host home entry and multiple projects, checking that all adjacent project rows share one list and hidden entries stay absent. Native application source and deployments are outside this Host correction; actual browser and release evidence belongs to [authority](../../agent.md).

## Mobile sidebar text clipping guard

The global `[class*="-item"]` radius fallback also matched the `.n-menu-item-content-header` text layer. Because that layer intentionally clips its text for ellipsis, the inherited 18px radius clipped glyph corners in the mobile drawer. `styles/components.css` now explicitly sets that text layer to `border-radius: 0`; menu rows and their hover/selected surfaces retain the required 8px radius. Local mobile-drawer browser verification confirmed every visible menu text layer computes to `0px`. The Host correction was published in `console-20261119-sidebar-text-a` from source `0d0ac863ff3fd3239f21984f088ab6dd37ac4462`; static production/resource checks and the recovery point are recorded in [the release receipt](../guides/console-20261119-sidebar-text-release.json).

## Touch landscape and standalone Web App viewport（已发布）

The Shell keeps `max-width:768px` as the mobile Drawer boundary. iPad and iPhone landscape widths therefore retain the visible 264px desktop rail; only narrow viewports render the default-hidden 300px Drawer. On coarse/no-hover landscape devices the desktop rail is moved to fixed viewport coordinates and the main region is offset by the rail width, preventing the rail/footer from following document scrolling. The fixed shell, desktop rail and teleported Drawer use a stable `100svh` viewport variable; the Drawer body is overflow-hidden and its menu remains the only vertical scroll boundary.

Safe-area insets are opt-in for standalone Web Apps only. The top inset is included once in the shared header/brand geometry, the bottom inset belongs to the sidebar footer, and left/right insets bound the Shell; ordinary browser tabs keep zero safe-area variables. Older iOS Web Apps expose `navigator.standalone`, which the Host mirrors as `standalone-web-app`. Local browser coverage checks 390×844 Drawer geometry, 1024×768 fine-pointer desktop behavior, 1366×768 desktop rail/scrollbar behavior and zero safe-area fallback. Physical iOS/iPad rotation and standalone acceptance remain pending.

The Host-only derivative `console-20261119-touch-landscape-a` was atomically activated from `console-20261119-low-frequency-d` after recovery point `/home/ubuntu/oci-recovery/console/20261119T155505Z`. Its manifest has 1,232 files with SHA-256 `ba57cb382d081bb4883307e8789a7e323f248e483960575578d89f5e8a20d52e`; all 1,186 embedded-application files were retained byte-for-byte. Local gateway and public static checks covered the root, five application routes, both health adapters, 24 release resources and a missing-resource 404; the 12-container/service identities stayed unchanged. Retention sealed/applied removal of only the out-of-window `console-20261113-frosted-a`, leaving current plus three rollback releases. Physical iOS/iPad acceptance and authenticated business actions remain outside this release evidence.

The follow-up `console-20261120-touch-rotation-a` fixes the second rotation drift by keeping non-Drawer touch chrome fixed in both orientations, explicitly constraining the rail/footer inline size, and coalescing resize/orientation/visualViewport mode changes to the next animation frame. It was activated from `console-20261119-touch-landscape-a` after recovery point `/home/ubuntu/oci-recovery/console/20261120T064317Z`; manifest SHA-256 is `2fc8fc5f6e13c52ab9f785298f03485a14bcfa11704a663f8d7833f794f43986`, with the same 1,186 child files retained. Retention removed only `console-20261119-sub2api-v023-a`; physical-device rotation remains unverified.

### Standalone visual viewport anchoring

Fixed positioning alone pins chrome to the layout viewport, which need not match the visible bounds after rotation. For touch-capable installed Web Apps, `KreeperShell` coalesces layout changes and VisualViewport resize/offset events; [shell-viewport.ts](../../src/utils/shell-viewport.ts) converts unit-scale samples to the fixed top and height without using the document scroll offset. A width-mismatched sample cannot carry the previous orientation's dimensions into the new layout; pinch zoom does not drive shell sizing. The wide rail, narrow teleported Drawer and fixed header share the measured coordinates via root properties, which are cleared at unmount. Only the part of the top/bottom safe area still inside the visible viewport contributes padding. Body and menu retain their native scroll ownership; the 768px breakpoint, rail widths and desktop/browser-tab behavior remain unchanged. Verification and publication status are recorded in [authority](../../agent.md).

## Operations query layout ownership

AI OpsSystemLogTable owns the responsive layout of its relative range, date/calendar/clocks and regular filters. It uses actual card/field inline sizes rather than Host viewport columns, and its native toolbar is bounded by available width. The Host consumes the same compiled native source and adds no field sizing/typography override. Shared calendar intrinsic-height behavior belongs to AI/canonical component CSS, with original data and Motion behavior preserved; see [AI time-filter layout](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#operations-time-filter-responsive-layout). Exact build/browser/release/rollback evidence belongs to authority.

The operations header's six-option time strip, grouped selector/actions, ordinary detail buttons, first/second-level surfaces and explicit native checkboxes likewise belong to [AI controls](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#operations-controls-and-surface-depth). Content-container thresholds account for the retained Shell; the Host does not shrink the strip to the old select width or restyle business controls in runtime adapters.

The header query now consumes AI's unified standard calendar entry with internal relative presets, local clocks and one confirmation boundary. Locale/account-menu geometry, More actions and public-monitor branding also remain native AI responsibilities; see [unified picker and menus](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#unified-operations-time-picker-and-original-menus). The Host neither imports account data for branding nor changes backend time-query semantics. The realtime statistics window remains a separate application feature.


## Project update memory and onboarding anchors

Host keeps only each project's reported product version and confirmed update metadata in its per-tab version cache. Remounts, idle/checking states and failed checks preserve an available-update dot; a verified current result or changed product version clears it. The original child check remains the only update authority. Console home and the other project never inherit a child's dot. The panel can show checking/error while the confirmed marker stays visible.

The previously documented onboarding mapping is retired by the 2026-10-20 user decision: AI no longer starts or replays onboarding. The navigation attributes remain compatible, but do not enable a guide. See [shared feedback and disabled onboarding](#shared-feedback-and-disabled-onboarding).


## Marketing React runtime

Marketing's additional namespace is `/marketing/`, with original child paths `/`, `/control`, `/explorer`, `/data`, `/settings`. It returns the same mount/navigate/logout/unmount handle while retaining React-local page state rather than attaching browser History. API requests use only its module-local `/api/marketing/api/*` bridge; unmount aborts that owned request scope. Assets and CSS remain immutable per release, and the native marketing build stays independent.

The Host remains the only sidebar/header/scrollbar owner. Marketing omits its original chrome, uses the application content-layout boundary, and renders its existing account component into topbarTarget. Its CSS and body overlays are scoped to `.console-marketing-surface`; root-overlay styles explicitly match `:scope`, not a descendant root. Font-face registration remains global within the trusted same-origin application model. Original icons can use optional `iconFromSvg`, with the existing persistence sanitizer retained.

The gateway strips `/api/marketing` and preserves Host to the independent backend. Marketing binds its own flows, sessions and Cookie paths to the selected fixed origin; there is no QingZhou callback alias, shared Domain Cookie or Host-side token exchange. Its authenticated and real-IdP acceptance is separate from mount/static/anonymous checks. See [marketing setup](/Users/hinaw/marketing-dashboard/.llm-wiki/guides/production-setup.md) and [Console OIDC](../guides/console-oidc.md).

## Shared feedback and disabled onboarding

The AI app no longer starts Driver or exposes replay from AppHeader. Existing data-console-route/data-tour attributes remain harmless compatibility hooks, not an enabled tour. Shared feedback lives in each child application and canonical assets; Host retains topbar/menu/lifecycle ownership. Headless modal Portals carry child scopeClass and nonmodal messages stay in the child overlay target. Preloaded settings-section changes do not remount or replay entrance animation; the first actual page entry still uses the original route lifecycle.

Native and embedded frontends are separate releases. The [modal audit](../guides/modal-motion-audit.md) confirms that current Console retains an older AI modal implementation than the independent AI application; the differing Motion pose originates in child code. It also records the then-existing Host CSS exclusion gap for marketing, OpenStock and Authentik. Current local Host source excludes all five surfaces through every Host stylesheet; see [Host design adoption](../guides/host-design-system.md). This is not a claim that the production stylesheet was replaced.

## Stable Shell brand font loading

Brand copy uses private Console Brand Heading/Caption/UI faces derived from the existing OFL Fraunces, Resource Han Rounded CN and Inter assets. This isolates font-face registration from child CSS without changing the typography roles or dimensions. index.html preloads three small WOFF2 subsets. prepareBrandFonts marks only brand-copy/version visibility pending until their FontFaceSet requests settle; the Shell, logo, menus and route bootstrap continue immediately. Full fonts remain available for unrelated content. scripts/build-brand-fonts.py preserves source glyph metrics, variable axes and license names, assigns private derivative names and records source/artifact digests. First visible brand geometry is verified under delayed cold requests; static CSS/type checks alone cannot establish the absence of a font swap. Native AI/QZ branding is not replaced by this Host-only boundary.


## Content font readiness

`utils/content-fonts.ts::prepareContentFonts` actively loads the computed font descriptors and glyphs used by the pending region, including input values/placeholders and open Shadow DOM. It also works before the remote mount becomes displayable. Requests settle by success or failure; there is no fixed font timeout that reveals content while its requested face is still downloading. Failed requests permit the browser fallback. This readiness check does not reduce font file sizes or replace the original font families.

Host Shift5 uses this helper instead of racing global `document.fonts.ready` against1800ms. After the remote mount and presentation render, RemoteApplication prepares the mounted content and original topbar target before publishing ready. Original navigation is published immediately and remains independent. AbortController releases an obsolete font wait on retry/unmount, so another project can mount without waiting for the abandoned download. Child routes and content added after initial mount remain owned by each application's own loading lifecycle; this Host change does not rewrite their native timing or fonts. Background fonts outside the pending region do not block it. Console home teleports its positioned20px DotMatrix outside the hidden route shell while this preparation is pending. Font/media readiness ends with the existing `nextPagePaint` boundary, whose timer fallback lets background tabs finish even when requestAnimationFrame is paused; font requests themselves still wait for their true terminal state.

Browser verification uses a local synthetic remote with five-second font responses, including a shadow-root face, a failed-font response and a project switch while waiting. Evidence is in ignored `output/font-cards/`; this is initial Host readiness coverage, not production acceptance for all native child routes.

## AI dashboard request failures

A child dashboard can finish mounting while its business snapshot request has failed; Host mount readiness alone is not proof that its content rendered. The AI child owns its persistent error/retry state and keeps previously loaded metrics on refresh failure. The Host keeps the same Shell and navigation. See [AI dashboard recovery](/Users/hinaw/sub2api-src/.llm-wiki/modules/embedded-design-system.md#dashboard-request-recovery). Runtime acceptance must assert actual dashboard cards and canvases, including a failed-request/retry scenario, separately from HTTP/manifest checks.


## authentik integration

The `/authentik/` namespace mounts the original Lit Admin/User routes, with their native permission-filtered menu, account controls, API/notification drawers and command palette. OAuth login and enrollment remain top-level IdP flows. The child publishes actual session roles; the Host does not grant API rights. Paths below `/authentik/if/admin/` and `/authentik/if/user/` remain owned by the authentik router, while the Host owns browser history.

The visible project name is `Authentik`; the lowercase project key, URL, API and OAuth identifiers are unchanged. Child `iconSvg` values preserve its currently rendered business-menu graphics through path prefixing and menu construction. The source is fork-local path mapping, not upstream's own SVG library; repeated category icons are intentional source reuse. The Host sanitizes paths/attributes before rendering and storing snapshots. The separate project mark derives from official authentik brand-assets v2.0.0 with original path geometry. Its neutral state inherits navigation color; hover, keyboard focus and current-project state use the official orange `#fd4b2d`. Other project icons use the existing accent blue. This Host brand exception is shared by sidebar and home cards, without changing generic design-system rules.

Navigation descriptors keep stable identity separate from destination: multiple native enterprise entries may lead to the same license page. `sidebarMenuOptions` uses the published unique key and `sidebarRouteKey` for navigation; Shell decoration preserves that route key. This prevents duplicate React keys without changing business targets. See [authentik module](/Users/hinaw/authentik/.llm-wiki/modules/console-microfrontend.md).

## OpenStock nested watchlist and image descriptors

OpenStock publishes overview, a portfolio parent with three page children, and a watchlist parent with stock children. Resource links remain in the application topbar. Only OpenStock uses the published home label and its watchlist parent is route-selectable: the text navigates to and opens the list from other pages, then toggles expansion on repeated clicks while already on that list. A separate sibling disclosure button always changes expansion without navigation. Generic project/category behavior stays unchanged. The three primary entries use actual SF outline/fill pairs.

`MicrofrontendNavigationItem.iconImage` carries a known stock logo through `navigationForHost`, `sidebarMenuOptions`, and navigation snapshot serialization. `navigation-icon.ts` accepts only a PNG data URL with strict base64 syntax and a32768-character bound; external URLs and SVG image data are rejected. Stock images render in the original16px icon slot as a50% circle with zero padding and object-fit:cover, matching OpenStock asset imagery. Image dimensions are explicitly bounded to16px, vertically centered in the normal32px menu row, with a single company name and ellipsis for long labels. No second ticker line is rendered. Menu/image presentation does not authorize any application action. Regression tests cover OpenStock home labeling and bounded image snapshot roundtrips.

## 模态滚动锁与普通菜单间距

桌面body[data-scroll-locked]仍保留16px自绘滚动轨道，margin-right为0，避免Radix锁滚动清除padding或双重补偿；移动端原有零padding!important继续覆盖。普通动作菜单由子应用保留非模态交互，真正模态编辑器仍锁滚动。

Motion普通子列表使用flex column/gap:2px，清除旧Naive内行1px margin；子树首部2px保留，末部margin-bottom为0，下一同级行由父列表gap提供2px。项目48px行、普通32px行与触摸命中合同保持。与canonical设计系统assets/styles及sidebar-motion/scrollbars专页同步。

## OpenStock资产分区

OpenStock发布总览、我的资产（资产数据/股票行情/个人设置）、自选股（公司叶子）的真实菜单树。Host保留该顺序、路径和子菜单，资产父项使用sidebarRouteSelectable，余额和凭据归属由子应用负责。总览使用GridCircle/GridCircleFill；项目图标不变。三个嵌套路径有独立fallback标题，个人设置不再从应用账户下拉菜单进入。真实权限和API校验继续属于OpenStock，菜单可见性不授权。

验证见[资产分区发布回执](../guides/openstock-portfolio-pages-release-20261102.json)。

资产三子页使用SF Regular GaugeWithNeedle、ChartLineUptrendXyaxisCircle、Gearshape及其真实Fill，16px原图标槽与32px菜单行保持。实际选中才Fill；OpenStock不重复提供页内三项导航或独立站历史页签。

OpenStock可按有效管理员声明发布独立`group:true`“后台”及`admin-system-settings`“系统设置”叶子；复用现有静态group渲染，不生成标题按钮、图标、箭头或折叠状态。Host为新叶子映射Gearshape/GearshapeFill，保留原路径`/openstock/admin/data-sources`；普通/匿名/过期声明不由Host补造后台。账户身份和设置控件属于子应用，实施与本地验证见[OpenStock权威](/Users/hinaw/openstock/agent.md)。

对应生产与恢复证据见[导航修正回执](../guides/openstock-sidebar-navigation-release-20261102.json)。

侧栏组件绘制动画以真实sticky aside（MotionRail layoutRoot）作为独立投影坐标根，nav上的layoutScroll仅补偿导航自身滚动；正文滚动和短页回顶不应驱动整栏纵向补偿。原layoutId共享面、宽度与子项variants保持。

行的 `layout="position"` 只按可见菜单树、有效披露和整栏折叠状态重测；纯路由选中、标题或图标更新不触发行弹簧。正文滚动到底的亚像素舍入不再被放大为多帧回弹。选中和悬浮共享面的 `layoutId` 不受此门控，真实子菜单展开仍以原弹簧重排行。

OpenStock 的正文切屏由子应用共享的 `PageTransition` 负责：保留动画终帧直到 ready DOM 已移除遮罩，再取消动画和发送就绪事件，避免遮罩恢复默认不透明状态一帧。宿主不另外覆盖或重放切屏。

## Native detail selection

`ConsoleNavigationItem.activePath` optionally associates a current native detail route with its list entry. `navigationForHost` prefixes the application namespace and accepts it only with an authenticated valid route; it does not replace `path`. `sidebarMenuOptions` exposes it as `sidebarActivePath`, and Motion checks the owning project when selecting that row. Safe per-tab snapshots preserve it only within the same project; anonymous publication and logout remove it. This is navigation presentation metadata, never an authorization grant.

Authentik publishes it using its native Admin route-name associations. User navigation uses the same feature/capability/license helper as its native portal; account settings remain in its original topbar. Its existing sidebar/topbar SVGs remain application-owned. Shared project disclosure keeps the original stagger/exit variants, including the late-menu terminal-state behavior; no new animation timing or generic group ancestor is introduced.

## 导航图形、字体与滚动高度

`src/apps/navigation-icon.ts` 只缓存经过原白名单过滤的 SVG 结果，按输入精确匹配。单项输入和输出最多 8192 个字符，最多保留 128 项。更大图形仍走原校验流程。`src/utils/content-fonts.ts` 用同一棵 DOM 遍历收集文本、输入框和 Shadow DOM 字形。`PageScrollbar.vue` 观察正文的实际尺寸，避免固定高度的 body 漏掉异步内容增高或缩回。
