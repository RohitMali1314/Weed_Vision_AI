import { useEffect, useMemo, useState } from "react";
import { IndianRupee, RefreshCw, Loader2, Search, ExternalLink, Database, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

interface MarketPrice {
  id: string; crop_name: string; crop_name_hi?: string | null; crop_name_mr?: string | null;
  market: string; state: string; district?: string; variety?: string; grade?: string;
  min_price: number; max_price: number; modal_price: number; unit: string; price_date: string;
}
const SOURCE = "https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi";
const STATES = ["Maharashtra", "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

export function MarketPrices() {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<"official" | "stored">("official");
  const [state, setState] = useState("Maharashtra");
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [issue, setIssue] = useState("");
  const [retrieved, setRetrieved] = useState("");
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setIssue(""); setPrices([]); setRetrieved(""); setMarket(""); setShowAll(false);
    async function load() {
      try {
        if (mode === "official") {
          const response = await fetch("/api/mandi?" + new URLSearchParams({ state }), { signal: controller.signal });
          const body = await response.json();
          if (controller.signal.aborted) return;
          if (!response.ok || !Array.isArray(body.records)) {
            setIssue(body.error === "not_configured" ? "not_configured" : "unavailable"); return;
          }
          setPrices(body.records); setRetrieved(body.retrievedAt || "");
        } else {
          const { data, error } = await supabase.from("market_prices").select("*").order("price_date", { ascending: false }).limit(100).abortSignal(controller.signal);
          if (controller.signal.aborted) return;
          if (error) throw error;
          setPrices((data as MarketPrice[]) || []);
        }
      } catch { if (!controller.signal.aborted) setIssue("unavailable"); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    load();
    return () => controller.abort();
  }, [mode, state, reload]);
  const locale = i18n.language.split("-")[0];
  const localizedName = (p: MarketPrice) => locale === "hi" && p.crop_name_hi ? p.crop_name_hi : locale === "mr" && p.crop_name_mr ? p.crop_name_mr : p.crop_name;
  const markets = useMemo(() => [...new Set(prices.map(p => p.market))].sort(), [prices]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prices.filter(p => (!market || p.market === market) && (!q || [p.crop_name, p.crop_name_hi, p.crop_name_mr, p.market, p.state, p.district, p.variety].some(v => v?.toLowerCase().includes(q))));
  }, [prices, query, market]);
  const money = (n: number) => n != null && Number.isFinite(Number(n)) ? "₹" + Number(n).toLocaleString("en-IN") : "—";
  const displayDate = (date: string) => {
    const d = new Date(date);
    return Number.isFinite(d.valueOf()) ? d.toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";
  };
  const changeMode = (next: typeof mode) => { setLoading(true); setPrices([]); setIssue(""); setQuery(""); setMarket(""); setRetrieved(""); setMode(next); };
  return (
    <Card className="wv-panel min-w-0 overflow-hidden">
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><CardTitle className="flex items-center gap-3 text-xl"><span className="wv-icon-tile shrink-0"><IndianRupee className="w-5 h-5" /></span>{t("market.title")}</CardTitle>
            <CardDescription className="mt-2">{t("upgrade.mandiDaily")}</CardDescription>
          </div>
          <Button variant="outline" size="icon" className="shrink-0" onClick={() => setReload(v => v+1)} disabled={loading} aria-label={t("upgrade.refresh")}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}/></Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1" role="group" aria-label={t("upgrade.sourceSelect")}>
          <button className={`wv-source-tab ${mode==="official" ? "wv-source-active" : ""}`} aria-pressed={mode==="official"} onClick={() => mode!=="official" && changeMode("official")}>{t("upgrade.officialSource")}</button>
          <button className={`wv-source-tab ${mode==="stored" ? "wv-source-active" : ""}`} aria-pressed={mode==="stored"} onClick={() => mode!=="stored" && changeMode("stored")}>{t("upgrade.storedSource")}</button>
        </div>
        {mode === "official" ? <>
          <div><label htmlFor="mandi-state" className="text-xs font-medium text-muted-foreground">{t("upgrade.selectState")}</label>
          <select id="mandi-state" value={state} onChange={e => {setLoading(true);setPrices([]);setRetrieved("");setIssue("");setQuery("");setState(e.target.value);}} className="mt-1 w-full rounded-lg border bg-background p-2.5 text-sm">{STATES.map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="rounded-xl border bg-primary/5 px-3 py-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap"><span className="text-sm font-semibold">AGMARKNET · data.gov.in</span><a className="text-xs font-medium text-primary inline-flex gap-1 items-center underline-offset-4 hover:underline" href={SOURCE} target="_blank" rel="noreferrer">{t("upgrade.sourceLink")}<ExternalLink className="h-3 w-3"/></a></div>
            <p className="text-xs text-muted-foreground">{t("upgrade.dailyNotRealTime")}</p>
            {retrieved && <p className="text-xs text-muted-foreground">{t("upgrade.retrieved")}: {new Date(retrieved).toLocaleString(i18n.language, {timeZone:"Asia/Kolkata"})} IST</p>}
          </div>
        </> : <div className="rounded-xl border border-warning/40 bg-warning/5 p-3 text-sm flex items-start gap-2"><AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-warning"/><div><strong>{t("upgrade.storedWarning")}</strong><p className="text-xs text-muted-foreground mt-1">{t("upgrade.storedDisclaimer")}</p></div></div>}
        {loading ? <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" role="status"><Loader2 className="w-5 h-5 animate-spin text-primary"/>{t("upgrade.loadingHistory")}</div>
          : issue ? <div role="status" className="rounded-xl border border-dashed text-center px-4 py-8 space-y-3"><Database className="mx-auto w-8 h-8 text-muted-foreground"/><p className="font-semibold">{t(issue==="not_configured" ? "upgrade.mandiSetup" : "upgrade.mandiUnavailable")}</p><p className="text-xs text-muted-foreground">{t(mode==="official" ? "upgrade.noFakeRates" : "upgrade.marketError")}</p>{mode==="official" && <Button asChild variant="outline" size="sm"><a href={SOURCE} target="_blank" rel="noreferrer">{t("upgrade.sourceLink")}<ExternalLink className="ml-2 w-3 h-3"/></a></Button>}</div>
          : <>
        <div className="relative"><Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground"/><Input className="pl-9 h-11" aria-label={t("upgrade.marketSearch")} placeholder={t("upgrade.marketSearch")} value={query} onChange={e => {setQuery(e.target.value);setShowAll(false);}}/></div>
        <select aria-label={t("upgrade.allMarkets")} value={market} onChange={e => {setMarket(e.target.value);setShowAll(false);}} className="w-full rounded-lg border bg-background p-2.5 text-sm"><option value="">{t("upgrade.allMarkets")}</option>{markets.map(name => <option key={name}>{name}</option>)}</select>
        {!visible.length ? <p role="status" className="text-sm text-muted-foreground py-5">{t("market.empty")}</p> : <>
          <div className="flex justify-between gap-2 text-xs text-muted-foreground"><span>{visible.length} {t("upgrade.records")}</span>{mode==="official" && <span>{t("upgrade.mandiLimit")}</span>}</div>
          <div className="space-y-3">{visible.slice(0, showAll ? visible.length : 6).map(p => (
            <article key={p.id} className="rounded-xl border p-3.5">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="min-w-0"><h4 className="font-semibold break-words">{localizedName(p)}</h4><p className="text-xs text-muted-foreground">{[p.market,p.district,p.state].filter(Boolean).join(" · ")}</p>{p.variety && <p className="text-xs text-muted-foreground mt-1">{[p.variety,p.grade].filter(Boolean).join(" · ")}</p>}</div>
                <Badge variant="outline" className="shrink-0">{displayDate(p.price_date)}</Badge>
              </div>
              <div className="mt-3 rounded-lg bg-secondary/45 p-3"><p className="text-xs text-muted-foreground">{t("upgrade.modalPrice")}</p><p className="text-2xl font-bold text-primary tabular-nums">{money(p.modal_price)} <span className="text-xs font-normal text-muted-foreground">{mode==="official" ? t("market.perQuintal") : ("/ " + (p.unit || "—"))}</span></p>
                <div className="mt-2 pt-2 border-t flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><span>{t("upgrade.minimumPrice")}: <strong className="text-foreground">{money(p.min_price)}</strong></span><span>{t("upgrade.maximumPrice")}: <strong className="text-foreground">{money(p.max_price)}</strong></span></div>
              </div>
            </article>))}</div>
          {visible.length > 6 && <Button variant="outline" onClick={() => setShowAll(!showAll)} className="w-full">{t(showAll ? "upgrade.showLess" : "upgrade.showMore")}</Button>}</>}
        </>}
      </CardContent>
    </Card>
  );
}
