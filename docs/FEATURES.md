# MediWatch — Key Features

MediWatch is an elderly-first medication adherence and caretaker monitoring web application built with Next.js, Tailwind CSS, and Supabase.

---

## 1. Elder-Friendly Medication Reminder View

- **High-Contrast Dose Card & Giant Actions** ([`src/components/ElderView.tsx`](../src/components/ElderView.tsx)): Displays the active due, snoozed, or missed dose with large typography, dosage, meal-timing instructions, a **1-tap `I TOOK IT`** button, **`REMIND ME IN 10 MIN`** snooze, **`I MISSED THIS`**, and an **Undo** banner for the last action.
- **Visual Pill Identification & 10-Slot Blister Strip** ([`src/components/PillIllustration.tsx`](../src/components/PillIllustration.tsx), [`src/components/VisualPillStrip.tsx`](../src/components/VisualPillStrip.tsx)): Renders each pill's shape (`oval`, `round`, `capsule`), color swatch, strip match code, and a 2×5 visual foil strip tracking popped vs. sealed tablets and extra sealed strips.
- **Plain Purpose & Food/Safety Card**: Shows plain-language medication purpose (`"What Is This For?"`) and food/safety instructions directly on the dose card.
- **Pill Box Locator (`WHERE IS IT?`)** ([`src/components/ElderView.tsx`](../src/components/ElderView.tsx), [`src/app/page.tsx`](../src/app/page.tsx)): Opens a storage-location landmark modal, plays a Web Audio chime (`playLocatorChime`), and reads the saved storage location aloud.
- **Automated Reminders, Snooze & Overdose Lockout** ([`src/app/page.tsx`](../src/app/page.tsx)): Runs a 1-second countdown clock and 5-second schedule checker in Elder Mode only, transitions `UPCOMING` → `DUE` at scheduled times, wakes `SNOOZED` doses after 10 minutes, plays a looping Web Audio alarm burst (`startAlarm`) with a **Stop Alarm** control, and applies a 4-hour overdose safety lockout (`formatLockoutUntil(4)`) after a dose is marked taken.
- **Test / Preview Upcoming Dose State** ([`src/components/ElderView.tsx`](../src/components/ElderView.tsx)): Allows instant preview of the active reminder view from `"All Done For Now"` or `"No Medicines Yet"` without waiting for the real clock or modifying live Supabase records.
- **Emergency & Caretaker Call Controls**: Provides a direct `tel:` **Call Caretaker** link and a **`FEEL UNWELL / ALERT FAMILY`** trigger (with cancel option).

---

## 2. Multilingual Voice & Grounded AI Assistant

- **4-Language Localization (EN / HI / MR / TA)** ([`src/lib/i18n.ts`](../src/lib/i18n.ts)): Full UI localization, translated medication dosage/timing/cue labels, and BCP-47 speech recognition/TTS codes (`en-IN`, `hi-IN`, `mr-IN`, `ta-IN`).
- **Neural TTS with Browser Speech Fallback** ([`src/app/api/voice/route.ts`](../src/app/api/voice/route.ts), [`src/hooks/useVoiceAssistant.ts`](../src/hooks/useVoiceAssistant.ts)): Synthesizes speech using `msedge-tts` (`en-IN-NeerjaNeural`, `hi-IN-SwaraNeural`, `mr-IN-AarohiNeural`, `ta-IN-PallaviNeural`) and falls back to `window.speechSynthesis` when unavailable.
- **AMOLED AI Voice FAB & Multilingual Intent Parsing** ([`src/components/ElderView.tsx`](../src/components/ElderView.tsx), [`src/lib/voiceIntent.ts`](../src/lib/voiceIntent.ts)): Bottom-center circular voice button styled with the AMOLED palette and breathing pulse rings; tapping immediately starts speech recognition in the active language, executing spoken dose confirmations (`TAKEN`, `NOT_TAKEN`, `REMIND_LATER` across English, Hindi, Hinglish, Marathi, Tamil, and Tanglish) or forwarding questions to Ask MediWatch.
- **Schedule-Grounded "Ask MediWatch" Q&A** ([`src/components/AskMediWatchSheet.tsx`](../src/components/AskMediWatchSheet.tsx), [`src/lib/askMediWatchEngine.ts`](../src/lib/askMediWatchEngine.ts), [`src/app/api/ask-mediwatch/route.ts`](../src/app/api/ask-mediwatch/route.ts)): Answers medication questions strictly from the live schedule JSON via Gemini (`gemini-2.0-flash`) when `GEMINI_API_KEY` is set, with an instant deterministic offline/local fallback engine.

---

## 3. Caretaker Console & Prescription Scanning

- **Tabbed Caregiver Dashboard** ([`src/components/CaregiverConsole.tsx`](../src/components/CaregiverConsole.tsx)):
  - **Overview** ([`src/components/caregiver/CaregiverOverviewTab.tsx`](../src/components/caregiver/CaregiverOverviewTab.tsx)): Today's adherence percentage, doses needing attention, low-stock count, and quick actions.
  - **Medications** ([`src/components/caregiver/CaregiverMedicationsTab.tsx`](../src/components/caregiver/CaregiverMedicationsTab.tsx)): Filterable (`All`, `Needs Attention`, `Low / Out of Stock`) medication management with add/edit/delete modals, `+10 Refill Strip`, and visual strip previews.
  - **Patient & Pairing** ([`src/components/caregiver/CaregiverPatientTab.tsx`](../src/components/caregiver/CaregiverPatientTab.tsx), [`src/components/PairingCodeCard.tsx`](../src/components/PairingCodeCard.tsx)): Edit patient/caretaker profile details, generate 15-minute one-time 6-digit pairing codes, revoke paired elder devices, and reset or clear schedules.
  - **Activity Logs** ([`src/components/caregiver/CaregiverLogsTab.tsx`](../src/components/caregiver/CaregiverLogsTab.tsx)): Live stream of adherence, lockout, refill, and escalation events.
- **Prescription & Blister Strip OCR** ([`src/components/RxScanner.tsx`](../src/components/RxScanner.tsx), [`src/lib/rxParser.ts`](../src/lib/rxParser.ts), [`src/app/api/rx-ocr/route.ts`](../src/app/api/rx-ocr/route.ts)): Extracts medicine names, dosages, and schedules locally in the browser using `tesseract.js`, includes one-click demo presets (Cardiac and Fever), and provides an `/api/rx-ocr` endpoint with Gemini Vision and mock fallback support.

---

## 4. Real-Time Sync, Pairing & Escalation Alerts

- **Two-Device Auth & One-Time Pairing** ([`src/components/ModeSelector.tsx`](../src/components/ModeSelector.tsx), [`src/components/CaregiverLogin.tsx`](../src/components/CaregiverLogin.tsx), [`src/components/ElderPairingScreen.tsx`](../src/components/ElderPairingScreen.tsx), [`supabase/schema.sql`](../supabase/schema.sql)): Caretakers sign in with Supabase Auth; elderly devices pair once via a 6-digit code (`pairing_codes`) and remain connected until revoked.
- **Live Supabase Sync & Offline Cache** ([`src/lib/syncService.ts`](../src/lib/syncService.ts)): Syncs patient profiles, medications, and adherence logs via Supabase Realtime + polling, caches extra medication fields locally, and displays an offline banner when disconnected.
- **Missed-Dose, Low-Stock & Emergency Escalations** ([`src/app/api/escalate/route.ts`](../src/app/api/escalate/route.ts)): Dispatches escalation alerts at 15+ minutes overdue, low-stock thresholds, or emergency alerts via `ESCALATION_WEBHOOK_URL`, Twilio SMS (`TWILIO_*`), or sandbox preview mode—plus a **`SIMULATE 15-MIN MISS`** trigger in [`src/components/Navbar.tsx`](../src/components/Navbar.tsx).

---

## 5. Accessibility & Theme System

- **Three Theme Modes** ([`src/app/globals.css`](../src/app/globals.css)): Supports **AMOLED Pure Black (`#000000`)** with anti-halation off-white typography, **Soft Dark**, and **Light** mode, plus `prefers-reduced-motion` support and a top-right Elder ↔ Caretaker view toggle in [`src/components/Navbar.tsx`](../src/components/Navbar.tsx).
