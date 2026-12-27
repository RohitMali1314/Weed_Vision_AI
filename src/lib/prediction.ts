import type { Detection, PredictionResult } from "@/pages/Index";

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
    if (!item || typeof item !== "object" || typeof item.label !== "string" || typeof item.confidence !== "number" || !Number.isFinite(item.confidence)) throw new Error("Invalid detection");
    const detection: Detection = { label: item.label, confidence: Math.max(0, Math.min(100, item.confidence)) };
    if (Array.isArray(item.bbox) && item.bbox.length === 4 && item.bbox.every((n: unknown) => typeof n === "number" && Number.isFinite(n))) detection.bbox = item.bbox as Detection["bbox"];
    for (const key of ["fertilizer", "quantity", "frequency"] as const) if (typeof item[key] === "string") detection[key] = item[key];
    return detection;
  });
  const fertilizers = Array.from(new Map(detections.filter(d => d.fertilizer && d.quantity && d.frequency)
    .map(d => [d.fertilizer, { name: d.fertilizer!, quantity: d.quantity!, frequency: d.frequency!, type: d.label }] as const)).values());
  return { detections, original_image_url: raw.original_image_url, result_image_url: raw.result_image_url, fertilizers };
}

function csvCell(value: unknown): string {
  let text = String(value ?? "");
  // Prevent formula interpretation when opening exported data in a spreadsheet.
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function createScanCsv(detections: Detection[]): string {
  return "\uFEFF" + [
    ["Weed label", "Confidence (%)", "Bounding box"],
    ...detections.map(d => [d.label, d.confidence.toFixed(1), d.bbox?.join(" ") ?? ""]),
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
