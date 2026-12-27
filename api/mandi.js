// Public AGMARKNET daily records via India's Open Government Data platform.
const SOURCE = "https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi";
const RESOURCE = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
const LIMIT = 200;
const headers = { "Cache-Control": "no-store" };
const clean = (value) => typeof value === "string" ? value.trim().slice(0, 120) : "";
function priceDate(value) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value));
  const iso = m ? `${m[3]}-${m[2]}-${m[1]}` : String(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(iso + "T00:00:00Z");
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === iso ? iso : null;
}
export function normalizeRecord(raw, index) {
  if (!raw || typeof raw !== "object") return null;
  const crop_name = clean(raw.commodity), market = clean(raw.market), state = clean(raw.state);
  const date = priceDate(raw.arrival_date);
  const prices = [raw.min_price, raw.max_price, raw.modal_price].map(n => n === null || n === undefined || String(n).trim() === "" ? NaN : Number(n));
  const [min_price, max_price, modal_price] = prices;
  if (!crop_name || !market || !state || !date || prices.some(n => !Number.isFinite(n) || n <= 0) ||
      min_price > modal_price || modal_price > max_price) return null;
  return { id: "ogd-" + index, crop_name, market, state, district: clean(raw.district),
    variety: clean(raw.variety), grade: clean(raw.grade), price_date: date, min_price, max_price, modal_price, unit: "quintal" };
}
export async function GET(request) {
  const state = new URL(request.url).searchParams.get("state") || "Maharashtra";
  if (!/^[A-Za-z][A-Za-z .&-]{1,49}$/.test(state)) return Response.json({ error: "invalid_state" }, { status: 400, headers });
  const key = process.env.DATA_GOV_IN_API_KEY;
  if (!key) return Response.json({ error: "not_configured", source: SOURCE }, { status: 503, headers });
  try {
    const url = new URL(RESOURCE);
    url.search = new URLSearchParams({ "api-key": key, format: "json", limit: String(LIMIT),
      "filters[state]": state, "sort[arrival_date]": "desc" }).toString();
    const response = await fetch(url, { signal: AbortSignal.timeout(9000), redirect: "error" });
    if (!response.ok) throw new Error("Provider returned non-success");
    const data = await response.json();
    if (!Array.isArray(data.records)) throw new Error("Malformed provider response");
    const records = data.records.map(normalizeRecord).filter(r => r && r.state.toLowerCase() === state.toLowerCase())
      .sort((a, b) => b.price_date.localeCompare(a.price_date));
    if (data.records.length && !records.length) throw new Error("Invalid source records");
    return Response.json({ source: SOURCE, records, retrievedAt: new Date().toISOString(), limit: LIMIT },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60" } });
  } catch {
    // Never log upstream URLs, which contain credentials.
    console.error("AGMARKNET daily feed request failed");
    return Response.json({ error: "source_unavailable", source: SOURCE }, { status: 502, headers });
  }
}
