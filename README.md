# MediWatch (VitalPulse)

**MediWatch** is a dual-mode eldercare and medication/vital monitoring web application built with Next.js, React, Tailwind CSS, and Supabase. It connects caregivers with elderly users through a simple pairing workflow, voice-assisted guidance, and real-time monitoring.

## Features

- **Dual-Mode Interface**: Switch seamlessly between **Caregiver Console** and **Elder Mode** via `ModeSelector`.
- **Secure Pairing**: Caregivers generate pairing codes (`PairingCodeCard`) and elders link their devices (`ElderPairingScreen`) backed by Supabase.
- **Caregiver Console & Auth**: Caregiver login (`CaregiverLogin`) and management dashboard (`CaregiverConsole`) for monitoring and coordination.
- **Voice Assistance**: Integrated text-to-speech support powered by `msedge-tts`.
- **Supabase Backend**: Persistent storage and real-time sync using `@supabase/supabase-js` and `supabase/schema.sql`.

## Tech Stack

- **Framework**: Next.js 16 (Turbopack) & React 19
- **Styling**: Tailwind CSS 4 & Lucide Icons
- **Backend / Database**: Supabase
- **Voice / TTS**: `msedge-tts`

## Getting Started

1. **Install dependencies:**

```bash
npm install
```

2. **Configure environment variables:**
   Add your Supabase credentials in `.env.local`.

3. **Run the development server:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
