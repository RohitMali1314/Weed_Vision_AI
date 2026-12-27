import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Activity, ArrowRight, CalendarDays, ChartNoAxesCombined, CloudSun, FlaskConical, House, Landmark, Leaf, Menu, MessageCircle, Newspaper, ScanLine, ShoppingBasket, Sprout, TrendingUp, X, History, ShieldCheck, ChevronRight, Clock3 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSelector } from "./LanguageSelector";
import { BackendStatus } from "./BackendStatus";
import { NOTEBOOK_KEY, readNotebook, emptyNotebook, todayLocal, sortTasks } from "@/lib/farmNotebook";
import { Button } from "@/components/ui/button";

export const pages = [
  {id:"home",icon:House}, {id:"scan",icon:ScanLine}, {id:"crops",icon:Sprout},
  {id:"calendar",icon:CalendarDays}, {id:"history",icon:History}, {id:"analytics",icon:ChartNoAxesCombined},
  {id:"market",icon:TrendingUp}, {id:"weather",icon:CloudSun}, {id:"soil",icon:FlaskConical},
  {id:"news",icon:Newspaper}, {id:"schemes",icon:Landmark}, {id:"assistant",icon:MessageCircle},
  {id:"store",icon:ShoppingBasket}, {id:"feedback",icon:ShieldCheck},
] as const;
export type FarmPage = typeof pages[number]["id"];
function currentPage(): FarmPage {
  const h=window.location.hash.slice(1);
  const alias: Record<string,FarmPage>={top:"home",results:"scan",resources:"schemes"};
  return alias[h] || (pages.some(p=>p.id===h) ? h as FarmPage : "home");
}
export function useFarmPage() {
  const [page,setPage]=useState<FarmPage>(currentPage);
  useEffect(()=>{
    const handle=()=>{setPage(currentPage());window.scrollTo({top:0,behavior:"instant"});};
    window.addEventListener("hashchange",handle);
    return ()=>window.removeEventListener("hashchange",handle);
  },[]);
  return page;
}
export function useLocalNotebook(){
  const read=()=>{try{return {data:readNotebook(localStorage.getItem(NOTEBOOK_KEY)),ok:true}}catch{return {data:emptyNotebook(),ok:false}}};
  const [state,setState]=useState(read);
  useEffect(()=>{const refresh=()=>setState(read());window.addEventListener("storage",refresh);window.addEventListener("wv-notebook-change",refresh);return()=>{window.removeEventListener("storage",refresh);window.removeEventListener("wv-notebook-change",refresh)}},[]);
  return state;
}
const mobileIds: FarmPage[]=["home","scan","crops","market"];
export function FarmWorkspace({page,children}:{page:FarmPage;children:ReactNode}){
  const {t}=useTranslation();
  const [menu,setMenu]=useState(false);
  const [online,setOnline]=useState(navigator.onLine);
  useEffect(()=>{setMenu(false)},[page]);
  useEffect(()=>{const sync=()=>setOnline(navigator.onLine);window.addEventListener("online",sync);window.addEventListener("offline",sync);return()=>{window.removeEventListener("online",sync);window.removeEventListener("offline",sync)}},[]);
  useEffect(()=>{if(!menu)return;const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false)};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[menu]);
  const nav=(p:typeof pages[number])=><a key={p.id} href={"#"+p.id} onClick={()=>setMenu(false)} aria-current={page===p.id?"page":undefined} className={"wv2-nav "+(page===p.id?"active":"")}><p.icon size={19} strokeWidth={1.8}/><span>{t("v2."+p.id)}</span>{page===p.id&&<span className="wv2-nav-dot"/>}</a>;
  return <div className="wv-home wv2-shell min-h-screen">
    <a className="sr-only focus:not-sr-only focus:fixed focus:z-[90] focus:p-2 focus:bg-card" href="#workspace-main" onClick={e=>{e.preventDefault();document.getElementById("workspace-main")?.focus();}}>{t("v2.skip")}</a>
    <aside className="wv2-sidebar" aria-label={t("upgrade.navigation")}>
      <a href="#home" className="wv2-brand"><span className="wv2-logo"><Leaf size={25}/></span><span><strong>WeedVision<span className="text-primary"> AI</span></strong><small>{t("v2.brandLine")}</small></span></a>
      <nav className="wv2-links" aria-label={t("upgrade.navigation")}>
        <div className="wv2-nav-label">{t("v2.workspace")}</div>{pages.slice(0,6).map(nav)}
        <div className="wv2-nav-label">{t("v2.resources")}</div>{pages.slice(6).map(nav)}
      </nav>
      <div className="wv2-sidebar-foot"><span className={"wv2-status-dot "+(!online?"offline":"")}/>{t(online?"v2.connected":"v2.offline")}<small>{t("v2.noLogin")}</small></div>
    </aside>
    <div className="wv2-content">
      <header className="wv2-header">
        <a className="wv2-brand mobile-brand" href="#home"><span className="wv2-logo"><Leaf size={21}/></span><strong>WeedVision AI</strong></a>
        <div className="wv2-breadcrumb"><a href="#home">{t("v2.workspace")}</a><ChevronRight size={15}/><strong>{t("v2."+page)}</strong></div>
        <div className="flex items-center gap-2"><span className="wv2-connection hidden sm:inline-flex"><span className={"wv2-status-dot "+(!online?"offline":"")}/>{t(online?"v2.connected":"v2.offline")}</span><ThemeToggle/><LanguageSelector/></div>
      </header>
      {!online&&<div className="wv2-offline" role="status">{t("v2.offlineNotice")}</div>}
      <main id="workspace-main" tabIndex={-1} className="wv2-main">{children}</main>
      <footer className="wv2-footer"><span>WeedVision AI · {t("footer.tagline")}</span><span>Rohit Mali · Sakshi Padalkar · Shivam Narevekar</span></footer>
    </div>
    <nav className="wv2-bottom" aria-label={t("upgrade.navigation")}>{mobileIds.map(id=>{const item=pages.find(p=>p.id===id)!;return <a key={id} className={page===id?"active":""} aria-current={page===id?"page":undefined} href={"#"+id}><item.icon size={21}/><span>{t("v2."+id)}</span></a>})}<button aria-expanded={menu} aria-label={t("v2.more")} onClick={()=>setMenu(v=>!v)}><Menu size={21}/><span>{t("v2.more")}</span></button></nav>
    {menu&&<div className="wv2-menu-backdrop" onClick={()=>setMenu(false)}><section role="dialog" aria-modal="true" aria-label={t("v2.more")} className="wv2-mobile-menu" onClick={e=>e.stopPropagation()}><div className="flex justify-between items-center mb-3"><h2 className="font-bold text-lg">{t("v2.more")}</h2><Button autoFocus aria-label={t("v2.close")} variant="ghost" size="icon" onClick={()=>setMenu(false)}><X size={20}/></Button></div><div className="grid grid-cols-2 gap-1">{pages.map(nav)}</div></section></div>}
  </div>
}
export function PageHeading({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <div className="wv2-page-heading"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</div>}
export function FarmHome(){
  const {t,i18n}=useTranslation();
  const {data,ok}=useLocalNotebook();
  const now=todayLocal();
  const active=data.crops.filter(c=>c.stage!=="harvested"), pending=data.tasks.filter(x=>!x.done), due=pending.filter(x=>x.date<=now);
  const date=new Intl.DateTimeFormat(i18n.resolvedLanguage||"en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
  const quick: Array<{id:FarmPage;icon:typeof ScanLine;desc:string;color:string}>=[{id:"scan",icon:ScanLine,desc:"scanQuick",color:"green"},{id:"market",icon:TrendingUp,desc:"marketQuick",color:"gold"},{id:"weather",icon:CloudSun,desc:"weatherQuick",color:"blue"},{id:"crops",icon:Sprout,desc:"cropsQuick",color:"green"},{id:"soil",icon:FlaskConical,desc:"soilQuick",color:"gold"},{id:"schemes",icon:Landmark,desc:"schemesQuick",color:"blue"}];
  return <div className="wv2-home">
    <div className="wv2-home-greeting"><div><p className="text-xs font-semibold text-muted-foreground">{date}</p><h1>{t("v2.greeting")}</h1><p className="text-sm text-muted-foreground">{t("v2.homeSubtitle")}</p></div><BackendStatus/></div>
    <div className="wv2-home-hero"><div className="wv2-hero-copy"><span className="wv2-hero-tag"><Activity size={15}/> {t("upgrade.kicker")}</span><h2>{t("v2.hero")}</h2><p>{t("v2.heroDesc")}</p><a href="#scan" className="wv2-hero-button"><ScanLine size={19}/>{t("upgrade.startScan")}<ArrowRight size={17}/></a></div><div className="wv2-hero-photo"><img src="/field-hero.webp" alt={t("upgrade.fieldImageAlt")} width="1080" height="720"/><span>{t("upgrade.illustrativePhoto")}</span></div></div>
    {!ok&&<p role="alert" className="text-sm text-destructive">{t("notebook.readError")}</p>}
    <div className="wv2-metrics">
      {[{icon:Sprout,key:"notebook.activeCrops",value:active.length},{icon:Leaf,key:"notebook.totalArea",value:active.reduce((s,c)=>s+c.area,0).toLocaleString(i18n.resolvedLanguage,{maximumFractionDigits:2})},{icon:CalendarDays,key:"notebook.pendingTasks",value:pending.length},{icon:Clock3,key:"v2.dueTasks",value:due.length}].map(({icon:Icon,key,value})=><div key={key} className="wv2-metric"><div className="wv2-metric-icon"><Icon size={19}/></div><div><div className="wv2-metric-value">{ok?value:"—"}</div><p>{t(key)}</p></div></div>)}
    </div>
    <div className="wv2-home-grid">
      <section className="min-w-0"><div className="wv2-section-title"><h2>{t("v2.quickActions")}</h2><span>{t("v2.dailyTools")}</span></div><div className="wv2-tools">{quick.map(({id,icon:Icon,desc,color})=><a href={"#"+id} key={id} className="wv2-tool"><span className={"wv2-tool-icon "+color}><Icon size={22}/></span><strong>{t("v2."+id)}</strong><p>{t("v2."+desc)}</p><ArrowRight size={16} className="wv2-tool-arrow"/></a>)}</div></section>
      <section className="wv2-today"><div className="wv2-section-title"><h2>{t("v2.fieldPlan")}</h2><a href="#calendar">{t("v2.viewCalendar")} <ChevronRight size={15}/></a></div>{pending.length? <div className="space-y-2">{sortTasks(pending).slice(0,4).map(x=><a key={x.id} href="#calendar" className="wv2-task-preview"><span className={"wv2-task-mark "+(x.date<=now?"due":"")}/><span><strong>{x.title}</strong><small>{data.crops.find(c=>c.id===x.cropId)?.name} · {x.date}</small></span></a>)}</div>:<div className="wv2-empty"><CalendarDays size={31}/><h3>{t("v2.noTasks")}</h3><p>{t("v2.noTasksDesc")}</p><a className="wv2-inline-link" href="#crops">{t("notebook.addCrop")} <ArrowRight size={15}/></a></div>}
      <div className="wv2-mini-links"><a href="#news"><Newspaper size={18}/>{t("v2.news")}<ChevronRight size={16}/></a><a href="#assistant"><MessageCircle size={18}/>{t("v2.assistant")}<ChevronRight size={16}/></a><a href="#analytics"><ChartNoAxesCombined size={18}/>{t("v2.analytics")}<ChevronRight size={16}/></a></div></section>
    </div>
  </div>
}
