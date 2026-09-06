import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Store, ShoppingCart, Loader2, RefreshCw, Search, ArrowUpDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProducts, ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { CartDrawer } from "@/components/CartDrawer";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

type CategoryKey = "all" | "fertilizers" | "herbicides" | "insecticides" | "seeds" | "micronutrients";
type SortKey = "default" | "priceAsc" | "priceDesc";
type StockKey = "inStock" | "lowStock" | "outOfStock";

function getCategory(product: ShopifyProduct): Exclude<CategoryKey, "all"> {
  const haystack = [
    product.node.productType || "",
    (product.node.tags || []).join(" "),
    product.node.title,
  ]
    .join(" ")
    .toLowerCase();

  if (haystack.includes("micronutrient") || haystack.includes("zinc")) return "micronutrients";
  if (haystack.includes("seed")) return "seeds";
  if (haystack.includes("herbicide")) return "herbicides";
  if (haystack.includes("insecticide") || haystack.includes("pesticide") || haystack.includes("fungicide"))
    return "insecticides";
  return "fertilizers";
}

function getStock(product: ShopifyProduct): StockKey {
  const variant = product.node.variants.edges[0]?.node;
  if (!variant || !variant.availableForSale) return "outOfStock";
  return "inStock";
}

export const AgriStore = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryKey>("all");
  const [sort, setSort] = useState<SortKey>("default");
  const addItem = useCartStore((s) => s.addItem);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getProducts(50);
      setProducts(data || []);
    } catch (e) {
      console.error("Failed to load products:", e);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories: CategoryKey[] = ["all", "fertilizers", "herbicides", "insecticides", "seeds", "micronutrients"];

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCategory = category === "all" || getCategory(p) === category;
      const matchesSearch =
        !term ||
        p.node.title.toLowerCase().includes(term) ||
        (p.node.description || "").toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sort !== "default") {
      list = [...list].sort((a, b) => {
        const pa = parseFloat(a.node.priceRange.minVariantPrice.amount || "0");
        const pb = parseFloat(b.node.priceRange.minVariantPrice.amount || "0");
        return sort === "priceAsc" ? pa - pb : pb - pa;
      });
    }
    return list;
  }, [products, search, category, sort]);

  const handleAdd = async (product: ShopifyProduct) => {
    const variant = product.node.variants.edges[0]?.node;
    if (!variant) return;
    setAddingId(variant.id);
    try {
      await addItem({
        product,
        variantId: variant.id,
        variantTitle: variant.title,
        price: variant.price,
        quantity: 1,
        selectedOptions: variant.selectedOptions || [],
      } as any);
      toast({ title: t("store.added", "Added to cart") });
    } catch {
      toast({ title: t("store.addFailed", "Could not add to cart"), variant: "destructive" });
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Card className="glass border-crop/15 hover:border-crop/30 transition-all duration-500">
      <CardHeader className="border-b border-border/30">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2.5 bg-crop/15 rounded-xl border border-crop/20">
                <Store className="h-5 w-5 text-crop" />
              </div>
              {t("store.title", "Agri Store")}
            </CardTitle>
            <CardDescription className="mt-1.5">
              {t("store.description", "Buy fertilizers, herbicides, pesticides and seeds online")}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={fetchProducts} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <CartDrawer />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-5">
        {/* Search + sort */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("store.searchPlaceholder", "Search products...")}
              className="pl-9"
              aria-label={t("store.searchPlaceholder", "Search products...")}
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <ArrowUpDown className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">{t("store.sortDefault", "Sort: Featured")}</SelectItem>
              <SelectItem value="priceAsc">{t("store.sortPriceAsc", "Price: Low to High")}</SelectItem>
              <SelectItem value="priceDesc">{t("store.sortPriceDesc", "Price: High to Low")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button
              key={c}
              size="sm"
              variant={category === c ? "default" : "outline"}
              onClick={() => setCategory(c)}
              className={category === c ? "bg-gradient-primary text-primary-foreground" : ""}
            >
              {t(`store.category.${c}`, c)}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : visibleProducts.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">
            {products.length === 0
              ? t("store.empty", "No products available right now.")
              : t("store.noMatch", "No products match your search.")}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visibleProducts.map((product, i) => {
              const variant = product.node.variants.edges[0]?.node;
              const image = product.node.images.edges[0]?.node;
              const price = variant
                ? parseFloat(variant.price.amount)
                : parseFloat(product.node.priceRange.minVariantPrice.amount || "0");
              const stock = getStock(product);
              const disabled = stock === "outOfStock" || addingId === variant?.id;

              return (
                <motion.div
                  key={product.node.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 8) * 0.05 }}
                  className="glass-subtle rounded-xl overflow-hidden flex flex-col h-full border border-border/40 hover:border-crop/40 hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative w-full aspect-square bg-muted/40 flex items-center justify-center p-3">
                    {image ? (
                      <img
                        src={image.url}
                        alt={image.altText || product.node.title}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <Store className="h-10 w-10 text-muted-foreground/40" />
                    )}
                    <Badge
                      variant="outline"
                      className={`absolute top-2 left-2 text-[10px] backdrop-blur bg-background/80 ${
                        stock === "inStock"
                          ? "border-crop/50 text-crop"
                          : stock === "lowStock"
                            ? "border-amber-500/50 text-amber-600"
                            : "border-destructive/50 text-destructive"
                      }`}
                    >
                      {t(`store.stock.${stock}`, stock)}
                    </Badge>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <h4 className="font-semibold text-foreground text-sm leading-snug mb-1 line-clamp-2 min-h-[2.5rem]">
                      {product.node.title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3 min-h-[2rem]">
                      {product.node.description}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <span className="font-bold text-primary">₹{price.toLocaleString("en-IN")}</span>
                      <Button
                        size="sm"
                        onClick={() => handleAdd(product)}
                        disabled={disabled}
                        className="bg-gradient-primary text-primary-foreground"
                      >
                        {addingId === variant?.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                            {t("store.addToCart", "Add")}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
