'use client';

import { HeartHandshake, ShieldCheck } from 'lucide-react';
import { APP_I18N, LANGUAGE_OPTIONS } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';

interface ModeSelectorProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSelectElder: () => void;
  onSelectCaregiver: () => void;
}

export function ModeSelector({
  language,
  onChangeLanguage,
  onSelectElder,
  onSelectCaregiver,
}: ModeSelectorProps) {
  const s = APP_I18N[language];
  const m = s.modeSelector;

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-87)]"
    >
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex flex-col items-center text-center">
          <div
            className="mb-6 flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-1 shadow-xs"
            role="group"
            aria-label={s.common.languageLabel}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  title={opt.label}
                  aria-pressed={active}
                  className={`min-h-[44px] min-w-[44px] cursor-pointer rounded-lg px-3 font-mono text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                      : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>

          <img
            src="/icon-512.jpg"
            alt="MediWatch logo"
            className="mb-4 h-16 w-16 rounded-2xl border border-[var(--border-subtle)] object-cover shadow-sm"
          />
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            MediWatch
          </h1>
          <p className="mt-2 text-sm text-[var(--text-60)] sm:text-base">
            {m.subtitle}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={onSelectElder}
            className="group flex cursor-pointer flex-col items-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 text-left shadow-sm transition-all duration-200 hover:border-[var(--primary)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)] focus-visible:ring-offset-2"
          >
            <span
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)] transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            >
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="block text-xl font-bold tracking-tight">
              {m.elderTitle}
            </span>
            <span className="mt-1.5 block text-sm text-[var(--text-60)]">
              {m.elderDesc}
            </span>
          </button>

          <button
            type="button"
            onClick={onSelectCaregiver}
            className="group flex cursor-pointer flex-col items-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 text-left shadow-sm transition-all duration-200 hover:border-[var(--primary)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)] focus-visible:ring-offset-2"
          >
            <span
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] text-[var(--jeans-ink)] transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            >
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="block text-xl font-bold tracking-tight">
              {m.caretakerTitle}
            </span>
            <span className="mt-1.5 block text-sm text-[var(--text-60)]">
              {m.caretakerDesc}
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}
