import { useEffect,useState } from "react";
import { useTranslation } from "react-i18next";
import { Newspaper, RefreshCw, ExternalLink, Search } from "lucide-react";
import { Button } from "./ui/button";import { Input } from "./ui/input";import { PageHeading } from "./FarmWorkspace";
interface Article{title:string;link:string;source:string;publishedAt:string}
interface Feed{articles:Article[];retrievedAt:string;source:string}
function validFeed(x:unknown):x is Feed{
  if(!x||typeof x!=="object")return false;const d=x as Feed;
  return typeof d.source==="string"&&Number.isFinite(Date.parse(d.retrievedAt))&&Array.isArray(d.articles)&&d.articles.length<=24&&d.articles.every(a=>a&&typeof a.title==="string"&&typeof a.source==="string"&&typeof a.link==="string"&&a.link.startsWith("https://")&&Number.isFinite(Date.parse(a.publishedAt)));
}
export function FarmNews(){
 const {t,i18n}=useTranslation();const lang=i18n.resolvedLanguage?.split("-")[0]||"en";
 const [feed,setFeed]=useState<Feed|null>(null),[busy,setBusy]=useState(true),[stale,setStale]=useState(false),[search,setSearch]=useState(""),[revision,setRevision]=useState(0);
 useEffect(()=>{const c=new AbortController();let disposed=false;setBusy(true);setStale(false);setFeed(null);
 const key="wv-news-cache-"+lang;
 try{const raw=JSON.parse(localStorage.getItem(key)||"null");if(validFeed(raw)){setFeed(raw);setStale(true);}}catch{}
 const timer=setTimeout(()=>c.abort(),14000);
 fetch("/api/news?lang="+encodeURIComponent(lang),{signal:c.signal}).then(async r=>{if(!r.ok)throw Error();const d=await r.json();if(!validFeed(d))throw Error();if(disposed)return;setFeed(d);setStale(false);try{localStorage.setItem(key,JSON.stringify(d))}catch{}}).catch(()=>{if(!disposed)setStale(true)}).finally(()=>{clearTimeout(timer);if(!disposed)setBusy(false)});
 return()=>{disposed=true;c.abort();clearTimeout(timer)};
 },[lang,revision]);
 useEffect(()=>{const id=setInterval(()=>setRevision(v=>v+1),15*60*1000);return()=>clearInterval(id)},[]);
 const articles=feed?.articles.filter(a=>(a.title+" "+a.source).toLowerCase().includes(search.toLowerCase()))||[];
 return <><PageHeading title={t("v2.news")} description={t("v2.newsDesc")} action={<Button variant="outline" disabled={busy} onClick={()=>setRevision(v=>v+1)}><RefreshCw size={16} className={"mr-2 "+(busy?"animate-spin":"")}/>{t("v2.refresh")}</Button>}/>
 <div className="wv-panel p-4 mb-4 flex items-center gap-3 flex-wrap"><Search size={19} className="text-muted-foreground"/><Input className="max-w-sm" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("v2.searchNews")} aria-label={t("v2.searchNews")}/><div className="text-xs text-muted-foreground ml-auto">{feed&&<>{feed.source} · {new Date(feed.retrievedAt).toLocaleString(lang,{timeZone:"Asia/Kolkata"})} IST</>}</div></div>
 {busy&&<p role="status" className="text-sm text-muted-foreground mb-3">{t("v2.loadingNews")}</p>}
 {stale&&!busy&&<p role="status" className="text-sm rounded-lg border p-3 mb-4 text-muted-foreground">{t(feed?"v2.cachedNews":"v2.newsUnavailable")}</p>}
 {articles.length>0?<div className="grid md:grid-cols-2 gap-3">{articles.map(a=><a className="wv-panel flex gap-4 p-4 hover:border-primary min-w-0" href={a.link} key={a.link} target="_blank" rel="noopener noreferrer"><span className="wv-icon-tile shrink-0"><Newspaper size={22}/></span><div className="flex-1 min-w-0"><h2 className="font-bold leading-snug break-words">{a.title}</h2><p className="text-xs text-muted-foreground mt-2">{a.source} · {new Date(a.publishedAt).toLocaleDateString(lang)}</p></div><ExternalLink size={16} className="text-muted-foreground shrink-0"/></a>)}</div>:!busy&&<div className="wv2-empty"><Newspaper size={30}/><p>{t("v2.noNews")}</p></div>}
 <section className="wv-panel p-5 mt-4"><h2 className="font-bold mb-2">{t("v2.newsSources")}</h2><div className="flex flex-wrap gap-3"><a className="wv2-inline-link" href="https://agrowon.esakal.com/" target="_blank" rel="noopener noreferrer">Agrowon<ExternalLink size={14}/></a><a className="wv2-inline-link" href="https://www.pib.gov.in/" target="_blank" rel="noopener noreferrer">Press Information Bureau<ExternalLink size={14}/></a></div></section></>
}
