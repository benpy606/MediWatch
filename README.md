<div align="center">

<img src="public/icons/icon-512.png" alt="MediWatch logo" width="104" height="104" />

# MediWatch

**Elderly-first medication adherence assistant & real-time caretaker console**

🏆 **1st Place Winner — Intra-College Hackathon** · Built by **Team DualCore** (*Benson Paul & Steffi*)

[![Live Demo](https://img.shields.io/badge/Live_Demo-mediwatch--ben.vercel.app-0369A1?style=for-the-badge&logo=vercel&logoColor=white)](https://mediwatch-ben.vercel.app)
[![Hackathon](https://img.shields.io/badge/Hackathon-1st_Place_Winner-F59E0B?style=for-the-badge)](https://github.com/benpy606/MediWatch)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA-047857?style=for-the-badge)](#accessibility-wcag-22-aa)
[![License: MIT](https://img.shields.io/badge/License-MIT-475569?style=for-the-badge)](LICENSE)

[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime_%26_Auth-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)

</div>

---

## 🏆 About the Project & Hackathon Win

**MediWatch** won **1st Place at the Intra-College Hackathon** for **Team DualCore** (**Benson Paul** & **Steffi**).

Elderly patients managing multiple daily prescriptions frequently struggle with tiny blister-pack print, confusing meal timings, language barriers, accidental double-dosing, and misplaced pill boxes—while family caretakers lack real-time visibility from afar.

**MediWatch** bridges both sides with a paired two-device experience:
1. **Elder View** — Zero-clutter, high-contrast dose guidance with a visual 10-slot blister strip, 4-language neural voice guidance, pill-box beacon locator, overdose lockout protection, and 1-tap emergency escalation.
2. **Caretaker Console** — Authenticated dashboard with live adherence tracking, prescription OCR scanning (`tesseract.js` + optional Gemini Vision), stock refill management, and 15-minute missed-dose escalations.

> Explore the full feature breakdown in [docs/FEATURES.md](docs/FEATURES.md).

---

## ✨ Key Features

| Area | Highlights |
| :--- | :--- |
| **Elder Dose Guidance** | Giant **`I TOOK IT`**, **`REMIND ME IN 10 MIN`**, and **`I MISSED THIS`** actions with Undo, 4-hour overdose safety lockout, midnight-safe countdowns, and a 10-slot **Visual Foil Strip** (`VisualPillStrip`) showing pill shape, color, and next slot. |
| **Pill Box Locator** | **`WHERE IS IT?`** modal displays the exact storage landmark (e.g., *Kitchen Top Shelf*), plays a Web Audio locator chime, and reads the location aloud. |
| **4-Language Voice & AI** | Full UI + medication field localization in **English (`en-IN`)**, **Hindi (`hi-IN`)**, **Marathi (`mr-IN`)**, and **Tamil (`ta-IN`)**; neural TTS via `msedge-tts` with browser fallback; floating voice orb; and schedule-grounded **Ask MediWatch** Q&A (`gemini-2.0-flash` + offline local fallback engine). |
| **Caretaker Console** | 4 accessible tabs (**Overview**, **Medications**, **Patient & Pairing**, **Activity Logs**), inline Medi Box Location sync, `+10 Refill Strip`, add/edit/delete modals, and live escalation previews. |
| **Rx Prescription OCR** | Upload prescription or blister-strip photos (`tesseract.js` in-browser OCR + optional Gemini Vision via `/api/rx-ocr`) with editable extracted schedules and Cardiac/Fever demo presets. |
| **Two-Device Pairing & Sync** | Caretakers sign in via Supabase Auth and generate 15-minute one-time 6-digit pairing codes (`verify_and_pair_device` RPC). Elder devices stay connected with Supabase Realtime + offline local caching. |
| **Elder-Only Alarms & OS Alerts** | Web Audio alarms, chimes, and spoken prompts are strictly scoped to paired Elder devices (`isElderModeActive`), while Caretakers receive escalation banners and OS notifications without noisy alarm overlap. |
| **3 Themes + PWA** | **Light**, **Soft Dark**, and **AMOLED Pure Black (`#000000`)** themes, installable PWA (`manifest.json` + `sw.js`), and Android wrapper files in [`android/`](android). |

---

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Elder["Elder Device (Paired via 6-Digit Code)"]
    EV["ElderView + VisualPillStrip"]
    VA["Voice Orb (Web Speech + msedge-tts)"]
    AL["Elder-Only Alarms & Chimes"]
  end

  subgraph Backend["Next.js App Router & API Routes"]
    API_VOICE["/api/voice (msedge-tts)"]
    API_ASK["/api/ask-mediwatch (Gemini + Local Engine)"]
    API_OCR["/api/rx-ocr (Tesseract + Gemini Vision)"]
    API_ESC["/api/escalate (Webhook / Twilio SMS)"]
  end

  subgraph Supa["Supabase"]
    AUTH["Supabase Auth (Caretaker)"]
    DB["Postgres + Realtime Sync"]
    RPC["verify_and_pair_device RPC"]
  end

  subgraph Care["Caretaker Console"]
    CC["Overview · Meds · Patient · Logs"]
    RX["RxScanner + PairingCodeCard"]
  end

  EV <--> DB
  CC <--> DB
  CC --> AUTH
  EV --> RPC
  VA --> API_VOICE
  EV --> API_ASK
  RX --> API_OCR
  EV --> API_ESC
```

---

## ♿ Accessibility (WCAG 2.2 AA)

MediWatch is engineered for low-vision seniors and assistive technology users:
- **Pinch-to-Zoom Enabled:** Unlocks viewport scaling (`width=device-width, initial-scale=1`).
- **Contrast Compliant:** Semantic color tokens across Light, Soft Dark, and AMOLED meet WCAG 2.2 AA text (`>= 4.5:1`) and input boundary (`>= 3.0:1`) contrast ratios.
- **Full Keyboard & Screen Reader Support:** Skip-to-main-content link, complete WAI-ARIA `tablist`/`tab`/`tabpanel` arrow-key navigation, circular modal focus trapping with `Escape` and return-focus restoration (`useDialogA11y`), `44×44px` touch targets, `aria-live` status announcements, and `prefers-reduced-motion` support.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4, Lucide Icons |
| **Backend & Sync** | Supabase (Auth, Postgres, Realtime, RPC), Next.js Route Handlers |
| **AI & OCR** | `tesseract.js` (client-side OCR), Google Gemini (`gemini-2.0-flash`, optional), deterministic local Q&A engine |
| **Voice & Alerts** | `msedge-tts` neural voices, Web Speech API (`SpeechRecognition` / `speechSynthesis`), Web Audio API, Service Worker Notifications |
| **Escalations** | Webhook (`ESCALATION_WEBHOOK_URL`) & Twilio SMS (optional, with sandbox preview fallback) |

---

## 📁 Project Structure

```text
mediwatch/
├── .github/                   # Issue & PR templates
├── android/                   # Android app wrapper resources
├── docs/
│   ├── FEATURES.md            # Detailed feature catalog
│   └── archive/               # Early Phase 1 hackathon specs
├── public/
│   ├── icons/                 # PWA icons (192x192, 512x512)
│   ├── samples/               # Sample prescription images for OCR demo
│   ├── icon-512.jpg
│   ├── manifest.json          # PWA manifest
│   └── sw.js & offline.html   # Service worker & offline fallback
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ask-mediwatch/ # Schedule-grounded AI / local Q&A endpoint
│   │   │   ├── escalate/      # Missed-dose, low-stock & emergency webhook/SMS
│   │   │   ├── rx-ocr/        # Prescription OCR endpoint
│   │   │   └── voice/         # Neural TTS synthesis via msedge-tts
│   │   ├── globals.css        # Light / Soft Dark / AMOLED tokens & animations
│   │   ├── layout.tsx         # Fonts, PWA metadata & zoom-enabled viewport
│   │   └── page.tsx           # App shell, session restore, sync & Elder alarm loop
│   ├── components/
│   │   ├── caregiver/         # Overview, Medications, Patient, Logs & StatusBadge
│   │   ├── AskMediWatchSheet.tsx
│   │   ├── CaregiverConsole.tsx
│   │   ├── CaregiverLogin.tsx
│   │   ├── ElderPairingScreen.tsx
│   │   ├── ElderView.tsx
│   │   ├── ModeSelector.tsx
│   │   ├── Navbar.tsx
│   │   ├── PairingCodeCard.tsx
│   │   ├── PillIllustration.tsx
│   │   ├── RxScanner.tsx
│   │   ├── ServiceWorkerRegistrar.tsx
│   │   ├── VisualPillStrip.tsx
│   │   └── VisualTimePicker.tsx
│   ├── hooks/
│   │   ├── useDialogA11y.ts   # Modal focus trap, Escape & return-focus hook
│   │   └── useVoiceAssistant.ts
│   └── lib/                   # i18n (EN/HI/MR/TA), medStatus, elderChimes, syncService, rxParser
├── supabase/
│   └── schema.sql             # Database tables, RLS policies & pairing RPC
├── .env.example               # Environment variable template
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js 20+** and **npm**
- A **Supabase** project (for Caretaker Auth, Realtime sync, and 6-digit device pairing)

### 2. Clone & Install
```bash
git clone https://github.com/benpy606/MediWatch.git
cd MediWatch
npm install
```

### 3. Configure Supabase Schema
Run the SQL in [`supabase/schema.sql`](supabase/schema.sql) inside your Supabase SQL Editor to set up `patient_profiles`, `medications`, `adherence_logs`, `pairing_codes`, `paired_devices`, and the `verify_and_pair_device` RPC.

### 4. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Your Supabase anonymous/public key |
| `GEMINI_API_KEY` | Optional | Enables Gemini-powered `Ask MediWatch` & Rx Vision OCR (falls back to local engines when unset) |
| `ESCALATION_WEBHOOK_URL` | Optional | Webhook endpoint for missed-dose / emergency alerts |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_FROM_NUMBER` / `CAREGIVER_PHONE_NUMBER` | Optional | Enables live SMS escalations (runs in sandbox preview mode when unset) |

### 5. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build & Verify
```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## 👥 Team DualCore

Built with care by **Team DualCore** — **1st Place Winners, Intra-College Hackathon (2026)**:
- **Benson Paul**
- **Steffi**

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.
