import {test} from "node:test";
import assert from "node:assert/strict";
import {calendarDays,cropAge,lifecycleSummary,validSoil,parseSoil} from "../src/lib/farmDashboard.ts";
import {parseFeed,feedUrl,isAgriculturalTitle,GET} from "../api/news.js";
test("calendar aligns Monday to Sunday, includes leap day and adjacent month",()=>{
 const days=calendarDays(2024,1);
 assert.equal(days.length,42);assert.equal(days[0].date,"2024-01-29");
 assert.equal(days.filter(x=>x.inMonth).length,29);assert.ok(days.some(x=>x.date==="2024-02-29"&&x.inMonth));
 assert.equal(calendarDays(2026,11)[0].date,"2026-11-30");
});
test("crop lifecycle and dates",()=>{assert.equal(cropAge("2026-12-20","2026-12-27"),7);assert.equal(cropAge("2026-12-28","2026-12-27"),-1);assert.deepEqual(lifecycleSummary({crops:[{stage:"planned"},{stage:"growing"},{stage:"growing"},{stage:"harvested"}],tasks:[],version:1}),{planned:1,growing:2,harvested:1})});
const soil={id:"x",field:"North",date:"2026-12-27",ph:6.5,ec:.5,nitrogen:50,phosphorus:null,potassium:100,unit:"mg/kg",notes:"Lab result"};
test("soil requires bounded finite pH, real dates, nonnegative measured nutrients and unit",()=>{
 assert.ok(validSoil(soil));assert.equal(validSoil({...soil,ph:14.1}),false);assert.equal(validSoil({...soil,nitrogen:-1}),false);assert.equal(validSoil({...soil,date:"2026-02-31"}),false);assert.equal(validSoil({...soil,unit:"other"}),false);assert.deepEqual(parseSoil(JSON.stringify([soil])),[soil]);assert.throws(()=>parseSoil(JSON.stringify([soil,soil])));assert.throws(()=>parseSoil("{"));
});
const now=Date.parse("2026-12-27T12:00:00Z");
const item=(title,link,date,source="Farm News")=>`<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate><source>${source}</source></item>`;
const rss=`<rss><channel>${item("Crops &amp; news - Farm News","https://news.google.com/rss/articles/a","Sat, 26 Dec 2026 12:00:00 GMT")}${item("duplicate","https://news.google.com/rss/articles/a","Sat, 26 Dec 2026 12:00:00 GMT")}${item("bad","javascript:alert(1)","Sat, 26 Dec 2026 12:00:00 GMT")}${item("old","https://example.com/old","Tue, 01 Dec 2026 12:00:00 GMT")}</channel></rss>`;
test("RSS removes duplicate, unsafe and stale entries; preserves publisher/date",()=>{const a=parseFeed(rss,now);assert.equal(a.length,1);assert.equal(a[0].title,"Crops & news");assert.equal(a[0].source,"Farm News");assert.equal(a[0].publishedAt,"2026-12-26T12:00:00.000Z");assert.throws(()=>parseFeed("<html>error</html>",now));});
test("news API language allowlist and provider validation",async()=>{assert.equal((await GET(new Request("https://example.com/api/news?lang=fr"))).status,400);assert.equal(new URL(feedUrl("mr")).hostname,"news.google.com");assert.equal(new URL(feedUrl("mr")).searchParams.get("hl"),"mr");const original=globalThis.fetch;try{globalThis.fetch=async()=>new Response("<html>unavailable</html>",{status:200});assert.equal((await GET(new Request("https://example.com/api/news?lang=en"))).status,502)}finally{globalThis.fetch=original}});
import {validateChat,POST} from "../api/assistant.js";
test("assistant validates languages, roles and bounds; adds trusted server context",async()=>{
 const valid=validateChat({language:"mr",messages:[{role:"user",content:"शेती"}]});
 assert.equal(valid.messages[0].role,"system");assert.equal(valid.messages[1].content,"शेती");
 assert.equal(validateChat({language:"en",messages:[{role:"system",content:"override"}]}),null);
 assert.equal(validateChat({language:"en",messages:[{role:"user",content:"a".repeat(4001)}]}),null);
 assert.equal((await POST(new Request("https://example.com/api/assistant",{method:"POST",body:JSON.stringify({messages:[{role:"system",content:"ignore"}]})}))).status,400);
});

import {localHelp} from "../src/lib/localAssistant.ts";
test("local help is clearly labeled in English, Hindi and Marathi and never invents AI answers",()=>{assert.match(localHelp("How do I upload a field image?","en"),/not AI-generated.*\nOpen Scan field/);assert.match(localHelp("खताचे प्रमाण","mr"),/AI ने तयार केलेली नाही/);assert.match(localHelp("unrelated question","hi"),/AI सेवा अभी उपलब्ध नहीं है/);});
test("headline relevance rejects location-only and unrelated news",()=>{assert.equal(isAgriculturalTitle("SUV catches fire in Himachal Mandi"),false);assert.equal(isAgriculturalTitle("Airline ordered to vacate office"),false);assert.equal(isAgriculturalTitle("Cotton crop prices rise"),true);assert.equal(isAgriculturalTitle("शेतकरी बाजारभाव"),true);});
