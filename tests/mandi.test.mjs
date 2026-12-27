import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, normalizeRecord } from "../api/mandi.js";
const good = { commodity:"Onion", market:"Nashik", state:"Maharashtra", district:"Nashik", variety:"Red", arrival_date:"25/12/2026", min_price:"1200", max_price:"2200", modal_price:"1600" };
test("daily price records validate date, numeric prices, and source fields", () => {
  assert.equal(normalizeRecord(good, 0).price_date,"2026-12-25");
  assert.equal(normalizeRecord(good, 0).modal_price,1600);
  for (const invalid of [{arrival_date:"31/02/2026"},{modal_price:""},{modal_price:"2500"},{market:""},{min_price:0}]) assert.equal(normalizeRecord({...good,...invalid},0),null);
});
test("missing key gives explicit setup status and never queries external source", async () => {
  const old = process.env.DATA_GOV_IN_API_KEY;
  delete process.env.DATA_GOV_IN_API_KEY;
  try {
    const r = await GET(new Request("https://example.test/api/mandi?state=Maharashtra"));
    assert.equal(r.status,503); assert.equal((await r.json()).error,"not_configured");
    assert.equal(r.headers.get("cache-control"),"no-store");
    assert.equal((await GET(new Request("https://example.test/api/mandi?state=%2Fbad"))).status,400);
  } finally { if(old !== undefined) process.env.DATA_GOV_IN_API_KEY=old; }
});
test("provider request and normalization with mock key/fetch; no key in response", async () => {
  const old=process.env.DATA_GOV_IN_API_KEY, oldFetch=globalThis.fetch;
  process.env.DATA_GOV_IN_API_KEY="test-only-secret";
  globalThis.fetch=async url => {
    assert.equal(url.origin,"https://api.data.gov.in");
    assert.equal(url.searchParams.get("api-key"),"test-only-secret");
    assert.equal(url.searchParams.get("filters[state.keyword]"),"Maharashtra");
    assert.equal(url.searchParams.get("offset"),"0");
    assert.equal(url.searchParams.has("sort[arrival_date]"),false);
    return Response.json({records:[good,{...good,state:"Goa"},{...good,modal_price:"bad"}]});
  };
  try {
    const r=await GET(new Request("https://example.test/api/mandi?state=Maharashtra"));
    assert.equal(r.status,200); const data=await r.json();
    assert.equal(data.records.length,1); assert.ok(!JSON.stringify(data).includes("test-only-secret"));
  } finally { globalThis.fetch=oldFetch; if(old === undefined) delete process.env.DATA_GOV_IN_API_KEY; else process.env.DATA_GOV_IN_API_KEY=old; }
});
