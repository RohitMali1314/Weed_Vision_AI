import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePrediction, validateImage, createScanCsv, MAX_IMAGE_BYTES, classifyDetection, needsReview, summarizeDetections } from "../src/lib/prediction.ts";

test("allow only supported, non-empty images within max size", () => {
  assert.equal(validateImage({type:"image/jpeg",size:1024}), null);
  assert.equal(validateImage({type:"image/webp",size:MAX_IMAGE_BYTES}), null);
  assert.equal(validateImage({type:"image/svg+xml",size:1024}), "upgrade.invalidImage");
  assert.equal(validateImage({type:"image/png",size:0}), "upgrade.imageSizeError");
  assert.equal(validateImage({type:"image/png",size:MAX_IMAGE_BYTES+1}), "upgrade.imageSizeError");
});
test("valid prediction preserves images, clamps confidence and discards legacy chemical recommendations", () => {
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
  assert.equal(result.fertilizers, undefined);
  assert.equal(result.detections[0].fertilizer, undefined);
  assert.equal(result.detections[0].quantity, undefined);
  assert.equal(result.detections[0].frequency, undefined);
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

test("real scan labels: crop predictions are never counted as weed predictions", () => {
  const detections = [
    {label:"Cotton",confidence:89.1},{label:"Cotton",confidence:83.3},{label:"Cotton",confidence:72.6},
    {label:"Digitaria sanguinalis",confidence:35.3},{label:"Digitaria_sanguinalis",confidence:30.7},
    {label:"Digitaria sanguinalis",confidence:28.5},{label:"Cotton",confidence:26.1},
  ];
  assert.deepEqual(summarizeDetections(detections), {total:7,crop:4,weed:3,unclassified:0,review:5});
  assert.equal(classifyDetection(" soyBEAN "), "crop");
  assert.equal(classifyDetection("some unlisted class"), "unclassified");
  assert.equal(classifyDetection("Unknown_Weed"), "unclassified");
});
test("review threshold is conservative and unmapped labels always require review", () => {
  assert.equal(needsReview({label:"Cotton",confidence:75}),false);
  assert.equal(needsReview({label:"Cotton",confidence:74.9}),true);
  assert.equal(needsReview({label:"Unknown_Weed",confidence:100}),true);
  assert.equal(needsReview({label:"Cotton",confidence:NaN}),true);
});
test("CSV uses model-category labels and review status without treatment data", () => {
  const csv = createScanCsv([{label:"Cotton",confidence:99,fertilizer:"Example",quantity:"unsafe"}, {label:"Digitaria sanguinalis",confidence:35.3}]);
  assert.ok(csv.includes('"Cotton","crop","99.0","No"'));
  assert.ok(csv.includes('"Digitaria sanguinalis","weed","35.3","Yes"'));
  assert.ok(!csv.includes("Example"));
});
