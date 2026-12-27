# WeedVision AI | KrishiSahayak

**AI-assisted field observation and farm planning, built for Indian farmers.**

[**Live demo**](https://weed-vision-ai.vercel.app/) · [Upgrade notes](UPGRADE_NOTES.md) · [Backend setup reference](FLASK_BACKEND_SETUP.md)

WeedVision AI is a responsive, multilingual agricultural assistant. Farmers can scan a field photo, review YOLOv11 crop and weed predictions, and use practical farm planning tools without creating an account.

![Illustrative crop field](public/field-hero.webp)

*Illustrative project artwork, not a model prediction or validation sample.*

## Features

| Module | What it does |
| --- | --- |
| Field scanner | Upload JPG, PNG or WEBP images (up to 10 MB) or use the camera; display model labels, confidence and annotated images. |
| Prediction review | Separates known crop labels, potential weeds and unmapped labels. Flags uncertain predictions for review; exports PDF/CSV and shares observation reports. |
| Scan history | Device-scoped Supabase records and recent scan statistics. |
| Farm notebook | Crop records, acreage, sowing dates, growth stage, lab-reported soil pH, personal tasks and JSON export. Notebook data stays in the current browser. |
| Farm tools | Search official daily AGMARKNET records (requires configured API access), view separately labelled unverified stored records, calculate farm profit and check weather. |
| Farm resources | Official soil testing, agricultural market and government scheme portals. |
| Agri store and support | Browse agricultural inputs, locate nearby shops and access the support interface. |
| Accessibility | English, Hindi and Marathi; responsive layout, theme selection and installable PWA support. |

## Architecture

```mermaid
flowchart TD
    A["Farmer · web / mobile"] --> B["React + TypeScript frontend · Vercel"]
    B -->|Field image| C["Flask inference API · Hugging Face Spaces"]
    C --> D["YOLOv11 object detection"]
    D -->|Labels, confidence, annotated image| B
    B -->|Signed device identity| E["Supabase · scan history / farm data / edge functions"]
    B --> F["Browser-local crop notebook"]
    B --> G["Open-Meteo weather"]
    B --> I["Vercel /api/mandi · AGMARKNET"]
    B --> H["Agri store / official portals"]
```

The public repository contains the web application, database integration files and setup documentation. The model service is deployed separately. Model weights and training datasets are not distributed in this repository.

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, i18next
- **AI inference:** YOLOv11, Python, Flask REST API
- **Data and services:** Supabase PostgreSQL, edge functions, signed device identity, Open-Meteo and Shopify integration
- **Hosting:** Vercel for the frontend; Hugging Face Spaces for the current inference endpoint

## Getting started

### Prerequisites

Node.js 24+, npm and Git.

```bash
git clone https://github.com/RohitMali1314/Weed_Vision_AI.git
cd Weed_Vision_AI
npm ci
cp .env.example .env.local
```

Set the two variables in `.env.local` with your own Supabase project URL and **public publishable key**. Never put service-role keys, passwords or secret API tokens in frontend environment files.

The Supabase database and edge functions must be configured for device-scoped features. See the existing project integration and migrations. The deployed inference endpoint is configured in the frontend; review the backend setup documentation before hosting your own model.

```bash
npm run dev
```

Open the local URL printed by Vite.

## Testing and verification

```bash
node --test tests/*.test.mjs
npx tsc --noEmit -p tsconfig.app.json
npm run build
```

The latest upgrade passed 11 automated tests, a TypeScript and production build check, and mocked desktop/mobile workflow tests. The deployed scanner was also verified with a real authorized field image: upload, inference, confidence display, annotated image and scan-history persistence worked end to end. This is a functional verification, not a measurement of overall model accuracy.

## Model and data limitations

- AI labels are predictions, not confirmed plant identifications. The review rule uses a 75% interface threshold and unmapped labels; it is not a calibrated accuracy threshold.
- The crop/weed display currently maps documented labels only; unfamiliar labels are marked unclassified.
- A photo does not establish nutrient deficiency, safe chemical treatment or spray frequency. Verify the crop and species with a qualified agricultural expert.
- Weather forecasts are estimates; stored mandi prices may not represent current actual market offers. Confirm both before making field or trading decisions. Check Open-Meteo licensing before commercial usage.
- Farm notebook records are browser-local, and device-scoped scan history is not a cross-device account.

## Project structure

```text
public/                      Static assets and PWA icons
src/components/              Scanner, notebook, weather, store and activity
src/pages/                   Routes and field-analysis workflow
src/lib/                     Prediction parsing, review rules and data helpers
src/i18n/                    English, Hindi and Marathi translations
src/integrations/supabase/   Database client and types
supabase/                    Edge functions and migrations
tests/                       Regression tests
```

## Project team

Rohit Mali · Sakshi Padalkar · Shivam Narevekar

This repository showcases the project for educational and portfolio purposes. No open-source license is asserted; check the project owners' permission before redistribution.

## Official mandi data setup

Set the server-only Vercel environment variable `DATA_GOV_IN_API_KEY` using your authorized data.gov.in API key, then redeploy. The feed will show unavailable until the provider returns valid records. Do not commit this value or add a VITE_ prefix. See [upgrade notes](UPGRADE_NOTES.md).
