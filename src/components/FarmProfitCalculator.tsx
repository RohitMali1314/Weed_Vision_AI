import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { deviceSupabase as supabase } from "@/lib/deviceSupabase";
import { getDeviceId } from "@/lib/deviceId";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface FarmRecord {
  id: string;
  crop_name: string;
  record_type: "expense" | "income";
  category: string;
  amount: number;
  note: string | null;
  record_date: string;
}

const EXPENSE_CATEGORIES = ["seeds", "fertilizer", "pesticide", "labor", "irrigation", "equipment", "other"];
const INCOME_CATEGORIES = ["cropSale", "subsidy", "other"];

export const FarmProfitCalculator = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [records, setRecords] = useState<FarmRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cropName, setCropName] = useState("");
  const [recordType, setRecordType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState("seeds");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const fetchRecords = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("farm_records")
      .select("*")
      .eq("device_id", getDeviceId())
      .order("record_date", { ascending: false })
      .limit(50);
    setRecords((data as FarmRecord[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleAdd = async () => {
    if (!cropName.trim() || !amount || Number(amount) <= 0) {
      toast({ title: t("profit.fillRequired", "Please fill crop name and valid amount"), variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("farm_records").insert({
      device_id: getDeviceId(),
      crop_name: cropName.trim(),
      record_type: recordType,
      category,
      amount: Number(amount),
      note: note.trim() || null,
    });
    setSaving(false);
    if (error) {
      toast({ title: t("profit.saveFailed", "Failed to save record"), variant: "destructive" });
      return;
    }
    setAmount("");
    setNote("");
    toast({ title: t("profit.saved", "Record saved") });
    fetchRecords();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("farm_records").delete().eq("id", id);
    fetchRecords();
  };

  const totalExpense = records.filter(r => r.record_type === "expense").reduce((s, r) => s + Number(r.amount), 0);
  const totalIncome = records.filter(r => r.record_type === "income").reduce((s, r) => s + Number(r.amount), 0);
  const profit = totalIncome - totalExpense;

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  const categories = recordType === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <Card className="glass border-primary/10 hover:border-primary/25 transition-all duration-500">
      <CardHeader className="border-b border-border/30">
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2.5 bg-primary/15 rounded-xl border border-primary/20">
            <Wallet className="h-5 w-5 text-primary" />
          </div>
          {t("profit.title", "Farm Profit Calculator")}
        </CardTitle>
        <CardDescription>{t("profit.description", "Track expenses and income per crop to know your real profit")}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-subtle p-4 rounded-xl text-center">
            <TrendingDown className="h-4 w-4 text-destructive mx-auto mb-1" />
            <div className="text-lg font-bold text-destructive">{fmt(totalExpense)}</div>
            <div className="text-xs text-muted-foreground">{t("profit.expenses", "Expenses")}</div>
          </div>
          <div className="glass-subtle p-4 rounded-xl text-center">
            <TrendingUp className="h-4 w-4 text-primary mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{fmt(totalIncome)}</div>
            <div className="text-xs text-muted-foreground">{t("profit.income", "Income")}</div>
          </div>
          <div className={`glass-subtle p-4 rounded-xl text-center border ${profit >= 0 ? "border-primary/30" : "border-destructive/30"}`}>
            <div className={`text-lg font-bold ${profit >= 0 ? "text-primary" : "text-destructive"}`}>{fmt(profit)}</div>
            <div className="text-xs text-muted-foreground">{profit >= 0 ? t("profit.profit", "Profit") : t("profit.loss", "Loss")}</div>
          </div>
        </div>

        {/* Add form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>{t("profit.cropName", "Crop Name")}</Label>
            <Input value={cropName} onChange={e => setCropName(e.target.value)} placeholder={t("profit.cropPlaceholder", "e.g. Cotton")} />
          </div>
          <div className="space-y-1.5">
            <Label>{t("profit.type", "Type")}</Label>
            <Select value={recordType} onValueChange={(v: "expense" | "income") => { setRecordType(v); setCategory(v === "expense" ? "seeds" : "cropSale"); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">{t("profit.expense", "Expense")}</SelectItem>
                <SelectItem value="income">{t("profit.incomeEntry", "Income")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>{t("profit.category", "Category")}</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map(c => (
                  <SelectItem key={c} value={c}>{t(`profit.cat.${c}`, c)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>{t("profit.amount", "Amount (₹)")}</Label>
            <Input type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>{t("profit.note", "Note (optional)")}</Label>
            <Input value={note} onChange={e => setNote(e.target.value)} placeholder={t("profit.notePlaceholder", "e.g. Urea 2 bags")} />
          </div>
        </div>
        <Button onClick={handleAdd} disabled={saving} className="w-full bg-gradient-primary text-primary-foreground">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
          {t("profit.addRecord", "Add Record")}
        </Button>

        {/* Records list */}
        {loading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : records.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {records.map(r => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-3 p-3 glass-subtle rounded-xl">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-foreground truncate">{r.crop_name}</span>
                    <Badge variant="outline" className="text-xs">{t(`profit.cat.${r.category}`, r.category)}</Badge>
                  </div>
                  {r.note && <div className="text-xs text-muted-foreground truncate">{r.note}</div>}
                  <div className="text-xs text-muted-foreground">{new Date(r.record_date).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`font-bold ${r.record_type === "income" ? "text-primary" : "text-destructive"}`}>
                    {r.record_type === "income" ? "+" : "-"}{fmt(Number(r.amount))}
                  </span>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(r.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">{t("profit.empty", "No records yet. Add your first expense or income above.")}</p>
        )}
      </CardContent>
    </Card>
  );
};
