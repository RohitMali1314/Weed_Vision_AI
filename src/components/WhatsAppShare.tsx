import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import type { Detection } from "@/pages/Index";
import { classifyDetection, needsReview } from "@/lib/prediction";

export const WhatsAppShare = ({ detections, className }: { detections: Detection[]; className?: string }) => {
  const { t } = useTranslation();
  if (detections.length === 0) return null;
  const handleShare = () => {
    const lines = detections.map((d, index) =>
      `${index + 1}. ${d.label.replace(/_/g, " ")} · ${t(`review.kind.${classifyDetection(d.label)}`)} (${d.confidence.toFixed(1)}%)${needsReview(d) ? ` · ${t("review.needsReview")}` : ""}`
    );
    const message = [t("review.shareTitle"), ...lines, "", t("review.noPrescription"), "https://weed-vision-ai.vercel.app/"].join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };
  return (
    <Button onClick={handleShare} className={`bg-[#25D366] hover:bg-[#128C7E] text-white ${className ?? ""}`} size="lg">
      <Share2 className="h-5 w-5 mr-2" /> {t("review.shareButton")}
    </Button>
  );
};
