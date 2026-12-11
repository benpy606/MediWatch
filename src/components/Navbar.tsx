'use client';

import { Bell, BellOff, BellRing, Contrast, HeartHandshake, Moon, Sun, Volume2, Zap } from 'lucide-react';
import { APP_I18N, LANGUAGE_OPTIONS } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';
import type { NotificationPermissionState } from '@/lib/notifications';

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
  demoTimeLock: boolean;
  onToggleDemoTimeLock: () => void;
  patientId: string;
  isSynced: boolean;
  notificationPermission: NotificationPermissionState;
  onEnableAlerts: () => void;
  onTestSound: () => void;
  testSoundNotice?: string | null;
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
  demoTimeLock,
  onToggleDemoTimeLock,
  patientId,
  isSynced,
  notificationPermission,
  onEnableAlerts,
  onTestSound,
  testSoundNotice,
}: NavbarProps) {
  const s = APP_I18N[language];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:flex-nowrap sm:px-6 sm:py-3">
        {/* Left: Wordmark + Active Mode Badge + Patient Token */}
        <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="flex items-center gap-2">
            <img
              src="/icon-512.jpg"
              alt="MediWatch logo"
              className="h-9 w-9 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover"
            />
            <span className="whitespace-nowrap text-lg font-bold tracking-tight text-[var(--text-87)]">
              MediWatch
            </span>
          </div>

          <span className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 py-1.5 text-xs font-semibold tracking-wide text-[var(--text-87)]">
            {activeView === 'elder' ? s.navbar.elderView : s.navbar.caregiverConsole}
          </span>

          <span className="hidden xl:inline-flex shrink-0 whitespace-nowrap items-center rounded-md border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] px-2 py-1 font-mono text-[11px] font-medium tracking-wide text-[var(--jeans-ink)]">
            {patientId} • {isSynced ? s.common.syncedModeBadge : s.common.localModeBadge}
          </span>
        </div>

        {/* Right: Language + Theme + Simulate 15-Min Miss */}
        <div className="flex shrink-0 items-center gap-1.5">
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
                className={`min-h-[44px] min-w-[44px] whitespace-nowrap cursor-pointer rounded-md px-2.5 font-mono text-xs font-semibold transition-colors duration-200 ${
                  language === opt.code
                    ? 'bg-[var(--primary-strong)] text-[var(--primary-ink)]'
                    : 'text-[var(--text-60)] hover:text-[var(--text-87)]'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          {/* Enable Alerts Bell Button */}
          {notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={onEnableAlerts}
              disabled={notificationPermission === 'denied'}
              title={
                notificationPermission === 'granted'
                  ? s.navbar.alertsOn
                  : notificationPermission === 'denied'
                  ? s.navbar.alertsBlocked
                  : s.navbar.enableAlerts
              }
              aria-label={
                notificationPermission === 'granted'
                  ? s.navbar.alertsOn
                  : notificationPermission === 'denied'
                  ? s.navbar.alertsBlocked
                  : s.navbar.enableAlerts
              }
              className={`flex min-h-[44px] whitespace-nowrap items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                notificationPermission === 'granted'
                  ? 'cursor-pointer border-[var(--success-border)] bg-[var(--success-subtle)] text-[var(--success-ink)]'
                  : notificationPermission === 'denied'
                  ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-[var(--text-38)]'
                  : 'cursor-pointer border-[var(--primary)] bg-[var(--primary-subtle)] text-[var(--primary-ink)] hover:bg-[var(--primary-strong)]'
              }`}
            >
              {notificationPermission === 'granted' ? (
                <BellRing className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              ) : notificationPermission === 'denied' ? (
                <BellOff className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Bell className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {notificationPermission === 'granted'
                  ? s.navbar.alertsOn
                  : notificationPermission === 'denied'
                  ? s.navbar.alertsBlocked
                  : s.navbar.enableAlerts}
              </span>
            </button>
          )}

          {/* Test Sound & Alerts Cycle Button (Elder View only) */}
          {activeView === 'elder' && (
            <button
              type="button"
              onClick={onTestSound}
              title={s.navbar.testSoundAria}
              aria-label={s.navbar.testSoundAria}
              className="flex min-h-[44px] min-w-[44px] whitespace-nowrap cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
            >
              <Volume2 className="h-4 w-4 shrink-0 text-[var(--primary-ink)]" strokeWidth={2.2} aria-hidden="true" />
              <span className="hidden sm:inline">{s.navbar.testSound}</span>
            </button>
          )}

          {/* Theme Switcher (Available in both Elder and Caretaker modes for daylight readability) */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={s.navbar.themeSwitchAria[theme]}
            title={s.navbar.themeSwitchAria[theme]}
            className="flex min-h-[44px] min-w-[44px] whitespace-nowrap cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-2 font-mono text-xs font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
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

          {/* Mode Switcher: Elder View + Simulate Miss in Caretaker Mode */}
          {activeView === 'caregiver' && (
            <>
              <button
                type="button"
                onClick={() => onChangeView('elder')}
                aria-label={s.navbar.elderToggle}
                title={s.navbar.elderToggle}
                className="flex min-h-[44px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold tracking-wide text-[var(--text-87)] transition-colors duration-200 hover:border-[var(--primary)] hover:bg-[var(--bg-hover)]"
              >
                <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-[var(--primary-ink)]" aria-hidden="true" />
                <span className="hidden sm:inline">{s.navbar.elderToggle}</span>
              </button>

              {/* Demo Time Lock Toggle (Caregiver Console only) */}
              <button
                type="button"
                onClick={onToggleDemoTimeLock}
                aria-pressed={demoTimeLock}
                title="Freeze schedule statuses for live demo regardless of clock time"
                className={`flex min-h-[44px] whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2 font-mono text-xs font-semibold tracking-wide transition-colors duration-200 ${
                  demoTimeLock
                    ? 'border-[var(--primary)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-60)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span className="hidden xl:inline">{s.navbar.demoTimeLock}</span>
                <span>{demoTimeLock ? s.navbar.on : s.navbar.off}</span>
              </button>

              {/* Escalation Demo Trigger (Caregiver Console only) */}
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
            </>
          )}
        </div>
      </div>

      {activeView === 'caregiver' && (
        <div className="mx-auto flex max-w-7xl items-center justify-between border-t border-[var(--border-subtle)] px-3 py-1.5 md:hidden">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
            {s.common.languageLabel}
          </span>
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={s.common.languageLabel}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`min-h-[44px] min-w-[44px] cursor-pointer rounded-md px-2.5 font-mono text-xs font-semibold transition-colors duration-200 ${
                  language === opt.code
                    ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                    : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>
      )}

      {testSoundNotice && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-[var(--border-subtle)] bg-[var(--primary-subtle)] px-4 py-1.5 text-center text-xs font-semibold text-[var(--primary-ink)]"
        >
          {testSoundNotice}
        </div>
      )}
    </header>
  );
}
