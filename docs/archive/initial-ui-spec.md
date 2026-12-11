# UI-FIRST SPEC — VitalPulse (Phase 1: Pure AMOLED Monochrome Shell)

## 1. Goal
Build the complete, responsive **Pure AMOLED Monochrome** frontend UI shell for **VitalPulse** using realistic mock data and clean React state hooks—leaving clear `// TODO: BRANCH_FEATURE` integration points so features can be branched into `main` one by one.

## 2. Strict Visual Rules
- **Canvas & Surfaces:** True `#000000` AMOLED background, `#09090B` cards, `#121214` elevated/active surfaces, `1px solid #27272A` crisp borders.
- **Primary Accents (Monochrome):** Pure `#FFFFFF` primary CTA buttons with `#000000` bold text, `#A1A1AA` secondary text, `#52525B` muted metadata.
- **Semantic Status Only:**
  - `#10B981` (Emerald) — `TAKEN` / Safe confirmation
  - `#F59E0B` (Amber) — `LOW STOCK` refill warning
  - `#EF4444` (Crimson) — `MISSED DOSE` / Overdose lockout / Emergency alert
- **FORBIDDEN:** Zero cyan, blue, purple, violet, or indigo colors; zero gradients; zero glassmorphism; zero sparkle icons.
- **Typography:** `Inter` for clean high-legibility elder UI + `JetBrains Mono` for timings, pill counts, and patient ID (`PAT-8841-IN`).

## 3. Layout & Components to Scaffold

### Top Navigation Bar (`src/components/Navbar.tsx`)
- Left: **VitalPulse** wordmark + monospace token pill (`PAT-8841-IN • LOCAL`).
- Center: High-contrast segmented switcher (`#121214` track, `#FFFFFF` active pill with `#000000` text): **`ELDER VIEW`** vs. **`CAREGIVER CONSOLE`**.
- Right: Demo trigger button **`⚡ SIMULATE 15-MIN MISS`** (`border-[#EF4444] text-[#EF4444]`, toggles live escalation state).

### View 1: Elder View (`src/components/ElderView.tsx`)
- **Zero clutter, giant accessible typography, max-width `640px` centered:**
  - **Current Due Dose Card (`#09090B`, `border-[#27272A]`):**
    - Large medicine title (`Tab. Dolo 650mg`), dosage instruction (`1 Tablet • After Lunch`), and scheduled time (`01:30 PM` in `JetBrains Mono`).
    - **Visual Pill Identifier Badge:** `[ ⚪ White Oval Tablet ]` + clean `#121214` frame for scanned medicine strip thumbnail.
    - **`🔊 READ ALOUD` Button:** Crisp `#121214` button with `border-[#27272A]` and `#FFFFFF` text (`// TODO: feat/voice-and-lockout`).
  - **Primary Action Stack:**
    - Full-width giant **`✅ I TOOK THIS`** button (`#10B981` or `#FFFFFF` high-contrast primary, `h-16`, `text-xl font-bold`).
    - Secondary **`⏰ SNOOZE 10 MIN`** button (`#121214`, `border-[#27272A]`, `text-[#A1A1AA]`).
  - **Upcoming Today Strip:** Compact 2-item list (`Telma 40mg — 08:00 PM`, `Shelcal 500 — 09:30 PM`) with monochrome/semantic status tags (`LOCKED`, `UPCOMING`).
  - **Emergency Footer:** Full-width subtle crimson-bordered **`🆘 FEEL DIZZY / ALERT FAMILY`** button at bottom.

### View 2: Caregiver Console (`src/components/CaregiverConsole.tsx`)
- **2-Column Bento Grid (`max-w-6xl`):**
  - **Left Column — Prescription & Strip Scanner (`src/components/RxScanner.tsx`):**
    - Dashed `#27272A` upload dropzone (`Drop Prescription or Pill-Strip Photo`).
    - Two one-click preset buttons underneath (`#121214` with `#FFFFFF` hover): **`Sample 1: Cardiac Rx`** and **`Sample 2: Fever Rx`** (`// TODO: feat/rx-ocr`).
  - **Right Column — Live Adherence & Refill Inventory Table:**
    - Pure black/zinc table listing active meds (`Medication`, `Schedule`, `Visual Cue`, `Stock Left`, `Status`).
    - Includes an Amber **`LOW STOCK: 3 LEFT`** badge on one item to showcase the refill UI.
  - **Bottom Panel — Escalation & Alert Log:**
    - `#050505` terminal-style log feed showing real-time events (e.g., `08:02 AM — Morning Pan-D marked TAKEN`), plus a live crimson WhatsApp/SMS escalation preview card when `SIMULATE 15-MIN MISS` is toggled (`// TODO: feat/refill-escalation`).

## 4. Tech Stack & Branch Readiness
- Next.js (App Router), Tailwind CSS, Lucide Icons.
- Keep all mock medications in `src/lib/mockMeds.ts` so each feature branch plugs into the exact same state schema cleanly.