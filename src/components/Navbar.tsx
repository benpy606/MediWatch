'use client';

import { Activity, Contrast, Moon, Sun, Zap } from 'lucide-react';
import { APP_I18N, LANGUAGE_OPTIONS } from '@/lib/i18n';
import { PATIENT_META, type LanguageCode } from '@/lib/mockMeds';

export type ActiveView = 'elder' | 'caregiver';
export type ThemeMode = 'amoled' | 'dark' | 'light';

interface NavbarProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  simulateMiss: boolean;
  onToggleSimulateMiss: () => void;
}

export function Navbar({
  activeView,
  onChangeView,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  simulateMiss,
  onToggleSimulateMiss,
}: NavbarProps) {
  const s = APP_I18N[language];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:flex-nowrap">
        {/* Left: Wordmark + Patient Token */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]"
              aria-hidden="true"
            >
              <Activity className="h-5 w-5" />
            </span>
            <span className="whitespace-nowrap text-lg font-bold tracking-tight text-[var(--text-87)]">
              VitalPulse
            </span>
          </div>

          <span className="hidden xl:inline-flex shrink-0 whitespace-nowrap items-center rounded-md border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] px-2 py-1 font-mono text-[11px] font-medium tracking-wide text-[var(--jeans-ink)]">
            {PATIENT_META.patientId} • {s.common.localModeBadge}
          </span>
        </div>

        {/* Center: High-Contrast Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Workspace view"
          className="order-3 flex w-full shrink-0 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-1 lg:order-2 lg:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'elder'}
            onClick={() => onChangeView('elder')}
            className={`min-h-[42px] flex-1 whitespace-nowrap cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-colors duration-200 lg:flex-initial ${
              activeView === 'elder'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
            }`}
          >
            {s.navbar.elderView}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'caregiver'}
            onClick={() => onChangeView('caregiver')}
            className={`min-h-[42px] flex-1 whitespace-nowrap cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-colors duration-200 lg:flex-initial ${
              activeView === 'caregiver'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
            }`}
          >
            {s.navbar.caregiverConsole}
          </button>
        </div>

        {/* Right: Language + Theme + Simulate 15-Min Miss */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 lg:order-3">
          {/* Compact Language Switcher */}
          <div
            className="hidden md:flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-0.5"
            role="group"
            aria-label={s.common.languageLabel}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                title={opt.label}
                aria-pressed={language === opt.code}
                className={`min-h-[38px] whitespace-nowrap cursor-pointer rounded-md px-2 font-mono text-xs font-semibold transition-colors duration-200 ${
                  language === opt.code
                    ? 'bg-[var(--primary-strong)] text-[var(--primary-ink)]'
                    : 'text-[var(--text-60)] hover:text-[var(--text-87)]'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={s.navbar.themeSwitchAria[theme]}
            title={s.navbar.themeSwitchAria[theme]}
            className="flex min-h-[44px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 font-mono text-xs font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
          >
            {theme === 'amoled' ? (
              <Contrast className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            ) : theme === 'dark' ? (
              <Moon className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            )}
            <span className="hidden xl:inline">{s.navbar.themeLabels[theme]}</span>
          </button>

          {/* Escalation Demo Trigger */}
          <button
            type="button"
            onClick={onToggleSimulateMiss}
            aria-pressed={simulateMiss}
            className={`flex min-h-[44px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2 font-mono text-xs font-semibold tracking-wide transition-colors duration-200 ${
              simulateMiss
                ? 'border-[var(--error)] bg-[var(--error)] text-[var(--error-on-solid)]'
                : 'border-[var(--error)] bg-[var(--error-subtle)] text-[var(--error-ink)] hover:bg-[var(--error-strong)]'
            }`}
          >
            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{s.navbar.simulateMissFull}</span>
            <span className="sm:hidden">{s.navbar.simulateMissShort}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
