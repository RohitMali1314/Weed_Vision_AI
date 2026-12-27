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
  const [failed,setFailed]=useState(false);
  const [cropFilter,setCropFilter]=useState("");
  const [saving, setSaving] = useState(false);
  const [cropName, setCropName] = useState("");
  const [recordType, setRecordType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState("seeds");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const fetchRecords = async () => {
    setLoading(true);
    const { data,error } = await supabase
      .from("farm_records")
      .select("*")
      .eq("device_id", getDeviceId())
      .order("record_date", { ascending: false })
      .limit(50);
    setFailed(Boolean(error));
    if(!error)setRecords((data as FarmRecord[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleAdd = async () => {
    if (!cropName.trim() || !amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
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
    if(!confirm(t("v2.deleteRecord")))return;
    const {error}=await supabase.from("farm_records").delete().eq("id", id).eq("device_id",getDeviceId());
    if(error){toast({title:t("v2.ledgerError"),variant:"destructive"});return;}
    fetchRecords();
  };

  const cropNames=[...new Set(records.map(r=>r.crop_name))];
  const shown=records.filter(r=>!cropFilter||r.crop_name===cropFilter);
  const totalExpense = shown.filter(r => r.record_type === "expense").reduce((s, r) => s + Number(r.amount), 0);
  const totalIncome = shown.filter(r => r.record_type === "income").reduce((s, r) => s + Number(r.amount), 0);
  const profit = totalIncome - totalExpense;
  const groups=cropNames.map(name=>({name,income:records.filter(r=>r.crop_name===name&&r.record_type==="income").reduce((s,r)=>s+Number(r.amount),0),expense:records.filter(r=>r.crop_name===name&&r.record_type==="expense").reduce((s,r)=>s+Number(r.amount),0)}));
  const maxAmount=Math.max(1,...groups.flatMap(g=>[g.income,g.expense]));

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
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{t("v2.ledgerScope",{count:records.length})}</p><select aria-label={t("v2.filterCrop")} value={cropFilter} onChange={e=>setCropFilter(e.target.value)} className="h-9 border rounded-md px-3 bg-background text-sm"><option value="">{t("v2.allCrops")}</option>{cropNames.map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        {failed&&<p role="alert" className="text-sm text-destructive">{t("v2.ledgerError")} <Button size="sm" variant="outline" onClick={fetchRecords}>{t("upgrade.retry")}</Button></p>}
        {/* Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-subtle p-4 rounded-xl text-center">
            <TrendingDown className="h-4 w-4 text-destructive mx-auto mb-1" />
            <div className="text-lg font-bold text-destructive">{failed||loading?"—":fmt(totalExpense)}</div>
            <div className="text-xs text-muted-foreground">{t("profit.expenses", "Expenses")}</div>
          </div>
          <div className="glass-subtle p-4 rounded-xl text-center">
            <TrendingUp className="h-4 w-4 text-primary mx-auto mb-1" />
            <div className="text-lg font-bold text-primary">{failed||loading?"—":fmt(totalIncome)}</div>
            <div className="text-xs text-muted-foreground">{t("profit.income", "Income")}</div>
          </div>
          <div className={`glass-subtle p-4 rounded-xl text-center border ${profit >= 0 ? "border-primary/30" : "border-destructive/30"}`}>
            <div className={`text-lg font-bold ${profit >= 0 ? "text-primary" : "text-destructive"}`}>{failed||loading?"—":fmt(profit)}</div>
            <div className="text-xs text-muted-foreground">{profit >= 0 ? t("profit.profit", "Profit") : t("profit.loss", "Loss")}</div>
          </div>
        </div>

        {!failed&&groups.length>0&&<section className="border rounded-xl p-4 space-y-3"><h3 className="font-bold">{t("v2.cropComparison")}</h3>{groups.slice(0,12).map(g=><div key={g.name} className="space-y-1"><div className="flex justify-between gap-2 text-xs"><strong className="break-words">{g.name}</strong><span className="text-muted-foreground">{fmt(g.income-g.expense)}</span></div><div className="flex gap-2 items-center"><div className="flex-1 h-2 rounded bg-secondary overflow-hidden"><div className="h-full bg-primary" style={{width:`${g.income/maxAmount*100}%`}}/></div><small className="text-xs">{fmt(g.income)}</small></div><div className="flex gap-2 items-center"><div className="flex-1 h-2 rounded bg-secondary overflow-hidden"><div className="h-full bg-destructive/65" style={{width:`${g.expense/maxAmount*100}%`}}/></div><small className="text-xs">{fmt(g.expense)}</small></div></div>)}<div className="flex gap-4 text-xs"><span>● {t("profit.income")}</span><span className="text-destructive">● {t("profit.expenses")}</span></div></section>}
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
        ) : failed ? null : shown.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {shown.map(r => (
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
                  <Button variant="ghost" size="icon" aria-label={t("v2.deleteRecord")} className="h-7 w-7" onClick={() => handleDelete(r.id)}>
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
