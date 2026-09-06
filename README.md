# 🌾 Krishisahayak(Weed Vision AI) — AI-Powered Crop & Weed Management Platform

**KrishiSahayak** is an AI-powered agricultural assistance platform designed to help farmers identify weeds, receive crop and fertilizer recommendations, monitor market prices, manage farm activities, and access useful agricultural services through a simple and multilingual interface.

🌐 **Live Demo:** https://weed-vision-ai.vercel.app/

---

## 📌 Overview

KrishiSahayak combines modern web technologies with AI-based crop and weed analysis to provide farmers with practical, accessible, and easy-to-use agricultural tools.

The platform is designed with a focus on:

* 🌱 Weed identification using AI
* 🌾 Crop and fertilizer recommendations
* 💰 Market price information
* 🧮 Farm profit calculation
* 🏪 Agricultural product store
* 📍 Nearby agricultural shop locator
* 📊 Scan history and detection records
* 💬 Agricultural support chat
* 🔔 SMS notifications
* 🗣️ Voice assistance
* 🌐 English, Hindi, and Marathi language support
* 📱 Responsive and mobile-friendly interface

---

## ✨ Key Features

### 🤖 AI Weed Detection

Upload an image of a crop field or plant and analyze it using an AI-powered detection system.

The platform is designed to work with a YOLO-based computer vision model through a backend API.

### 🌱 Fertilizer Recommendations

Provides fertilizer recommendations based on crop-related information and detection results.

### 💰 Market Prices

Displays agricultural market price information to help farmers make better selling decisions.

### 🧮 Farm Profit Calculator

Calculate estimated farm revenue, expenses, profit, and other useful financial information.

### 🏪 Agri Store

Browse agricultural products such as:

* Seeds
* Fertilizers
* Pesticides
* Micronutrients
* Crop protection products

### 📍 Nearby Shop Locator

Helps users locate agricultural stores and services nearby.

### 📊 Scan History

Users can access previous crop/weed detection records and review their results.

### 💬 Support Chat

Provides an agricultural support interface where users can ask questions and receive assistance.

### 🗣️ Voice Assistant

Voice-based interaction is included to make the platform easier to use.

### 🌐 Multilingual Support

The application supports:

* 🇬🇧 English
* 🇮🇳 Hindi
* 🇮🇳 Marathi

---

## 🏗️ System Architecture

```text
                    ┌─────────────────────┐
                    │        User         │
                    │   Web / Mobile      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   React Frontend    │
                    │   Vite + TypeScript │
                    │       Vercel        │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
       ┌─────────────┐  ┌─────────────┐  ┌──────────────┐
       │  Supabase   │  │  Backend API │  │ External APIs│
       │ Auth + DB   │  │ Flask + YOLO │  │ / Services   │
       └─────────────┘  └──────┬──────┘  └──────────────┘
                               │
                               ▼
                       ┌──────────────┐
                       │ YOLO Model   │
                       │ Weed         │
                       │ Detection    │
                       └──────────────┘
```

---

## 🛠️ Technology Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* shadcn/ui
* React Hooks

### Backend

* Python
* Flask
* YOLO
* REST API

### Database & Services

* Supabase
* Supabase Authentication
* Supabase Database
* Supabase Edge Functions

### Deployment

* Vercel — Frontend
* Render — Backend API
* Supabase — Database & backend services

---

## 📂 Project Structure

```text
KrishiSayak/
│
├── public/
│   ├── favicon.png
│   ├── robots.txt
│   └── ...
│
├── src/
│   ├── assets/
│   │   └── store/
│   │
│   ├── components/
│   │   ├── AgriStore.tsx
│   │   ├── ImageUpload.tsx
│   │   ├── DetectionTable.tsx
│   │   ├── FertilizerRecommendations.tsx
│   │   ├── MarketPrices.tsx
│   │   ├── FarmProfitCalculator.tsx
│   │   ├── NearbyShopLocator.tsx
│   │   ├── SupportChat.tsx
│   │   └── ...
│   │
│   ├── integrations/
│   │   └── supabase/
│   │
│   ├── pages/
│   │   ├── Index.tsx
│   │   ├── Admin.tsx
│   │   └── NotFound.tsx
│   │
│   ├── hooks/
│   ├── i18n/
│   ├── lib/
│   ├── stores/
│   ├── App.tsx
│   └── main.tsx
│
├── supabase/
│   ├── functions/
│   └── migrations/
│
├── package.json
├── package-lock.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

* Node.js
* npm
* Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/KrishiSayak.git
cd KrishiSayak
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> Never commit your `.env` file or private API keys to GitHub.

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

---

## 🤖 AI Backend Setup

The AI weed detection system uses a Python Flask backend with a YOLO model.

The frontend communicates with the backend through an API endpoint.

Example architecture:

```text
React
   │
   │ Image Upload
   ▼
Flask API
   │
   ▼
YOLO Model
   │
   ▼
Detection Result
   │
   ▼
React UI
```

Backend deployment documentation is available in:

```text
FLASK_BACKEND_SETUP.md
```

---

## ☁️ Deployment

### Frontend

The frontend is deployed using Vercel.

Live application:

https://weed-vision-ai.vercel.app/

### Backend

The Flask AI backend can be deployed separately using a service such as Render.

The production frontend should communicate with the deployed backend URL instead of a local development URL such as:

```text
http://localhost:5000
```

---

## 🔐 Security

The project follows basic security practices including:

* Environment variables for configuration
* `.env` excluded from Git
* Supabase authentication
* Backend API separation
* Server-side handling of private credentials
* CORS configuration for production deployment

**Important:** Never upload private API keys, service-role keys, passwords, or other secrets to GitHub.

---

## 🌍 Supported Languages

| Language | Support |
| -------- | ------- |
| English  | ✅       |
| Hindi    | ✅       |
| Marathi  | ✅       |

---

## 📱 Responsive Design

KrishiSayak is designed to work across:

* 💻 Desktop
* 📱 Mobile
* 📟 Tablet

The interface is optimized for simple navigation and accessibility.

---

## 🎯 Project Goals

The primary goal of KrishiSayak is to make agricultural technology more accessible by bringing multiple useful tools into one platform.

The project aims to help farmers:

1. Identify weeds using AI.
2. Understand crop-related problems.
3. Select suitable agricultural inputs.
4. Access market information.
5. Estimate farming profitability.
6. Find nearby agricultural stores.
7. Maintain detection history.
8. Get agricultural assistance in regional languages.

---

## 🔮 Future Improvements

Potential future enhancements include:

* 📸 Improved weed and disease detection accuracy
* 🌦️ Weather-based recommendations
* 🛰️ Satellite-based crop monitoring
* 📈 Advanced farm analytics
* 🔔 Real-time agricultural alerts
* 🧠 More crop and weed classes
* 🗣️ Improved regional-language voice interaction
* 📲 Progressive Web App improvements
* 👨‍🌾 Personalized farmer dashboards

---

## 👨‍💻 Project

**KrishiSayak**
AI-powered agricultural assistance platform.

Built using **React, TypeScript, Vite, Supabase, Flask, and YOLO**.

---

## 📄 License

This project is intended for educational, development, and demonstration purposes.

Add an appropriate open-source license before distributing the project for external use.
