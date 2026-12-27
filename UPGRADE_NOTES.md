# WeedVision AI — product workspace upgrade

This branch modernizes the existing React/TypeScript frontend. The original YOLOv11 service, API request format, Supabase schema, signed device identity, Shopify integration, and translations are retained. The production repository can deploy these updates from main after preview verification.

## Highlights
- Responsive, keyboard-accessible navigation to scan, activity, farm tools, weather and store.
- Original illustrative hero art (generated for the site; it is not a model output or a training/validation sample).
- Clear scan workspace with JPG/PNG/WEBP validation (10 MB maximum), duplicate request guard, bounded request time, error feedback and CSV download.
- Annotated and original images are shown without cropping; returned model confidence is constrained to its existing 0–100 percentage contract.
- Device scan history shows empty/loading/error states; dashboard uses the latest 1,000 saved records and weights confidence by detection count.
- Official daily AGMARKNET records are requested through the server-side Vercel function. Existing stored records are separate and explicitly unverified; no sample prices are injected.
- Weather searches a user-entered Indian city/village, then fetches current conditions and a 3-day forecast from Open-Meteo. No account or precise device location is requested. It is an informational forecast, not a spray or irrigation recommendation. The public API is intended for non-commercial use; obtain appropriate service terms before a commercial rollout.
- All new public-facing UI labels are provided in English, Hindi and Marathi. Existing language and theme controls remain.
- Restored page zoom and corrected a missing PWA icon reference.

## Verification
Run from the repository root with Node.js 24+:

```sh
npm ci
npm run build
npx tsc --noEmit -p tsconfig.app.json
node --test tests/*.test.mjs
```

For an actual integration check, use the existing valid Supabase environment variables, upload an authorized field photo, and verify the deployed YOLO model response, history persistence, current market data and weather results. No database migration is needed. Official mandi data requires a server-side provider API key. The frontend never claims an illustrative photo is a real detection.

## Preview and deployment
Use a Vercel preview for this branch if the repository is connected to Vercel. Verify the scan, store, translations and responsive layout before merging. Merge only after verification.

## Farm notebook extension
Inspired by common farmer workflow features, this original implementation adds:
- Local crop records: field area in acres, sowing date, season, stage, user-supplied lab pH and notes.
- Personal crop task planner: user-entered due dates, overdue/today/upcoming indicators, complete/reopen, linked crop deletion confirmation.
- Browser-local persistence and JSON export (no account or cloud sync); exported data can be read outside the app.
- Official farmer portal shortcuts for soil health, scheme information and agricultural markets.
- All new labels in English, Hindi and Marathi. No AI diagnosis, automated pesticide/spray schedule, scheme eligibility determination or disease-risk estimates are fabricated.

Run all unit tests with `node --test tests/*.test.mjs`.

### Guest-only field prediction review upgrade
- No login/account system added; signed device identity, scan history and local farm notebook remain unchanged.
- Crop, potential-weed and unmapped model labels are shown separately. The category mapping covers documented labels only (Cotton, Maize, Soybean and known weeds); all other labels require review. The 75% UI review threshold is not calibrated model accuracy.
- Legacy treatment fields are discarded on new prediction parsing; the scan UI, CSV and WhatsApp reports no longer provide model-generated chemical doses or purchase links. Neutral crop nutrition and weed management guidance explains verification steps.
- Spray records use a manually selected follow-up inspection date rather than calculating a repeat treatment interval. Previous dates are preserved and marked for review; no database schema migration.


## Report and official market feed
- The English PDF export includes scan time, count breakdown, available original/annotated photos and each predicted label, confidence and review status. Photos may be omitted if unavailable to the browser. The export is client-side and does not use a PDF upload service.
- /api/mandi uses the official [Daily Mandi Prices API](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070). Create an authorized data.gov.in account/API key and add DATA_GOV_IN_API_KEY in Vercel Project Settings → Environment Variables for Production and Preview. Redeploy after adding it. Never use a VITE_ prefix or commit the key. Provider access may need approval.
- No key, failed provider requests, and empty results are clearly distinguished. Only validated records from the selected state are displayed, up to 200 per request, with arrival dates; not a complete or real-time market feed. Legacy stored data is expressly unverified. State selection defaults to Maharashtra. Local development without Vercel's function runtime will not access the feed.
- npm run build, TypeScript, and node --test tests/*.test.mjs verify the implementation; provider tests use fixtures, not real quotes.

## Release freshness
The home page now requests HTML from the network on online navigation; the service worker retains the precached app shell as an offline fallback. Existing users may need one refresh to activate the new worker. Do not clear site storage: local crop/task notes are browser-local. Home actions highlight PDF reports and mandi/weather.

## Official provider API contract
Authenticated provider console verified the live resource with JSON, limit and the documented `filters[state.keyword]` parameter. Records use `arrival_date` in DD/MM/YYYY and numeric min/max/modal prices. The gateway uses the documented filter and offset parameters, then sorts returned records locally by reporting date. No credential or provider request URL is stored in the repository.

## WeedVision AI 2.0
- Reorganized farmer experience into a responsive app workspace with a persistent desktop sidebar and mobile bottom navigation. Existing hash links remain compatible.
- Added crop lifecycle/calendar views using the existing versioned local notebook, and a separate local lab-measured soil test dashboard with export. No farmer login or database migration required.
- Added searchable recent agricultural headlines via a cached, bounded RSS proxy; publisher/date/source shown, with explicit unavailable and cached states. Scheme explorer opens official portals and does not decide eligibility.
- Voice-enabled English/Hindi/Marathi chat uses the configured support service via a validated server proxy. Voice depends on browser support and permission; text works as the fallback. No automated chemical dosing or eligibility decisions.
- Farm analytics compare recorded crop income/expense and identify known weed labels only. Ledger totals are scoped to the latest 50 loaded records.
- Existing YOLO inference and reports, AGMARKNET integration, device-scoped Supabase history, weather, store, and PWA shell are retained.
- New tests cover calendar, soil validation, RSS filtering and assistant payload validation. No private keys were added; live AI availability depends on its configured provider.

- If the configured AI service returns an error, the assistant displays visibly labeled built-in app help (not generated AI) in English, Hindi or Marathi. No paid gateway was enabled. RSS filters titles for agricultural relevance before displaying them.
