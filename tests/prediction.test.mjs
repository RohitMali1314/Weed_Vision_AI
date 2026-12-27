import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePrediction, validateImage, createScanCsv, MAX_IMAGE_BYTES } from "../src/lib/prediction.ts";

test("allow only supported, non-empty images within max size", () => {
  assert.equal(validateImage({type:"image/jpeg",size:1024}), null);
  assert.equal(validateImage({type:"image/webp",size:MAX_IMAGE_BYTES}), null);
  assert.equal(validateImage({type:"image/svg+xml",size:1024}), "upgrade.invalidImage");
  assert.equal(validateImage({type:"image/png",size:0}), "upgrade.imageSizeError");
  assert.equal(validateImage({type:"image/png",size:MAX_IMAGE_BYTES+1}), "upgrade.imageSizeError");
});
test("valid prediction preserves images, clamps confidence and retains recommendations", () => {
  const result = parsePrediction({
    original_image_url:"https://example.com/input.jpg", result_image_url:"https://example.com/output.jpg",
    detections: [
      {label:"Weed A",confidence:101,bbox:[0,1,2,3],fertilizer:"Example",quantity:"A",frequency:"B"},
      {label:"Weed B",confidence:95,fertilizer:"Example",quantity:"A",frequency:"B"},
      {label:"Weed C",confidence:-10}
    ]
  });
  assert.equal(result.detections[0].confidence, 100);
  assert.equal(result.detections[2].confidence, 0);
  assert.equal(result.fertilizers.length, 1);
  assert.deepEqual(result.detections[0].bbox, [0,1,2,3]);
});
test("accept zero detections, reject malformed responses", () => {
  const base = {original_image_url:"https://example.com/in.jpg",result_image_url:"https://example.com/out.jpg"};
  assert.equal(parsePrediction({...base,detections:[]}).detections.length,0);
  assert.throws(() => parsePrediction({...base,detections:[{label:"X",confidence:"100"}]}));
  assert.throws(() => parsePrediction({detections:[]}));
});
test("CSV quotes embedded text and prevents spreadsheet formulas", () => {
  const csv = createScanCsv([{label:'=HYPERLINK("x", "y")',confidence:92.5,bbox:[1,2,3,4]}]);
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes('""x""'));
  assert.ok(csv.includes('"92.5"'));
});
