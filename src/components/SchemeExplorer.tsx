import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Landmark, ExternalLink, Shield, Wallet, FlaskConical, Tractor, Search, Globe2 } from "lucide-react";
import { PageHeading } from "./FarmWorkspace";
import { Input } from "./ui/input";
const schemes=[
 {id:"pmkisan",category:"income",icon:Wallet,url:"https://pmkisan.gov.in/",name:"PM-KISAN"},
 {id:"pmfby",category:"insurance",icon:Shield,url:"https://www.pmfby.gov.in/",name:"PMFBY"},
 {id:"soilcard",category:"soil",icon:FlaskConical,url:"https://soilhealth.dac.gov.in/",name:"Soil Health Card"},
 {id:"mahadbt",category:"equipment",icon:Tractor,url:"https://mahadbt.maharashtra.gov.in/",name:"MahaDBT"},
 {id:"myscheme",category:"all",icon:Globe2,url:"https://www.myscheme.gov.in/",name:"myScheme"},
] as const;
export function SchemeExplorer(){
 const {t}=useTranslation();const [query,setQuery]=useState(""),[category,setCategory]=useState("all");
 const visible=schemes.filter(s=>(category==="all"||s.category===category)&&(s.name+" "+t("v2.scheme_"+s.id)+" "+t("v2.cat_"+s.category)).toLowerCase().includes(query.toLowerCase()));
 return <><PageHeading title={t("v2.schemes")} description={t("v2.schemeDesc")}/><div className="wv-panel p-4 mb-5 flex flex-wrap gap-3"><div className="relative flex-1 min-w-[180px]"><Search size={17} className="absolute left-3 top-3 text-muted-foreground"/><Input className="pl-9" aria-label={t("v2.searchSchemes")} placeholder={t("v2.searchSchemes")} value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={category} onChange={e=>setCategory(e.target.value)} aria-label={t("v2.category")} className="h-10 border bg-background rounded-md px-3">{["all","income","insurance","soil","equipment"].map(k=><option key={k} value={k}>{t("v2.cat_"+k)}</option>)}</select></div>
 <div className="grid md:grid-cols-2 gap-3">{visible.map(s=><article key={s.id} className="wv-panel p-5 flex flex-col gap-3"><div className="flex items-center justify-between gap-3"><span className="wv-icon-tile"><s.icon size={22}/></span><span className="text-xs rounded-full bg-secondary px-3 py-1">{t("v2.cat_"+s.category)}</span></div><h2 className="font-bold text-lg">{s.name}</h2><p className="text-sm text-muted-foreground flex-1">{t("v2.scheme_"+s.id)}</p><a className="wv2-inline-link" href={s.url} target="_blank" rel="noopener noreferrer">{t("v2.officialPortal")}<ExternalLink size={16}/></a></article>)}</div>{!visible.length&&<div className="wv2-empty"><Landmark size={30}/><p>{t("v2.noSchemes")}</p></div>}<p className="mt-5 text-xs text-muted-foreground">{t("v2.schemeCaution")}</p></>
}
