// 侧边栏 / 组件绘制动画：运行用户附件的React Motion实现；Vue只传入菜单数据/路由事件。
import React, { Children, cloneElement, forwardRef, isValidElement, createContext, useContext, useId, useState, useEffect, useRef, useLayoutEffect, useImperativeHandle, useMemo, type HTMLAttributes, type ReactNode, type ReactElement, type MouseEvent, type Ref } from 'react'
import { motion, AnimatePresence, MotionContext, useReducedMotion, type HTMLMotionProps, type Variants } from 'framer-motion'
import { createPortal } from 'react-dom'
import { render as renderVue, h, type VNodeChild } from 'vue'
import type { MenuOption } from 'naive-ui'
import { SidebarSymbol } from './SidebarSymbol'
import type { SvgSymbolName } from '../utils/svg-symbols'
import { sidebarRowLayoutKey, SPRING_LAYOUT, SUBMENU_VARIANTS, SUBMENU_ITEM_VARIANTS, RAIL_TRANSITION, RAIL_CONTENT_VARIANTS, RAIL_STAGGER_VARIANTS, RAIL_LABEL_VARIANTS } from '../utils/sidebar-motion'
const cn=(...v:unknown[])=>v.filter(Boolean).join(' ')
// 侧边栏 / 组件绘制动画：入场终值释放filter层，避免共享背景跨行时遮住相邻行文字。
const SUBMENU_SHARED_ITEM_VARIANTS: Variants = {
 ...SUBMENU_ITEM_VARIANTS,
 open: { ...SUBMENU_ITEM_VARIANTS.open, transitionEnd: { filter: 'none' } },
}
interface SharedLayoutBgProps
  extends Omit<HTMLAttributes<HTMLElement>, "children">,
    Pick<HTMLMotionProps<"ul">, "variants" | "initial" | "animate" | "exit" | "transition"> {
  children: ReactNode;
  /** Semantic container used for the children. */
  as?: "div" | "ul";
  /** Tailwind class applied to the moving pill. Defaults to a subtle foreground tint. */
  pillClassName?: string;
  /** Horizontal inset of the pill relative to each row (px). Default 20. */
  inset?: number;
  /** Optional positioning override for the pill wrapper inside each item. */
  pillContainerClassName?: string;
}

const variants: Variants = {
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  exit: (isActive: boolean) =>
    !isActive ? { opacity: 0, filter: "blur(6px)" } : {},
};

const reducedVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: (isActive: boolean) => (!isActive ? { opacity: 0 } : {}),
};

const SharedLayoutBg = forwardRef<HTMLElement, SharedLayoutBgProps>(
  function SharedLayoutBg(
    {
      children,
      as = "div",
      className,
      onMouseLeave,
      pillClassName,
      pillContainerClassName,
      inset = 20,
      ...props
    },
    forwardedRef,
  ) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const uid = useId();
  const reduce = useReducedMotion();

    const renderedChildren = Children.toArray(children)
      .filter(isValidElement)
      .map((child, index) => {
        const el = child as ReactElement<{
          className?: string;
          onMouseEnter?: () => void;
          children?: ReactNode;
        }>;
        const childKey = el.key ? String(el.key) : `item-${index}`;
        return cloneElement(
          el,
          {
            key: childKey,
            className: cn("relative", el.props.className),
            onMouseEnter: () => {
              el.props.onMouseEnter?.();
              setActiveId(childKey);
            },
          },
          <>
            <AnimatePresence custom={activeId !== null}>
              {activeId !== null ? (
                <motion.div
                  variants={reduce ? reducedVariants : variants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  custom={activeId !== null}
                  className={cn(
                    "pointer-events-none absolute inset-y-0",
                    pillContainerClassName,
                  )}
                  style={{ left: -inset, right: -inset }}
                >
                  {activeId === childKey ? (
                    <motion.div
                      layoutId={`shared-bg-${uid}`}
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                      className={cn(
                        "pointer-events-none h-full w-full rounded-2xl bg-muted/80",
                        pillClassName,
                      )}
                    />
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>
            <div className="relative z-10 sidebar-motion-content">{el.props.children}</div>
          </>,
        );
      });

    const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
      setActiveId(null);
      onMouseLeave?.(event);
    };

    // layoutRoot scopes the pill's layout projection to this list, so fixed or
    // scrolled ancestors can't smear scroll offsets into its movement.
    return as === "ul" ? (
      <motion.ul
        {...(props as HTMLMotionProps<"ul">)}
        ref={forwardedRef as Ref<HTMLUListElement>}
        layoutRoot
        onMouseLeave={handleMouseLeave}
        className={cn("flex w-full flex-col", className)}
      >
        {renderedChildren}
      </motion.ul>
    ) : (
      <motion.div
        {...(props as HTMLMotionProps<"div">)}
        ref={forwardedRef as Ref<HTMLDivElement>}
        layoutRoot
        onMouseLeave={handleMouseLeave}
        className={cn("flex w-full flex-col", className)}
      >
        {renderedChildren}
      </motion.div>
    );
  },
);

// 侧边栏：Vue label/icon渲染函数在独占叶节点挂载，不改变Motion组件树与父子variants。
function VueContent({item,icon=false}:{item:MenuOption;icon?:boolean}) {
 const ref=useRef<HTMLSpanElement>(null)
 useLayoutEffect(()=>{const el=ref.current;if(!el)return;const value=icon?item.icon:item.label
  renderVue(h('span',typeof value==='function'?[value(item) as VNodeChild]:[value as VNodeChild]),el)
  return()=>renderVue(null,el)
 },[item,icon])
 return <span ref={ref}/>
}
// 侧边栏 / 组件绘制动画：桌面与抽屉都由同一Motion父级安排30ms错峰；逐项指定animate会绕过这一顺序。
const RailVariantContext=createContext<React.ContextType<typeof MotionContext>>({})
function RailVariantScope({children}:{children:ReactNode}) {
 const rail=useContext(MotionContext)
 return <RailVariantContext.Provider value={rail}>{children}</RailVariantContext.Provider>
}
function RailLabel({item,collapsed,reduce,projectChild}:{item:MenuOption;collapsed:boolean;reduce:boolean;projectChild:boolean}) {
 const rail=useContext(RailVariantContext)
 const label=<motion.span variants={reduce?undefined:RAIL_LABEL_VARIANTS} initial={projectChild?false:undefined} animate={reduce?{x:0,opacity:collapsed?0:1}:undefined} className="n-menu-item-content-header" aria-hidden={collapsed}>{!collapsed&&<VueContent item={item}/>}</motion.span>
 // 项目披露的y/blur仍由物理父行执行；文字回接整栏祖先，避免open/closed同名状态串用。
 return projectChild?<MotionContext.Provider value={rail}>{label}</MotionContext.Provider>:label
}
// 侧边栏 / 组件绘制动画：sticky壳层是投影坐标根，正文滚动或短页回顶不补偿到整栏；nav独立layoutScroll。
// 附件2的根motion直接驱动现有aside，React菜单树仍在此真实DOM祖先内；不再跨两套动画引擎。
const ExistingRail=forwardRef<HTMLElement,{target:HTMLElement;children?:ReactNode}>(function ExistingRail({target,children},ref){useImperativeHandle(ref,()=>target,[target]);return <>{children}</>})
const MotionRail=motion.create(ExistingRail)
const MotionScroll=motion.create(ExistingRail)
export interface SidebarMotionProps {host:HTMLElement;options:MenuOption[];value?:string|number;projectKey?:string;collapsed:boolean;footerLabelTarget?:HTMLElement|null;animateOnMount?:boolean;expandedKeys:Array<string|number>;select:(item:MenuOption)=>void;toggle:(item:MenuOption)=>void}
type SidebarRowProps = SidebarMotionProps & { rowLayoutKey: string }
export function SidebarMotion(props:SidebarMotionProps){
 const reduce=useReducedMotion(),uid=useId(),rail=props.host.closest<HTMLElement>('.app-sider')
 const [mountRevealOpen,setMountRevealOpen]=useState(!props.animateOnMount)
 useEffect(()=>{if(props.animateOnMount)setMountRevealOpen(true)},[props.animateOnMount])
 const groups=groupItems(props.options)
 const rowLayoutKey=useMemo(()=>sidebarRowLayoutKey(props.options,props.expandedKeys,props.collapsed),[props.options,props.expandedKeys,props.collapsed])
 // 侧边栏 / 组件绘制动画：移动Drawer每次挂载时也从closed进入open；不改变Drawer自身滑入，只让菜单文字按Console顺序揭示。
 return <MotionRail target={rail??props.host} layoutRoot initial={false} animate={props.collapsed?'closed':mountRevealOpen?'open':'closed'} variants={rail?{open:{width:'264px'},closed:{width:'72px'}}:{open:{},closed:{}}} transition={reduce?{duration:0}:RAIL_TRANSITION}>
  <motion.div variants={RAIL_CONTENT_VARIANTS}>
   <MotionScroll target={props.host.closest<HTMLElement>('nav')??props.host} layoutScroll>
   <motion.div className="n-menu motion-sidebar-menu" role="menu" variants={RAIL_STAGGER_VARIANTS}>
    <RailVariantScope>{renderGroups(groups,{...props,rowLayoutKey},uid+'-active',!!reduce)}</RailVariantScope>
    {/* 侧边栏 / 组件绘制动画：portal只迁移DOM位置，footer文字仍继承同一整栏错峰与x/opacity。 */}
    {props.footerLabelTarget&&createPortal(<motion.span className="sidebar-footer-motion-label" variants={reduce?undefined:RAIL_LABEL_VARIANTS} animate={reduce?{x:0,opacity:props.collapsed?0:1}:undefined} transition={reduce?{duration:0}:undefined}>收起侧栏</motion.span>,props.footerLabelTarget)}
   </motion.div>
   </MotionScroll>
  </motion.div>
 </MotionRail>
}
// 侧边栏 / 组件绘制动画：同级相邻普通入口或项目各自共用列表，保留2px行间隙与连续悬浮面；静态分组独立。
function groupItems(options:MenuOption[]){
 const visible=options.filter(item=>item.show!==false)
 const groups:Array<{key:string;group:boolean;item:MenuOption;items:MenuOption[]}>=[]
 visible.forEach((item,index)=>{
  const previous=groups.at(-1)
  if(previous&&!item.type&&!previous.item.type&&!!item.sidebarProject===!!previous.item.sidebarProject){previous.items.push(item);return}
  groups.push({key:String(item.key??index),group:item.type==='group',item,items:(item.type==='group'?item.children??[]:[item]).filter(child=>child.show!==false).map(child=>item.disabled?{...child,disabled:true}:child)})
 })
 return groups
}
// 组件绘制动画：首次披露保留父级错峰；已挂载列表随后收到异步菜单时跳过旧的closed快照。
function ProjectChildren({items,props,activeId,reduce}:{items:MenuOption[];props:SidebarRowProps;activeId:string;reduce:boolean}) {
 const mounted=useRef(false)
 useLayoutEffect(()=>{mounted.current=true},[])
 return <>{renderGroups(groupItems(items),props,activeId,reduce,true,mounted.current)}</>
}
// 侧边栏 / 组件绘制动画：悬浮增强必须接到实际li，不能把只返回Fragment的中间组件当菜单行。
const SubmenuChildren = forwardRef<HTMLElement, {items:MenuOption[];props:SidebarRowProps;activeId:string;reduce:boolean}>(function SubmenuChildren({items,props,activeId,reduce},ref) {
 const mounted=useRef(false)
 useLayoutEffect(()=>{mounted.current=true},[])
 return <SharedLayoutBg ref={ref} as="ul" inset={0} pillClassName="sidebar-hover-projection" pillContainerClassName="sidebar-hover-container" className="n-submenu-children sidebar-submenu-motion-list" role="menu" variants={reduce?undefined:SUBMENU_VARIANTS} initial={reduce?false:'closed'} animate={reduce?{opacity:1}:'open'} exit={reduce?{opacity:0}:'closed'} transition={reduce?{duration:.12}:undefined}>
  {items.map(item=>renderItem({...props,item,activeId,reduce,nested:true,late:mounted.current}))}
 </SharedLayoutBg>
})

function renderGroups(groups:ReturnType<typeof groupItems>,props:SidebarRowProps,activeId:string,reduce:boolean,projectChild=false,late=false){
 return groups.map(group=><div key={group.key} className={group.group?'n-menu-item-group':undefined}>
  {group.group&&<div className="n-menu-item-group-title"><VueContent item={group.item}/></div>}
  <SharedLayoutBg as="ul" inset={0} pillClassName="sidebar-hover-projection" pillContainerClassName={group.items[0]?.sidebarProject?'sidebar-hover-container sidebar-project-hover-container':'sidebar-hover-container'} className="sidebar-motion-list">
   {group.items.map(item=>item.type==='divider'?<hr key={String(item.key)} className="sidebar-menu-divider"/>:renderItem({...props,item,activeId,reduce,projectChild,late}))}
  </SharedLayoutBg>
 </div>)
}
function renderItem({item,activeId,reduce,nested=false,projectChild=false,late=false,...props}:SidebarRowProps&{item:MenuOption;activeId:string;reduce:boolean;nested?:boolean;projectChild?:boolean;late?:boolean}){
 const children=item.children?.filter(child=>child.show!==false).map(child=>item.disabled?{...child,disabled:true}:child)
 const project=!!item.sidebarProject,expandable=project||!!children?.length,open=(project||!props.collapsed)&&props.expandedKeys.includes(item.key as string|number)
 const contains=(it:MenuOption):boolean=>((String(it.sidebarRouteKey??it.key)===String(props.value)||it.sidebarActivePath===props.value)&&(!it.sidebarProjectOwner||it.sidebarProjectOwner===props.projectKey))||!!it.children?.some(contains)
 const active=project?item.sidebarProjectKey===props.projectKey:contains(item),label=String(item.sidebarLabel??(typeof item.label==='string'?item.label:item.key))
 // 侧边栏：已在父菜单页面时整行切换展开；从其他页面点击则展开并导航，箭头只控制披露。
 const choose=()=>{if(item.disabled)return;if(expandable&&item.sidebarRouteSelectable&&item.sidebarRouteKey){if(String(item.sidebarRouteKey)===String(props.value)){props.toggle(item)}else{if(!open)props.toggle(item);props.select(item)}}else(expandable?props.toggle:props.select)(item)}
 const content=<>
  <div className={cn("n-menu-item sidebar-row-track",project&&"sidebar-project-row",!!item.sidebarRouteSelectable&&"sidebar-route-parent")}>
   <button type="button" data-testid={item.sidebarRouteSelectable?'openstock-watchlist-route':undefined} data-console-route={String(item.sidebarRouteKey??item.key).startsWith('/')?String(item.sidebarRouteKey??item.key):undefined} className={cn('n-menu-item-content',project&&'sidebar-project-route',!expandable&&active&&'n-menu-item-content--selected',expandable&&active&&'n-menu-item-content--child-active')} disabled={!!item.disabled} aria-current={project&&active?'location':(!expandable&&active)||(item.sidebarRouteSelectable&&String(item.sidebarRouteKey)===String(props.value))?'page':undefined} aria-expanded={expandable?open:undefined} aria-controls={project?activeId+'-project-'+String(item.key):undefined} aria-label={project||props.collapsed?label:undefined} title={project||props.collapsed?label:undefined} onClick={choose}>
    {active&&<motion.span layoutId={activeId} transition={reduce?{duration:0}:SPRING_LAYOUT} className="sidebar-active-projection" aria-hidden="true"/>}
    {item.sidebarSymbol?<span className={project?'sidebar-project-icon':'n-menu-item-content__icon'} aria-hidden="true"><SidebarSymbol name={item.sidebarSymbol as SvgSymbolName} selectedName={item.sidebarSelectedSymbol as SvgSymbolName|undefined} active={active} open={open} expandable={expandable} reduce={reduce}/></span>:project?<span className="sidebar-project-icon" aria-hidden="true">{item.icon?<VueContent item={item} icon/>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>}</span>:item.icon?<span className="n-menu-item-content__icon" aria-hidden="true"><VueContent item={item} icon/></span>:<span className="sidebar-empty-icon" aria-hidden="true"/>}
    {/* 侧边栏 / 组件绘制动画：项目披露移动整行；文字仅响应整栏状态，不继承项目open/closed。 */}
    {project?<span className="n-menu-item-content-header sidebar-project-copy"><strong>{label}</strong>{!!item.sidebarCaption&&<small>{String(item.sidebarCaption)}</small>}</span>:nested?<span className="n-menu-item-content-header"><VueContent item={item}/></span>:<RailLabel item={item} collapsed={props.collapsed} reduce={reduce} projectChild={projectChild}/>}
    {expandable&&!item.sidebarRouteSelectable&&<motion.span className="sidebar-motion-arrow" aria-hidden="true" initial={false} animate={{opacity:props.collapsed?0:1,rotate:open?90:0,x:props.collapsed?4:0}} transition={reduce?{duration:0}:SPRING_LAYOUT}><i className="sidebar-chevron"/></motion.span>}
   </button>
   {expandable&&!!item.sidebarRouteSelectable&&!props.collapsed&&<button type="button" className="sidebar-parent-disclosure" data-testid="openstock-watchlist-disclosure" aria-label={`${open?'收起':'展开'}${label}`} aria-expanded={open} disabled={!!item.disabled} onClick={()=>props.toggle(item)}><motion.span className="sidebar-motion-arrow" aria-hidden="true" initial={false} animate={{rotate:open?90:0}} transition={reduce?{duration:0}:SPRING_LAYOUT}><i className="sidebar-chevron"/></motion.span></button>}
  </div>
  {expandable&&<AnimatePresence initial={false} mode="popLayout">
   {/* 侧边栏 / 组件绘制动画：子菜单独立复用源码悬浮面与选中面，保留原展开/退出variants。 */}
   {open&&(project?<motion.div key="project-content" id={activeId+'-project-'+String(item.key)} className="sidebar-project-content" role="group" aria-label={label+'导航'} variants={reduce?undefined:SUBMENU_VARIANTS} initial={reduce?false:'closed'} animate={reduce?{opacity:1}:'open'} exit={reduce?{opacity:0}:'closed'} transition={reduce?{duration:.12}:undefined}>
    {/* 加载反馈：身份与原菜单准备期间不先输出匿名首页，准备完成一次揭示。 */}
    {item.sidebarProjectLoading ? <div className="sidebar-project-loading" role="status" aria-label="加载导航"><span className="dot-matrix-loader" aria-hidden="true" /></div> : <ProjectChildren items={children??[]} props={props} activeId={activeId+'-project-'+String(item.key)} reduce={reduce}/>}
   </motion.div>:<SubmenuChildren key="sidebar-submenu" items={children!} props={props} activeId={activeId+'-sub-'+String(item.key)} reduce={reduce}/>)}
  </AnimatePresence>}
 </>
 // 附件1：Motion li的layout与整项子variants保持原层级；每级SharedLayoutBg独立增强直接子项。
 // 组件绘制动画：异步加入已展开菜单的行从当前终态挂载，不继承父级首次closed快照；退出仍由父级variants编排。
 return <motion.li key={String(item.key)} initial={late?false:undefined} className={cn(project?'sidebar-project-section':expandable?'n-submenu':'n-menu-item sidebar-leaf','sidebar-motion-item')} role={expandable?'group':'none'} aria-expanded={expandable?open:undefined} layout={!nested&&!reduce?'position':undefined} layoutDependency={props.rowLayoutKey} transition={!nested?(reduce?{duration:0}:SPRING_LAYOUT):undefined} variants={(nested||projectChild)&&!reduce?SUBMENU_SHARED_ITEM_VARIANTS:undefined}>
  {content}
 </motion.li>
}
