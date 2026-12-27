// Tiny dependency-free PDF 1.4 writer. Text is selectable; only photos are JPEG.
export interface PdfImage { data: Uint8Array; width: number; height: number }
export interface PdfPage { commands: string; images?: PdfImage[] }
const encoder = new TextEncoder();
const bytes = (s: string) => encoder.encode(s);
export function buildPdf(pages: PdfPage[]): Uint8Array {
  if (!pages.length) throw new Error("Empty PDF");
  const objects: Uint8Array[][] = [];
  const add = (...parts: Uint8Array[]) => (objects.push(parts), objects.length);
  add(bytes("<< /Type /Catalog /Pages 2 0 R >>"));
  add(bytes(""));
  add(bytes("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"));
  add(bytes("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"));
  const pageIds: number[] = [];
  for (const page of pages) {
    const images = (page.images || []).map(im => {
      if (!im.data.length || im.width <= 0 || im.height <= 0) throw new Error("Invalid image");
      return add(bytes(`<< /Type /XObject /Subtype /Image /Width ${im.width} /Height ${im.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n`), im.data, bytes("\nendstream"));
    });
    const content = bytes(page.commands);
    const cid = add(bytes(`<< /Length ${content.length} >>\nstream\n`), content, bytes("\nendstream"));
    pageIds.push(add(bytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${images.map((id,i) => `/Im${i} ${id} 0 R`).join(" ")} >> >> /Contents ${cid} 0 R >>`)));
  }
  objects[1] = [bytes(`<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] >>`)];
  const chunks = [bytes("%PDF-1.4\n"), new Uint8Array([37, 226, 227, 207, 211, 10])];
  let length = chunks.reduce((sum,c) => sum+c.length, 0);
  const offsets = [0];
  const push = (b: Uint8Array) => { chunks.push(b); length += b.length; };
  for (const [i, parts] of objects.entries()) {
    offsets.push(length); push(bytes(`${i+1} 0 obj\n`));
    parts.forEach(push); push(bytes("\nendobj\n"));
  }
  const xref = length;
  push(bytes(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(o => String(o).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const out = new Uint8Array(length); let pos = 0;
  for (const c of chunks) { out.set(c, pos); pos += c.length; }
  return out;
}
