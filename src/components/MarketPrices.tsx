import { useEffect, useMemo, useState } from "react";
import { IndianRupee, RefreshCw, Loader2, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

interface MarketPrice {
  id: string;
  crop_name: string;
  crop_name_hi: string | null;
  crop_name_mr: string | null;
  market: string;
  state: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  unit: string;
  price_date: string;
}

export function MarketPrices() {
  const { t, i18n } = useTranslation();
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState("");
  const [sort, setSort] = useState<"recent" | "high" | "low">("recent");
  const [showAll, setShowAll] = useState(false);

  async function fetchPrices() {
    setLoading(true); setFailed(false);
    try {
      const { data, error } = await supabase.from("market_prices").select("*")
        .order("price_date", { ascending: false }).limit(100);
      if (error) throw error;
      setPrices((data as MarketPrice[]) || []);
    } catch { setFailed(true); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchPrices(); }, []);
  const locale = i18n.language.split("-")[0];
  const localizedName = (p: MarketPrice) => locale === "hi" && p.crop_name_hi ? p.crop_name_hi : locale === "mr" && p.crop_name_mr ? p.crop_name_mr : p.crop_name;
  const markets = useMemo(() => [...new Set(prices.map(p => p.market))].sort(), [prices]);
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matched = prices.filter(p => (!market || p.market === market) &&
      (!search || [p.crop_name, p.crop_name_hi, p.crop_name_mr, p.market, p.state].some(value => value?.toLowerCase().includes(search))));
    if (sort === "high") matched.sort((a,b) => Number(b.modal_price) - Number(a.modal_price));
    if (sort === "low") matched.sort((a,b) => Number(a.modal_price) - Number(b.modal_price));
    return matched;
  }, [prices, query, market, sort]);
  const money = (n: number) => Number.isFinite(Number(n)) ? "₹" + Number(n).toLocaleString("en-IN") : "—";
  const displayDate = (date: string) => new Date(date).toLocaleDateString(i18n.language);
  return (
    <Card className="wv-panel min-w-0">
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-2">
          <div><CardTitle className="flex items-center gap-3 text-xl"><span className="wv-icon-tile"><IndianRupee className="w-5 h-5" /></span>{t("market.title")}</CardTitle>
            <CardDescription className="mt-2">{t("upgrade.marketDescription")}</CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={fetchPrices} disabled={loading} aria-label={t("upgrade.refresh")}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}/></Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="relative"><Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground"/><Input className="pl-9" aria-label={t("upgrade.marketSearch")} placeholder={t("upgrade.marketSearch")} value={query} onChange={e => {setQuery(e.target.value);setShowAll(false);}}/></div>
        <div className="flex flex-wrap gap-2">
          <select aria-label={t("upgrade.allMarkets")} value={market} onChange={e => {setMarket(e.target.value);setShowAll(false);}} className="flex-1 min-w-28 rounded-lg border bg-background p-2 text-sm">
            <option value="">{t("upgrade.allMarkets")}</option>{markets.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <select aria-label={t("upgrade.sortPrices")} value={sort} onChange={e => setSort(e.target.value as typeof sort)} className="flex-1 min-w-28 rounded-lg border bg-background p-2 text-sm">
            <option value="recent">{t("upgrade.latest")}</option><option value="high">{t("upgrade.priceHigh")}</option><option value="low">{t("upgrade.priceLow")}</option>
          </select>
        </div>
        <p className="text-xs text-muted-foreground">{t("upgrade.marketNote")}</p>
        {loading ? <div className="flex justify-center py-10" role="status"><Loader2 className="w-6 h-6 animate-spin text-primary"/><span className="sr-only">{t("upgrade.loadingHistory")}</span></div>
          : failed ? <p role="alert" className="text-sm text-muted-foreground py-5">{t("upgrade.marketError")}</p>
          : !visible.length ? <p role="status" className="text-sm text-muted-foreground py-5">{t("market.empty")}</p>
          : <><div className="text-xs text-muted-foreground">{visible.length} {t("upgrade.records")}</div>
          <div className="space-y-2">{visible.slice(0, showAll ? visible.length : 8).map(p => (
            <article key={p.id} className="border rounded-xl p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><h4 className="font-semibold break-words">{localizedName(p)}</h4><p className="text-xs text-muted-foreground">{p.market} · {p.state}</p></div>
                <Badge variant="outline" className="shrink-0">{displayDate(p.price_date)}</Badge>
              </div>
              <div className="flex items-end justify-between gap-2 mt-3 flex-wrap">
                <p className="text-xl font-bold text-primary">{money(p.modal_price)} <span className="text-xs font-normal text-muted-foreground">/ {p.unit || t("market.perQuintal")}</span></p>
                <p className="text-xs text-muted-foreground">{money(p.min_price)} – {money(p.max_price)}</p>
              </div>
            </article>))}</div>
          {visible.length > 8 && <Button variant="outline" onClick={() => setShowAll(!showAll)} className="w-full">{t(showAll ? "upgrade.showLess" : "upgrade.showMore")}</Button>}</>}
      </CardContent>
    </Card>
  );
}
