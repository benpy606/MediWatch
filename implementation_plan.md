# VitalPulse — Full Implementation Plan (Phase 1 Shell + 3 Feature Branches)

## Goal Description

Build **VitalPulse**, a dual-persona medication adherence & caregiver console in `d:\Projects\hacka` using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**, structured around [1st push.md](file:///d:/Projects/hacka/1st%20push.md), styled with the **uploaded Light / Dark dual-mode color palette**, and organized into a clean **`main` UI-first shell** plus **3 isolated feature branches**:

1. **`main` (Phase 1):** Complete responsive UI shell, design tokens, mock data (`src/lib/mockMeds.ts`), multilingual UI dictionary, and `// TODO: BRANCH_FEATURE` hooks.
2. **Branch 1 — `feat/voice-and-lockout`:** Multilingual voice-based medication assistant (**English, Hindi, Marathi, Tamil**), spoken reminders, verbal response recognition (`"Taken"`, `"Not taken"`, `"Remind me later"`), large visual button fallbacks, and overdose lockout enforcement.
3. **Branch 2 — `feat/rx-ocr`:** Prescription & pill-strip camera/photo OCR pipeline extracting medicines, timings, and visual pill cues into the live schedule.
4. **Branch 3 — `feat/refill-escalation`:** Automated low-stock refill warnings, 15-minute missed-dose escalation timer, and WhatsApp/SMS caregiver & emergency alerting.

> [!NOTE]
> **Delivery Strategy (Web-First + Optional App Wrapper):** Building Next.js App Router first delivers an immediate mobile-responsive Web App / PWA. Once the 3 branches merge into `main`, wrapping the UI in **Capacitor** can turn it into an installable Android `.apk` with scheduled local alarms (`@capacitor/local-notifications`) and native speech/camera plugins without rewriting the UI.

---

## User Review Required

> [!IMPORTANT]
> **Palette Reconciliation (`1st push.md` vs. Uploaded Palette)**
> [1st push.md](file:///d:/Projects/hacka/1st%20push.md) specifies `#000000` AMOLED monochrome with `#FFFFFF` CTAs and "zero blue". Per your instruction to *"use this colour pallette accordingly"*, `main` uses the uploaded **Light & Dark Dual-Mode Design System**:
> - **Dark Mode (Default):** `#121212` Level 0 canvas, Elevation Levels 1–5 (`#1E1E1E` → `#333333`), Panel `#222222`, `rgba(255, 255, 255, 0.09)` borders, and `87% / 60% / 38%` white text opacity hierarchy.
> - **Light Mode (Daytime Toggle):** `#F1F2F6` canvas, `#FAFAFA` panels, `#E8E8E8` borders, and `87% / 60% / 38%` black text opacity hierarchy.
> - **Primary Accent (`#2673DD`):** Active segmented controls, focus rings, active voice-listening rings, and Rx preset chips (`20% / 5%` Light; `30% / 14%` Dark).
> - **Semantic Colors:** Success (`#42CD77` / `#309052`), Warning (`#FFBD00` / `#B48201`), Error (`#EE2C4C` / `#A62732`), Jeans (`#648BA7` / `#53768F`), plus Highlights (`BK #FF8B5E`, `CK #FAE033`, `SK #FF74D9` @ `87%`).

> [!WARNING]
> **WCAG Contrast & Elder Safety Guardrails**
> - **`Text 38%`** is restricted strictly to disabled controls and placeholders (~2.9:1); all readable copy uses **`Text 87%`** or **`Text 60%`**.
> - **Voice Safety:** Never mark a dose `TAKEN` on low-confidence speech recognition. Confirm verbally (*"Marked taken — tap Undo if wrong"*) and keep giant visual buttons (`I TOOK THIS`, `NOT TAKEN`, `REMIND ME LATER`) always reachable.
> - **SVG Icons over Emojis:** Raw spec emojis (`⚡`, `🔊`, `✅`, `⏰`, `🆘`, `⚪`) are replaced by **Lucide SVG icons** for accessibility and consistent rendering.

---

## Open Questions

1. **Voice Backend for Branch 1 (`feat/voice-and-lockout`):** Should Branch 1 default to zero-key browser **Web Speech API** (`speechSynthesis` + `SpeechRecognition`) with an optional server API route (`src/app/api/voice/route.ts` for **Sarvam AI / Google Cloud / Gemini**) when an API key is present in `.env.local`?
2. **Primary Elder CTA (`I TOOK THIS`) Color:** Confirm using **Success (`#309052` / `#42CD77`)** for the giant `I TOOK THIS` button vs. **Primary (`#2673DD`)** while reserving Success for the `TAKEN` badge.
3. **Default Theme:** Confirm launching in **Dark Mode (`#121212`)** by default with a Light/Dark toggle in `Navbar.tsx`.

---

## Architecture & Branch Topology

```mermaid
gitGraph
    commit id: "main: Phase 1 UI Shell + Tokens + mockMeds"
    branch feat/voice-and-lockout
    checkout feat/voice-and-lockout
    commit id: "i18n EN/HI/MR/TA + TTS + STT + Lockout"
    checkout main
    branch feat/rx-ocr
    checkout feat/rx-ocr
    commit id: "Camera/Dropzone + /api/rx-ocr + Highlight Tags"
    checkout main
    branch feat/refill-escalation
    checkout feat/refill-escalation
    commit id: "Stock Alerts + 15m Timer + /api/escalate"
    checkout main
    merge feat/voice-and-lockout
    merge feat/rx-ocr
    merge feat/refill-escalation
```

### Color System Reference

| Token Role | Light Mode | Dark Mode | VitalPulse UI Usage |
|---|---|---|---|
| **Canvas (Level 0)** | `#F1F2F6` | `#121212` | Root viewport background |
| **Panel / Card** | `#FAFAFA` | `#222222` | `Due Dose` card, `CaregiverConsole` bento panels |
| **Elevation L1–L5 (Dark)** | `—` | `#1E1E1E` (L1) → `#242424` (L2) → `#272727` (L3) → `#2C2C2C` (L4) → `#333333` (L5) | L1: Terminal log / sunken strip; L2: Switcher track; L3: Table header / secondary buttons; L4: Hover; L5: Modals |
| **Border** | `#E8E8E8` | `rgba(255, 255, 255, 0.09)` | `1px solid` card, table, and button dividers |
| **Text 87% / 60% / 38%** | `rgba(0,0,0, 0.87 / 0.60 / 0.38)` | `rgba(255,255,255, 0.87 / 0.60 / 0.38)` | Primary / Secondary / Disabled text only |
| **Primary (`#2673DD`)** | `#2673DD` / `20%` / `5%` | `#2673DD` / `30%` / `14%` | Active view switcher, focus rings, listening mic ring, active Rx preset |
| **Success** | `#42CD77` / `30%` / `9%` | `#309052` / `#1A3925` / `#16231A` | `TAKEN` badges, dose confirmation state |
| **Warning** | `#FFBD00` / `30%` / `9%` | `#B48201` / `#443310` / `#27210E` | `LOW STOCK: 3 LEFT`, `SNOOZED` / `REMIND LATER` |
| **Error** | `#EE2C4C` / `20%` / `5%` | `#A62732` / `#3F1B19` / `#291417` | `SIMULATE 15-MIN MISS`, `NOT TAKEN` / `MISSED`, WhatsApp/SMS preview, `ALERT FAMILY` |
| **Jeans** | `#648BA7` / `30%` / `9%` | `#53768F` / `#272F35` / `#1C2023` | `LOCKED` / `UPCOMING` tags, `PAT-8841-IN` pill |
| **Highlights (BK / CK / SK)** | `rgba(255,132,85,0.87)` / `(255,219,38,0.87)` / `(255,94,218,0.87)` | Same @ `0.87` alpha | Rx OCR field bounding tags & pill visual markers |

---

## Proposed Changes

### Phase 1 (`main` Branch): UI-First Shell & Shared Contracts

Initialize a Next.js App Router + TypeScript + Tailwind CSS project inside `d:\Projects\hacka` (preserving [1st push.md](file:///d:/Projects/hacka/1st%20push.md)) and install `lucide-react`.

#### [NEW] `src/app/layout.tsx` & `src/app/globals.css`
- Load **`Inter`** (`--font-sans`) and **`JetBrains_Mono`** (`--font-mono`) via `next/font/google`.
- Define all Light Mode (`:root`) and Dark Mode (`.dark`) CSS custom properties, Elevation Levels 0–5, `@media (prefers-reduced-motion: reduce)`, and `:focus-visible` ring styles.

#### [NEW] `src/lib/mockMeds.ts`
- Central typed state schema shared across all 3 feature branches:
  - `LanguageCode`: `'en' | 'hi' | 'mr' | 'ta'`
  - `MedStatus`: `'DUE' | 'TAKEN' | 'NOT_TAKEN' | 'SNOOZED' | 'UPCOMING' | 'LOCKED' | 'MISSED'`
  - `Medication`: `id`, `name`, `dosage`, `timingNote`, `scheduledTime`, `pillCue`, `stockLeft`, `lowStockThreshold`, `status`, `lockedUntil?`
  - `AdherenceLogEntry` & `RxPreset` (`Sample 1: Cardiac Rx`, `Sample 2: Fever Rx`)
- Initial mock dataset (`Tab. Pan-D`, `Tab. Dolo 650mg`, `Tab. Telma 40mg` with `stockLeft: 3`, `Tab. Shelcal 500`).

#### [NEW] `src/lib/i18n.ts`
- Lightweight UI & spoken-prompt dictionary for **`en` (English)**, **`hi` (हिन्दी)**, **`mr` (मराठी)**, and **`ta` (தமிழ்)** covering Elder View button labels (`I TOOK THIS`, `NOT TAKEN`, `REMIND ME LATER`, `READ ALOUD`, `ALERT FAMILY`) and spoken sentence templates.

#### [NEW] `src/components/Navbar.tsx`
- **Left:** VitalPulse SVG mark + wordmark + `PAT-8841-IN • LOCAL` monospace Jeans badge.
- **Center:** Segmented switcher (`ELDER VIEW` vs. `CAREGIVER CONSOLE`) with `Primary` active pill.
- **Right:** Elder language quick-pill (`EN / HI / MR / TA`), Light/Dark theme toggle (`min-h-[44px] min-w-[44px]`), and **`SIMULATE 15-MIN MISS`** escalation trigger.

#### [NEW] `src/components/ElderView.tsx`
- Centered `max-w-[640px]` single-column layout (`18px+` body text, `>= 48px` touch targets):
  - **Current Due Dose Card:** Medicine title, dosage, `JetBrains Mono` time, SVG Pill Identifier Badge (`White Oval Tablet`), sunken strip thumbnail frame, **`READ ALOUD`** button (`// TODO: BRANCH_FEATURE feat/voice-and-lockout`), and a prominent **"Tap to Speak / Listening"** voice trigger chip.
  - **Large Visual Action Stack (3-Intent Parity with Voice):**
    - **`I TOOK THIS`** (`h-16`, `text-xl font-bold`, `CheckCircle2`)
    - Side-by-side secondary row (`gap-3`): **`REMIND ME LATER (10m)`** (`Clock`) and **`NOT TAKEN`** (`XCircle`)
  - **Upcoming Today Strip:** `Telma 40mg — 08:00 PM` (`LOCKED`) and `Shelcal 500 — 09:30 PM` (`UPCOMING`).
  - **Emergency Footer:** Full-width Error-bordered **`FEEL DIZZY / ALERT FAMILY`** button (`min-h-[56px]`).

#### [NEW] `src/components/RxScanner.tsx` & `src/components/CaregiverConsole.tsx`
- **Left (`RxScanner.tsx`):** Dashed dropzone (`accept="image/*" capture="environment"`) + **`Sample 1: Cardiac Rx`** and **`Sample 2: Fever Rx`** buttons (`// TODO: BRANCH_FEATURE feat/rx-ocr`).
- **Right:** Responsive `<table>` (`Medication`, `Schedule`, `Visual Cue`, `Stock Left`, `Status`) featuring the Amber **`LOW STOCK: 3 LEFT`** badge.
- **Bottom:** Sunken `#1E1E1E` / `#E8EAEE` terminal-style **Escalation & Alert Log** + live Error-tinted WhatsApp/SMS escalation preview card when `SIMULATE 15-MIN MISS` is toggled (`// TODO: BRANCH_FEATURE feat/refill-escalation`).

#### [NEW] `src/app/page.tsx`
- `'use client'` root coordinator holding `activeView`, `theme`, `language`, `medications`, `logs`, `simulateMiss`, and `activeRxPreset`.

---

### Feature Branch 1 (`feat/voice-and-lockout`): Multilingual Voice Assistant & Overdose Lockout

Replaces the `// TODO: BRANCH_FEATURE feat/voice-and-lockout` hooks in `ElderView.tsx` and `page.tsx`.

#### [NEW] `src/lib/voiceIntent.ts`
- Maps multilingual transcripts/phrases across **English, Hindi, Marathi, and Tamil** (plus Hinglish/Tanglish code-switching) into the 3 strict intents:
  - `'TAKEN'` (e.g., *"taken"*, *"yes"*, *"le liya"*, *"kha li"*, *"गhetli"*, *"घेतली"*, *"eduthukitten"*, *"எடுத்துக்கொண்டேன்"*)
  - `'NOT_TAKEN'` (e.g., *"not taken"*, *"no"*, *"nahi li"*, *"नाही"*, *"illai"*, *"இல்லை"*)
  - `'REMIND_LATER'` (e.g., *"remind me later"*, *"snooze"*, *"baad mein"*, *"नंतर"*, *"appuram"*, *"பிறகு"*)
- Returns `{ intent, confidence, matchedPhrase }`; refuses auto-confirm if `confidence < 0.7`.

#### [NEW] `src/hooks/useVoiceAssistant.ts` & [NEW] `src/app/api/voice/route.ts`
- **Speak (`TTS`):** Uses `window.speechSynthesis` configured for `en-IN` / `hi-IN` / `mr-IN` / `ta-IN` with automatic fallback to `/api/voice` (server audio synthesis if configured via env key).
- **Listen (`STT`):** Prompts aloud, then opens an 8-second listening window (`SpeechRecognition` or `MediaRecorder` → `/api/voice`) with a visible `Primary`-ring pulsing waveform indicator and large **"Stop Listening"** button.
- **Spoken Read-Back:** Speaks confirmation (*"Marked Dolo 650 as taken"*) and displays a 5-second **Undo** toast for safety.

#### [MODIFY] `src/components/ElderView.tsx`
- Wire `useVoiceAssistant` to `READ ALOUD` and the voice response bar.
- Enforce **Overdose Lockout**: Medications marked `TAKEN` enter a `LOCKED` cooldown (`lockedUntil`), disabling duplicate `I TOOK THIS` taps and speaking a clear warning if tapped again too soon.

---

### Feature Branch 2 (`feat/rx-ocr`): Prescription & Pill-Strip OCR

Replaces the `// TODO: BRANCH_FEATURE feat/rx-ocr` hook in `RxScanner.tsx`.

#### [NEW] `src/app/api/rx-ocr/route.ts`
- `POST` endpoint accepting uploaded prescription or blister-strip `FormData` / base64 image.
- Runs structured extraction (e.g., Gemini Vision / Tesseract-compatible schema) returning `{ medications: Medication[], rawFields: { name, dosage, timing, visualCue } }`, with graceful mock fallback if no API key is configured.

#### [MODIFY] `src/components/RxScanner.tsx`
- Wire real file drop / mobile camera capture to `/api/rx-ocr` with loading skeleton state (`aria-busy="true"`).
- Render extracted field preview badges using palette **Highlight BK / CK / SK** tokens (`#FF8B5E`, `#FAE033`, `#FF74D9` @ `87%`) and an **"Apply to Patient Schedule"** action that updates `medications` and logs the Rx import.

---

### Feature Branch 3 (`feat/refill-escalation`): Refill Monitoring & Missed-Dose Escalation

Replaces the `// TODO: BRANCH_FEATURE feat/refill-escalation` hook in `CaregiverConsole.tsx` and `page.tsx`.

#### [NEW] `src/app/api/escalate/route.ts`
- `POST` endpoint handling:
  1. **15-Minute Missed Dose Alert** (formats caregiver WhatsApp/SMS payload for Twilio / webhook integration).
  2. **Low Stock Refill Alert** (`stockLeft <= lowStockThreshold`).
  3. **Emergency Alert (`FEEL DIZZY / ALERT FAMILY`)** with immediate priority log + caregiver notification payload.
- Returns `{ delivered: boolean, mode: 'live' | 'sandbox', previewMessage: string, timestamp: string }` so demos work cleanly even without live Twilio keys.

#### [MODIFY] `src/components/CaregiverConsole.tsx` & `src/app/page.tsx`
- Add a real countdown / 15-minute overdue escalation detector alongside the manual **`SIMULATE 15-MIN MISS`** demo switch.
- Add **"Mark Refilled (+15)"** caregiver action on `LOW STOCK` rows to restore inventory and clear the Warning badge.
- Display live delivery status (`SANDBOX` vs. `SENT`) inside the WhatsApp/SMS escalation preview card.

---

## Verification Plan

### Automated Tests & Static Checks
1. **TypeScript & Production Build (after `main` and after each branch merge):**
   ```powershell
   npm run lint
   npm run build
   ```
2. **Unit Tests for Voice Intent & Lockout Logic (Branch 1):**
   - Test `parseVoiceIntent()` across English, Hindi, Marathi, Tamil, and ambiguous inputs (verifying ambiguous input never triggers `TAKEN`).

### Browser & Manual Verification
1. **Phase 1 (`main`):**
   - Verify **Dark Mode (`#121212` + Levels 1–5)** and **Light Mode (`#F1F2F6` + `#FAFAFA`)** contrast, border visibility, and responsive layouts (`375px`, `768px`, `1440px`).
   - Verify **`I TOOK THIS`**, **`NOT TAKEN`**, **`REMIND ME LATER`**, **`Sample 1/2 Rx`**, and **`SIMULATE 15-MIN MISS`** state transitions update both views and the terminal log.
2. **Branch 1 (`feat/voice-and-lockout`):**
   - Switch between `EN`, `HI`, `MR`, `TA` → verify button labels and TTS output switch language.
   - Speak/simulate `"Taken"`, `"Not taken"`, and `"Remind me later"` → verify state updates + Undo toast + `LOCKED` overdose prevention.
3. **Branch 2 (`feat/rx-ocr`):**
   - Upload a sample prescription image and verify extracted meds populate the Inventory Table.
4. **Branch 3 (`feat/refill-escalation`):**
   - Decrement stock to `<= 3` → verify `LOW STOCK` alert and `/api/escalate` payload; trigger `SIMULATE 15-MIN MISS` and `ALERT FAMILY` → verify WhatsApp/SMS preview card and log entry.
