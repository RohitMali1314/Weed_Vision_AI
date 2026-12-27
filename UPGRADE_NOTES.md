# WeedVision AI — product workspace upgrade

This branch modernizes the existing React/TypeScript frontend. The original YOLOv11 service, API request format, Supabase schema, signed device identity, Shopify integration, and translations are retained. It is designed as a review/preview branch, not a production deployment.

## Highlights
- Responsive, keyboard-accessible navigation to scan, activity, farm tools, weather and store.
- Original illustrative hero art (generated for the site; it is not a model output or a training/validation sample).
- Clear scan workspace with JPG/PNG/WEBP validation (10 MB maximum), duplicate request guard, bounded request time, error feedback and CSV download.
- Annotated and original images are shown without cropping; returned model confidence is constrained to its existing 0–100 percentage contract.
- Device scan history shows empty/loading/error states; dashboard uses the latest 1,000 saved records and weights confidence by detection count.
- Existing market data remains the source of rates. The latest 100 records can be searched, filtered by market and sorted by stored modal price. No sample prices are injected.
- Weather searches a user-entered Indian city/village, then fetches current conditions and a 3-day forecast from Open-Meteo. No account or precise device location is requested. It is an informational forecast, not a spray or irrigation recommendation. The public API is intended for non-commercial use; obtain appropriate service terms before a commercial rollout.
- All new public-facing UI labels are provided in English, Hindi and Marathi. Existing language and theme controls remain.
- Restored page zoom and corrected a missing PWA icon reference.

## Verification
Run from the repository root with Node.js 24+:

```sh
npm ci
npm run build
npx tsc --noEmit -p tsconfig.app.json
node --test tests/prediction.test.mjs
```

For an actual integration check, use the existing valid Supabase environment variables, upload an authorized field photo, and verify the deployed YOLO model response, history persistence, current market data and weather results. No new database migration or secret is needed for this branch. The frontend never claims an illustrative photo is a real detection.

## Preview and deployment
Use a Vercel preview for this branch if the repository is connected to Vercel. Verify the scan, store, translations and responsive layout before merging. The production main branch is unchanged.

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
