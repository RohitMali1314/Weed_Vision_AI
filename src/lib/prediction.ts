import type { Detection, PredictionResult } from "@/pages/Index";

/**
 * Known labels documented in the existing project mapping. Unknown model labels
 * are deliberately not assumed to be weeds; expand only with the model's class map.
 */
export type DetectionKind = "crop" | "weed" | "unclassified";
export const REVIEW_CONFIDENCE_THRESHOLD = 75;
const CROP_LABELS = new Set(["cotton", "maize", "soybean"]);
const WEED_LABELS = new Set([
  "abutilon theophrasti", "digitaria sanguinalis", "field bindweed",
  "lambsquarters", "crabgrass", "goosegrass", "morningglory",
  "nutsedge", "ragweed", "purslane",
]);

export function classifyDetection(label: string): DetectionKind {
  const normalized = label.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (CROP_LABELS.has(normalized)) return "crop";
  if (WEED_LABELS.has(normalized)) return "weed";
  return "unclassified";
}

export function needsReview(detection: Pick<Detection, "label" | "confidence">): boolean {
  return classifyDetection(detection.label) === "unclassified" ||
    !Number.isFinite(detection.confidence) || detection.confidence < REVIEW_CONFIDENCE_THRESHOLD;
}

export function summarizeDetections(detections: Detection[]) {
  const summary = { total: detections.length, crop: 0, weed: 0, unclassified: 0, review: 0 };
  for (const detection of detections) {
    summary[classifyDetection(detection.label)]++;
    if (needsReview(detection)) summary.review++;
  }
  return summary;
}

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImage(file: Pick<File, "type" | "size">): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "upgrade.invalidImage";
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) return "upgrade.imageSizeError";
  return null;
}

/** Accept the deployed model's percentage confidence contract. */
export function parsePrediction(value: unknown): PredictionResult {
  if (!value || typeof value !== "object") throw new Error("Invalid prediction");
  const raw = value as Record<string, unknown>;
  if (!Array.isArray(raw.detections) || typeof raw.result_image_url !== "string" || !raw.result_image_url || typeof raw.original_image_url !== "string" || !raw.original_image_url) throw new Error("Invalid prediction fields");
  const detections: Detection[] = raw.detections.map(item => {
    if (!item || typeof item !== "object" || typeof item.label !== "string" || !item.label.trim() || typeof item.confidence !== "number" || !Number.isFinite(item.confidence)) throw new Error("Invalid detection");
    const detection: Detection = { label: item.label, confidence: Math.max(0, Math.min(100, item.confidence)) };
    if (Array.isArray(item.bbox) && item.bbox.length === 4 && item.bbox.every((n: unknown) => typeof n === "number" && Number.isFinite(n))) detection.bbox = item.bbox as Detection["bbox"];
    return detection;
  });
  // Photo classifications cannot determine a safe crop nutrient dose or herbicide.
  // Ignore legacy model treatment fields instead of persisting or sharing them.
  return { detections, original_image_url: raw.original_image_url, result_image_url: raw.result_image_url };
}

function csvCell(value: unknown): string {
  let text = String(value ?? "");
  // Prevent formula interpretation when opening exported data in a spreadsheet.
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function createScanCsv(detections: Detection[]): string {
  return "\uFEFF" + [
    ["Model label", "Prediction category", "Confidence (%)", "Needs review", "Bounding box"],
    ...detections.map(d => [d.label, classifyDetection(d.label), d.confidence.toFixed(1), needsReview(d) ? "Yes" : "No", d.bbox?.join(" ") ?? ""]),
  ].map(row => row.map(csvCell).join(",")).join("\r\n");
}

export function exportScanCsv(detections: Detection[]): void {
  const url = URL.createObjectURL(new Blob([createScanCsv(detections)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `weedvision-scan-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
