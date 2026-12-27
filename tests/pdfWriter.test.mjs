import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPdf } from "../src/lib/pdfWriter.ts";
test("PDF contains both pages, real xref byte offsets and document trailer", () => {
  const pdf=buildPdf([{commands:"BT /F1 12 Tf (First) Tj ET"},{commands:"BT /F1 12 Tf (Second) Tj ET"}]);
  const s=Buffer.from(pdf).toString("latin1");
  assert.ok(s.startsWith("%PDF-1.4")); assert.ok(s.includes("/Count 2"));
  const x=Number(/startxref\n(\d+)/.exec(s)[1]); assert.equal(s.slice(x,x+4),"xref");
  const offsets=s.slice(x).split("\n").filter(v=>/^\d{10} 00000 n/.test(v));
  offsets.forEach((v,i)=>assert.equal(s.slice(Number(v.slice(0,10)),Number(v.slice(0,10))+String(i+1).length+6),`${i+1} 0 obj`));
  assert.throws(()=>buildPdf([]));
});
