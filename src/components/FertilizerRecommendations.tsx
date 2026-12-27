import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Leaf, ScanSearch, Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";
import { summarizeDetections } from "@/lib/prediction";
import type { Detection } from "@/pages/Index";

/** Field photos are not soil tests or an agronomic treatment prescription. */
export const FieldReviewGuidance = ({ detections }: { detections: Detection[] }) => {
  const { t } = useTranslation();
  const summary = summarizeDetections(detections);
  return (
    <Card className="glass border-primary/15">
      <CardHeader className="border-b border-border/30">
        <CardTitle className="flex items-center gap-3"><Leaf className="h-5 w-5 text-primary" />{t("review.guidanceTitle")}</CardTitle>
        <CardDescription>{t("review.guidanceDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-5 md:p-6">
        {summary.review > 0 && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4">
            <AlertCircle className="h-5 w-5 shrink-0 text-warning" />
            <div><h4 className="font-semibold">{t("review.reviewTitle")}</h4><p className="mt-1 text-sm text-muted-foreground">{t("review.reviewText", { count: summary.review })}</p></div>
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          {summary.crop > 0 && (
            <div className="rounded-xl border p-4">
              <Sprout className="mb-2 h-5 w-5 text-primary" />
              <h4 className="font-semibold">{t("review.nutritionTitle")}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{t("review.nutritionText")}</p>
            </div>
          )}
          {summary.weed > 0 && (
            <div className="rounded-xl border p-4">
              <ScanSearch className="mb-2 h-5 w-5 text-primary" />
              <h4 className="font-semibold">{t("review.weedTitle")}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{t("review.weedText")}</p>
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{t("review.noPrescription")}</p>
      </CardContent>
    </Card>
  );
};
