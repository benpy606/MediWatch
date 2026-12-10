'use client';

import { Activity, HeartHandshake, ShieldCheck } from 'lucide-react';

interface ModeSelectorProps {
  onSelectElder: () => void;
  onSelectCaregiver: () => void;
}

export function ModeSelector({
  onSelectElder,
  onSelectCaregiver,
}: ModeSelectorProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-87)]">
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]">
            <Activity className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            VitalPulse
          </h1>
          <p className="mt-2 text-sm text-[var(--text-60)] sm:text-base">
            Select your mode to continue
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={onSelectElder}
            className="group flex cursor-pointer flex-col items-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 text-left transition-all duration-200 hover:border-[var(--primary)] hover:bg-[var(--bg-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)] transition-transform duration-200 group-hover:scale-105">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">Elderly Mode</h2>
            <p className="mt-1.5 text-sm text-[var(--text-60)]">
              Enter your 6-digit pairing code to connect this phone.
            </p>
          </button>

          <button
            type="button"
            onClick={onSelectCaregiver}
            className="group flex cursor-pointer flex-col items-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 text-left transition-all duration-200 hover:border-[var(--primary)] hover:bg-[var(--bg-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] text-[var(--jeans-ink)] transition-transform duration-200 group-hover:scale-105">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">Caretaker Mode</h2>
            <p className="mt-1.5 text-sm text-[var(--text-60)]">
              Sign in to manage medications and generate pairing codes.
            </p>
          </button>
        </div>
      </div>
    </main>
  );
}
