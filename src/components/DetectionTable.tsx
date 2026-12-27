import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Detection } from "@/pages/Index";
import { classifyDetection, needsReview, summarizeDetections, REVIEW_CONFIDENCE_THRESHOLD } from "@/lib/prediction";
import { useTranslation } from "react-i18next";

export const DetectionTable = ({ detections }: { detections: Detection[] }) => {
  const { t } = useTranslation();
  const summary = summarizeDetections(detections);
  const hasBoundingBoxes = detections.some(d => d.bbox);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(["crop", "weed", "unclassified", "review"] as const).map(kind => (
          <div key={kind} className={`wv-result-metric rounded-xl border bg-secondary/30 p-3 ${kind==="review" ? "wv-result-review" : ""}`}>
            <div className={`text-2xl font-bold tabular-nums ${kind === "review" ? "text-warning" : "text-foreground"}`}>{summary[kind]}</div>
            <p className="text-sm text-muted-foreground">{t(`review.count.${kind}`)}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{t("review.threshold", { threshold: REVIEW_CONFIDENCE_THRESHOLD })}</p>
      {detections.length === 0 ? (
        <p role="status" className="py-5 text-sm text-muted-foreground">{t("review.noDetections")}</p>
      ) : (
        <>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>{t("detection.label")}</TableHead>
                  <TableHead>{t("review.category")}</TableHead>
                  <TableHead>{t("detection.confidence")}</TableHead>
                  {hasBoundingBoxes && <TableHead className="text-right">{t("detection.boundingBox")}</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {detections.map((detection, index) => (
                  <TableRow key={index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{detection.label.replace(/_/g, " ")}</TableCell>
                    <TableCell><Badge variant="outline">{t(`review.kind.${classifyDetection(detection.label)}`)}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={detection.confidence >= 90 ? "default" : detection.confidence >= REVIEW_CONFIDENCE_THRESHOLD ? "secondary" : "outline"}>
                          {detection.confidence.toFixed(1)}%
                        </Badge>
                        {needsReview(detection) && <span className="text-xs font-medium text-warning">{t("review.needsReview")}</span>}
                      </div>
                    </TableCell>
                    {hasBoundingBoxes && <TableCell className="text-right text-xs text-muted-foreground">{detection.bbox ? `[${detection.bbox.map(c => c.toFixed(0)).join(", ")}]` : "—"}</TableCell>}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-secondary/30 p-3 text-sm">
            <span>{t("detection.totalDetections")}: <strong>{summary.total}</strong></span>
            <span>{t("detection.highestConfidence")}: <strong>{Math.max(...detections.map(d => d.confidence)).toFixed(1)}%</strong></span>
          </div>
        </>
      )}
    </div>
  );
};
