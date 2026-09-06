import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IndianRupee, RefreshCw, Loader2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

export const MarketPrices = () => {
  const { t, i18n } = useTranslation();
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPrices = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("market_prices")
      .select("*")
      .order("price_date", { ascending: false })
      .limit(20);
    setPrices((data as MarketPrice[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const localizedName = (p: MarketPrice) => {
    if (i18n.language === "hi" && p.crop_name_hi) return p.crop_name_hi;
    if (i18n.language === "mr" && p.crop_name_mr) return p.crop_name_mr;
    return p.crop_name;
  };

  return (
    <Card className="glass border-accent/15 hover:border-accent/30 transition-all duration-500">
      <CardHeader className="border-b border-border/30">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2.5 bg-accent/15 rounded-xl border border-accent/20">
                <IndianRupee className="h-5 w-5 text-accent" />
              </div>
              {t("market.title", "Crop Market Prices (Mandi Bhav)")}
            </CardTitle>
            <CardDescription className="mt-1.5">{t("market.description", "Latest prices per quintal from major markets")}</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchPrices} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : prices.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-6">{t("market.empty", "No price data available yet.")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prices.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-subtle p-4 rounded-xl hover-lift"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="font-semibold text-foreground">{localizedName(p)}</div>
                    <div className="text-xs text-muted-foreground">{p.market} - {p.state}</div>
                  </div>
                  <Badge variant="outline" className="text-xs flex-shrink-0">
                    {new Date(p.price_date).toLocaleDateString()}
                  </Badge>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-xl font-bold text-primary flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      ₹{Number(p.modal_price).toLocaleString("en-IN")}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t("market.perQuintal", "per quintal")}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground text-right">
                    ₹{Number(p.min_price).toLocaleString("en-IN")} - ₹{Number(p.max_price).toLocaleString("en-IN")}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
