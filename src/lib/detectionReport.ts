import type { PredictionResult } from "@/pages/Index";
import { classifyDetection, needsReview, summarizeDetections, REVIEW_CONFIDENCE_THRESHOLD } from "./prediction";
import { buildPdf, type PdfImage, type PdfPage } from "./pdfWriter";
const ascii = (value: string) => value.replace(/[^\x20-\x7E]/g, "?").replace(/[\\()]/g, "\\$&");
const safeLabel = (v: string) => v.replace(/_/g, " ").slice(0, 47) + (v.length > 47 ? "..." : "");
async function photo(source: string): Promise<PdfImage | null> {
  try {
    const r = await fetch(source, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const im = await createImageBitmap(await r.blob());
    try {
      const scale = Math.min(1, 1000 / Math.max(im.width, im.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(im.width * scale));
      canvas.height = Math.max(1, Math.round(im.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", .84));
      return blob ? { data: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height } : null;
    } finally { im.close(); }
  } catch { return null; }
}
export async function downloadDetectionReport(result: PredictionResult, scannedAt: string, original?: string) {
  const photos = await Promise.all([photo(original || result.original_image_url), photo(result.result_image_url)]);
  const summary = summarizeDetections(result.detections);
  const pages: PdfPage[] = [];
  let commands = "", images: PdfImage[] = [], y = 730;
  const text = (s: string, x: number, y: number, size = 11, bold = false, color = "0.12 0.18 0.15") => {
    commands += `BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${ascii(s)}) Tj ET\n`;
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    commands += `${color} rg ${x} ${y} ${w} ${h} re f\n`;
  };
  function header(continued: boolean) {
    commands = ""; images = [];
    rect(0, 755, 595.28, 87, "0.05 0.30 0.20");
    text("WeedVision AI", 34, 802, 24, true, "1 1 1");
    text(continued ? "Field detection report - continued" : "Field detection report", 35, 778, 12, false, "1 1 1");
    y = 730;
    text("Scan: " + new Date(scannedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST", 35, y, 10);
    y -= 24;
  }
  function footer() {
    rect(35, 56, 525, 1, "0.80 0.86 0.81");
    text("AI predictions are not verified identifications. Confirm in the field before acting.", 35, 41, 9);
    text("WeedVision AI | No chemical or dosage recommendation | Page " + (pages.length + 1), 35, 28, 9);
    pages.push({ commands, images });
  }
  function tableHeader() {
    rect(35, y-8, 525, 25, "0.88 0.94 0.89");
    text("#", 43, y, 10, true); text("Model label", 70, y, 10, true);
    text("Category", 338, y, 10, true); text("Confidence", 414, y, 10, true); text("Review", 513, y, 10, true);
    y -= 25;
  }
  header(false);
  const counts = [["Total",summary.total],["Crop",summary.crop],["Weed",summary.weed],["Unclassified",summary.unclassified],["Review",summary.review]] as const;
  counts.forEach(([label,count],i) => {
    const x = 35 + i*105;
    rect(x, y-50, 99, 53, "0.93 0.96 0.93"); text(String(count), x+9, y-23, 20, true); text(label, x+9, y-40, 9);
  });
  y -= 70;
  text("Review threshold: below " + REVIEW_CONFIDENCE_THRESHOLD + "% or unknown category. Confidence is not accuracy.", 35, y, 10);
  y -= 28;
  photos.forEach((im,i) => {
    const x = 35+i*268;
    text(i ? "Annotated prediction" : "Uploaded image", x, y, 11, true); 
    rect(x, y-192, 257, 180, "0.94 0.95 0.94");
    if (im) {
      const scale = Math.min(257/im.width,180/im.height), w = im.width*scale, h = im.height*scale;
      const id = images.push(im)-1;
      commands += `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${(x+(257-w)/2).toFixed(2)} ${(y-192+(180-h)/2).toFixed(2)} cm /Im${id} Do Q\n`;
    } else text("Image unavailable for export", x+15, y-100, 10);
  });
  y -= 224;
  tableHeader();
  if (!result.detections.length) text("No predictions returned. Absence of detections does not prove a weed-free field.", 43, y, 10);
  result.detections.forEach((d,i) => {
    if (y < 84) { footer(); header(true); tableHeader(); }
    if (i%2===0) rect(35, y-7, 525, 21, "0.96 0.97 0.96");
    text(String(i+1), 43, y, 9); text(safeLabel(d.label), 70, y, 9);
    text(classifyDetection(d.label), 338, y, 9); text(d.confidence.toFixed(1)+"%", 414, y, 9);
    text(needsReview(d) ? "Yes" : "No", 513, y, 9, needsReview(d), needsReview(d) ? "0.55 0.27 0.02" : "0.12 0.18 0.15");
    y -= 22;
  });
  footer();
  const pdf = buildPdf(pages);
  const url = URL.createObjectURL(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }));
  const a = document.createElement("a"); a.href = url; a.download = `weedvision-report-${scannedAt.slice(0,10)}.pdf`;
  document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}
