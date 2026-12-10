'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  MapPin,
  Mic,
  PhoneCall,
  RotateCcw,
  ScanLine,
  Square,
  Volume2,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import type { VoiceEngine } from '@/hooks/useVoiceAssistant';
import { APP_I18N, LANGUAGE_OPTIONS, translateMedFields } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';
import type { PatientProfile } from '@/lib/patientProfile';
import { AskMediWatchSheet } from './AskMediWatchSheet';
import { PillGlyph } from './PillIllustration';
import { VisualPillStrip } from './VisualPillStrip';

export interface UndoBannerInfo {
  medName: string;
  actionType: 'taken' | 'snoozed' | 'not_taken';
}

interface ElderViewProps {
  medications: Medication[];
  language: LanguageCode;
  patientProfile: PatientProfile;
  onChangeLanguage: (lang: LanguageCode) => void;
  simulateMiss: boolean;
  isOffline: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  voiceEngine: VoiceEngine;
  voiceNotice: string | null;
  lastTranscript: string | null;
  lockoutWarning: string | null;
  emergencySent: boolean;
  lastUndo: UndoBannerInfo | null;
  onReadAloud: (med: Medication) => void;
  onStopSpeaking: () => void;
  onToggleListen: (med: Medication) => void;
  onLocateMedication: (med: Medication) => void;
  onSpeakText: (text: string) => void;
  onStartFreeformListen: (onTranscript: (text: string) => void) => void;
  onMarkTaken: (medId: string) => void;
  onSnooze: (medId: string) => void;
  onMarkNotTaken: (medId: string) => void;
  onLockedDoseAttempt: (med: Medication) => void;
  onUndoLastAction: () => void;
  onAlertFamily: () => void;
  onCancelAlertFamily: () => void;
  onOpenCaregiver: () => void;
  onUnpair?: () => void;
  snoozeUntilMap?: Record<string, number>;
  nowMs?: number;
  activeReminderBanner?: string | null;
  onDismissReminderBanner?: () => void;
  isSyncing?: boolean;
}

export function ElderView({
  medications,
  language,
  patientProfile,
  onChangeLanguage,
  simulateMiss,
  isOffline,
  isSpeaking,
  isListening,
  voiceEngine,
  voiceNotice,
  lastTranscript,
  lockoutWarning,
  emergencySent,
  lastUndo,
  onReadAloud,
  onStopSpeaking,
  onToggleListen,
  onLocateMedication,
  onSpeakText,
  onStartFreeformListen,
  onMarkTaken,
  onSnooze,
  onMarkNotTaken,
  onLockedDoseAttempt,
  onUndoLastAction,
  onAlertFamily,
  onCancelAlertFamily,
  onOpenCaregiver,
  onUnpair,
  snoozeUntilMap,
  nowMs,
  activeReminderBanner,
  onDismissReminderBanner,
  isSyncing = false,
}: ElderViewProps) {
  const s = APP_I18N[language];
  const t = s.elder;

  const [locatorMed, setLocatorMed] = useState<Medication | null>(null);
  const [askSheetOpen, setAskSheetOpen] = useState(false);

  const openLocatorFor = (med: Medication) => {
    setLocatorMed(med);
    onLocateMedication(med);
  };

  const renderAskMediWatchButton = () => (
    <button
      type="button"
      onClick={() => setAskSheetOpen(true)}
      className="flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3.5 text-base font-bold tracking-wide text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
    >
      <Bot className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{t.askMediWatchButton}</span>
    </button>
  );

  const currentMed = medications.find((m) =>
    ['DUE', 'SNOOZED', 'MISSED', 'NOT_TAKEN'].includes(m.status)
  );

  const upcomingMeds = medications
    .filter((m) => m.id !== currentMed?.id && m.status !== 'TAKEN')
    .slice(0, 3);

  const undoBannerText = lastUndo
    ? `${lastUndo.medName} — ${
        lastUndo.actionType === 'taken'
          ? s.status.TAKEN
          : lastUndo.actionType === 'snoozed'
          ? s.status.snoozed10m
          : s.status.NOT_TAKEN
      }`
    : null;

  const renderEmergencyFooter = () => (
    <div className="space-y-2.5 pt-1">
      {patientProfile.caretakerPhone && (
        <a
          href={`tel:${patientProfile.caretakerPhone.replace(/[^+\d]/g, '')}`}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--jeans)] bg-[var(--jeans-subtle)] px-5 py-3.5 text-base font-bold tracking-wide text-[var(--jeans-ink)] transition-colors duration-200 hover:bg-[var(--jeans)] hover:text-white"
        >
          <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            {t.callCaretaker}: {patientProfile.caretakerName || patientProfile.caretakerPhone}
          </span>
        </a>
      )}
      <button
        type="button"
        onClick={onAlertFamily}
        disabled={emergencySent}
        className={`flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border px-5 py-3.5 text-base font-bold tracking-wide transition-colors duration-200 ${
          emergencySent
            ? 'cursor-default border-[var(--error)] bg-[var(--error)] text-[var(--error-on-solid)]'
            : 'cursor-pointer border-[var(--error)] bg-[var(--error-subtle)] text-[var(--error-ink)] hover:bg-[var(--error-strong)]'
        }`}
      >
        <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{t.alertFamily}</span>
      </button>

      {emergencySent && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--error)] bg-[var(--error-subtle)] p-3.5"
        >
          <div className="min-w-0 text-left">
            <p className="text-sm font-bold text-[var(--error-ink)]">
              {t.alertSentTitle}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-60)]">
              {t.alertSentBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelAlertFamily}
            className="min-h-[40px] shrink-0 cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3 py-1.5 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
          >
            {t.cancelAlert}
          </button>
        </div>
      )}
    </div>
  );

  const renderUpcomingSection = () =>
    upcomingMeds.length > 0 ? (
      <section
        aria-label={t.upcomingToday}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 sm:p-5"
      >
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-60)]">
          {t.upcomingToday}
        </h2>
        <ul className="divide-y divide-[var(--border-subtle)]">
          {upcomingMeds.map((med) => {
            const locked = med.status === 'LOCKED';
            const medLoc = translateMedFields(
              language,
              med.dosage,
              med.timingNote,
              med.pillCue.label
            );
            return (
              <li
                key={med.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PillGlyph
                    shape={med.pillCue.shape}
                    swatchHex={med.pillCue.swatchHex}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p
                      className="truncate text-base font-semibold text-[var(--text-87)]"
                      title={med.name}
                    >
                      {med.name}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[var(--text-60)]">
                      {med.scheduledTime} • {medLoc.timingNote}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!locked}
                  onClick={() => locked && onLockedDoseAttempt(med)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-xs font-semibold ${
                    locked
                      ? 'cursor-pointer bg-[var(--jeans-subtle)] text-[var(--jeans-ink)] hover:bg-[var(--jeans-strong)]'
                      : 'cursor-default bg-[var(--bg-elevated)] text-[var(--text-60)]'
                  }`}
                >
                  {locked && <Lock className="h-3 w-3" aria-hidden="true" />}
                  {locked
                    ? s.status.LOCKED
                    : (() => {
                        if (!nowMs) return s.status.UPCOMING;
                        const m = /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i.exec(
                          med.scheduledTime.trim()
                        );
                        if (!m) return s.status.UPCOMING;
                        let h = parseInt(m[1], 10);
                        const min = parseInt(m[2], 10);
                        if (m[3]) {
                          const p = m[3].toUpperCase();
                          if (h === 12) h = p === 'AM' ? 0 : 12;
                          else if (p === 'PM') h += 12;
                        }
                        const d = new Date(nowMs);
                        const target = new Date(
                          d.getFullYear(),
                          d.getMonth(),
                          d.getDate(),
                          h,
                          min,
                          0
                        ).getTime();
                        const diffSec = Math.max(
                          0,
                          Math.ceil((target - nowMs) / 1000)
                        );
                        if (diffSec === 0) return s.status.DUE;
                        const hrs = Math.floor(diffSec / 3600);
                        const mins = Math.floor((diffSec % 3600) / 60);
                        const secs = diffSec % 60;
                        if (hrs > 0) return `${s.status.UPCOMING} · ${hrs}h ${mins}m`;
                        return `${s.status.UPCOMING} · ${String(mins).padStart(
                          2,
                          '0'
                        )}:${String(secs).padStart(2, '0')}`;
                      })()}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    ) : null;

  const currentMedLoc = currentMed
    ? translateMedFields(
        language,
        currentMed.dosage,
        currentMed.timingNote,
        currentMed.pillCue.label
      )
    : null;

  return (
    <section
      aria-label={s.navbar.elderView}
      className="mx-auto flex w-full max-w-[640px] flex-col gap-5 px-4 py-6 sm:py-8"
    >
      {/* Subtle Patient Greeting */}
      {(patientProfile.patientName || nowMs) && (
        <div className="flex items-center justify-between gap-3 px-1">
          {patientProfile.patientName ? (
            <p className="text-base font-semibold text-[var(--text-87)]">
              {t.greetingPrefix}{' '}
              <span className="text-[var(--primary-ink)]">
                {patientProfile.patientName}
              </span>
            </p>
          ) : (
            <span />
          )}
          {nowMs ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--text-60)]">
              <Clock className="h-3.5 w-3.5 text-[var(--primary-ink)]" aria-hidden="true" />
              {new Date(nowMs).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          ) : null}
        </div>
      )}

      {/* Mobile Language Bar */}
      <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2 md:hidden">
        <span className="px-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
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
              className={`min-h-[44px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors duration-200 ${
                language === opt.code
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {opt.short}
            </button>
          ))}
        </div>
      </div>

      {/* Offline Status Banner */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-xl border border-[var(--warning)] bg-[var(--warning-subtle)] px-4 py-3 text-sm"
        >
          <WifiOff
            className="h-5 w-5 shrink-0 text-[var(--warning-ink)]"
            aria-hidden="true"
          />
          <span className="font-medium text-[var(--warning-ink)]">
            {t.offlineBanner}
          </span>
        </div>
      )}

      {/* Overdose Safety Lockout Warning Banner */}
      {lockoutWarning && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-3 rounded-xl border border-[var(--error)] bg-[var(--error-subtle)] px-4 py-3 text-sm"
        >
          <Lock
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--error-ink)]"
            aria-hidden="true"
          />
          <span className="font-semibold text-[var(--error-ink)]">
            {lockoutWarning}
          </span>
        </div>
      )}

      {/* Undo Banner */}
      {undoBannerText && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--success)] bg-[var(--success-subtle)] px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[var(--success-ink)]"
              aria-hidden="true"
            />
            <span className="truncate text-sm font-semibold text-[var(--text-87)]">
              {undoBannerText}
            </span>
          </div>
          <button
            type="button"
            onClick={onUndoLastAction}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {s.common.undo}
          </button>
        </div>
      )}

      {/* State A: Empty Schedule */}
      {medications.length === 0 ? (
        <>
          <article className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-panel)] p-8 text-center">
            <span
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--jeans-ink)]"
              aria-hidden="true"
            >
              <ScanLine className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold text-[var(--text-87)]">
              {t.emptyScheduleTitle}
            </h1>
            <p className="mt-2 max-w-md text-base leading-relaxed text-[var(--text-60)]">
              {t.emptyScheduleBody}
            </p>
          </article>
          {renderAskMediWatchButton()}
          {renderEmergencyFooter()}
        </>
      ) : !currentMed || !currentMedLoc ? (
        /* State B: All Current Doses Complete */
        <>
          <article className="rounded-2xl border border-[var(--success)] bg-[var(--bg-panel)] p-6 text-center">
            <span
              className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--success)] bg-[var(--success-subtle)] text-[var(--success-ink)]"
              aria-hidden="true"
            >
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold text-[var(--text-87)] sm:text-3xl">
              {t.allCaughtUpTitle}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[var(--text-60)]">
              {upcomingMeds.length > 0 ? t.allCaughtUpBody : t.allCaughtUpNoUpcomingBody}
            </p>
          </article>

          {renderUpcomingSection()}
          {renderAskMediWatchButton()}
          {renderEmergencyFooter()}
        </>
      ) : (
        /* State C: Active Due / Snoozed / Missed Dose */
        <>
          {activeReminderBanner && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--primary)] bg-[var(--primary-subtle)] p-4 text-[var(--text-87)]"
            >
              <div className="flex items-center gap-3">
                <Clock
                  className="h-5 w-5 shrink-0 text-[var(--primary-ink)]"
                  aria-hidden="true"
                />
                <p className="text-sm font-bold text-[var(--primary-ink)]">
                  {activeReminderBanner}
                </p>
              </div>
              {onDismissReminderBanner && (
                <button
                  type="button"
                  onClick={onDismissReminderBanner}
                  className="shrink-0 cursor-pointer rounded-lg border border-[var(--primary)] bg-[var(--primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary-on-solid)] hover:opacity-90"
                >
                  Stop Alarm
                </button>
              )}
            </div>
          )}

          {simulateMiss && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-3 rounded-2xl border border-[var(--error)] bg-[var(--error-subtle)] p-4 text-[var(--text-87)]"
            >
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--error-ink)]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-base font-bold text-[var(--error-ink)]">
                  {t.escalationBannerTitle}
                </p>
                <p className="text-sm leading-relaxed text-[var(--text-60)]">
                  {t.escalationBannerBody}
                </p>
              </div>
            </div>
          )}

          {/* Current Due Dose Card */}
          <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wider ${
                  simulateMiss
                    ? 'border-[var(--error)] bg-[var(--error-strong)] text-[var(--error-ink)]'
                    : currentMed.status === 'SNOOZED'
                    ? 'border-[var(--warning)] bg-[var(--warning-subtle)] text-[var(--warning-ink)]'
                    : currentMed.status === 'NOT_TAKEN'
                    ? 'border-[var(--error)] bg-[var(--error-subtle)] text-[var(--error-ink)]'
                    : 'border-[var(--primary)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]'
                }`}
              >
                {simulateMiss
                  ? s.status.missedOverdue
                  : currentMed.status === 'SNOOZED'
                  ? (() => {
                      const until = snoozeUntilMap?.[currentMed.id];
                      const currentNow = nowMs ?? 0;
                      if (until && until > currentNow) {
                        const remSec = Math.max(
                          0,
                          Math.ceil((until - currentNow) / 1000)
                        );
                        const mins = String(Math.floor(remSec / 60)).padStart(
                          2,
                          '0'
                        );
                        const secs = String(remSec % 60).padStart(2, '0');
                        return `${s.status.snoozed10m} (${mins}:${secs})`;
                      }
                      return s.status.snoozed10m;
                    })()
                  : currentMed.status === 'NOT_TAKEN'
                  ? s.status.NOT_TAKEN
                  : s.status.DUE}
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--text-87)]">
                {currentMed.scheduledTime}
              </span>
            </div>

            <div className="mt-4 space-y-1.5">
              <h1 className="break-words text-3xl font-bold leading-tight tracking-tight text-[var(--text-87)] sm:text-4xl">
                {currentMed.name}
              </h1>
              <p className="text-lg font-medium text-[var(--text-60)] sm:text-xl">
                {currentMedLoc.dosage} • {currentMedLoc.timingNote}
              </p>
            </div>

            {currentMed.stockLeft === 0 && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--warning)] bg-[var(--warning-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--warning-ink)]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.outOfStockWarning}</span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
                <PillGlyph
                  shape={currentMed.pillCue.shape}
                  swatchHex={currentMed.pillCue.swatchHex}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
                    {t.visualCue}
                  </p>
                  <p
                    className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--text-87)] sm:text-[13px]"
                    title={currentMedLoc.pillLabel}
                  >
                    {currentMedLoc.pillLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
                    {t.stripMatch}
                  </p>
                  <p
                    className="truncate font-mono text-sm font-semibold text-[var(--text-87)]"
                    title={currentMed.stripCode}
                  >
                    {currentMed.stripCode}
                  </p>
                </div>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--jeans-ink)]"
                  aria-hidden="true"
                >
                  <ScanLine className="h-5 w-5" />
                </span>
              </div>
            </div>

            {/* Module 1: Pills Info ("What Is This For?" Card) */}
            {(currentMed.purpose || currentMed.foodSafetyRule) && (
              <div className="mt-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Info
                    className="h-4 w-4 shrink-0 text-[var(--text-87)]"
                    aria-hidden="true"
                  />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-60)]">
                    {t.whatIsThisForTitle}
                  </h2>
                </div>
                {currentMed.purpose && (
                  <p className="text-lg font-bold leading-snug text-[var(--text-87)] sm:text-xl">
                    {currentMed.purpose}
                  </p>
                )}
                {currentMed.foodSafetyRule && (
                  <p className="mt-1.5 text-base font-medium leading-relaxed text-[var(--text-60)]">
                    <span className="font-semibold text-[var(--text-87)]">
                      {t.foodSafetyLabel}:{' '}
                    </span>
                    {currentMed.foodSafetyRule}
                  </p>
                )}
              </div>
            )}

            {/* Module 3: 10-Slot Visual Foil Strip & Live Tablet Counter */}
            <div className="mt-4">
              <VisualPillStrip med={currentMed} language={language} />
            </div>

            {/* Voice Controls + Module 2 ("WHERE IS IT?" Locator) */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  isSpeaking ? onStopSpeaking() : onReadAloud(currentMed)
                }
                className={`flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-3 text-base font-semibold transition-colors duration-200 ${
                  isSpeaking
                    ? 'border-[var(--text-87)] bg-[var(--text-87)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {isSpeaking ? (
                  <Square className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <span>{isSpeaking ? t.stopSpeaking : t.readAloud}</span>
              </button>

              <button
                type="button"
                onClick={() => openLocatorFor(currentMed)}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-3 text-base font-bold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
              >
                <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t.whereIsItButton}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleListen(currentMed)}
                aria-pressed={isListening}
                className={`flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-3 text-base font-semibold transition-colors duration-200 ${
                  isListening
                    ? 'border-[var(--text-87)] bg-[var(--text-87)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{isListening ? t.stopListening : t.tapToSpeak}</span>
              </button>
            </div>

            {voiceEngine && (
              <p className="mt-2.5 text-center font-mono text-[11px] text-[var(--text-60)]">
                {voiceEngine === 'edge-neural'
                  ? t.edgeVoiceTag
                  : t.browserVoiceTag}
              </p>
            )}

            {isListening && (
              <p
                aria-live="polite"
                className="mt-3 rounded-lg border border-[var(--primary)] bg-[var(--primary-subtle)] px-3 py-2 text-center text-sm font-medium text-[var(--primary-ink)]"
              >
                {t.listeningHint}
              </p>
            )}

            {lastTranscript && !isListening && (
              <p
                aria-live="polite"
                className="mt-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 py-1.5 text-center font-mono text-xs text-[var(--text-60)]"
              >
                {t.voiceHeardPrefix} &ldquo;{lastTranscript}&rdquo;
              </p>
            )}

            {voiceNotice && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 rounded-lg border border-[var(--warning)] bg-[var(--warning-subtle)] px-3 py-2 text-center text-xs font-medium text-[var(--warning-ink)]"
              >
                {voiceNotice}
              </p>
            )}
          </article>

          {/* Primary Giant Action Stack */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onMarkTaken(currentMed.id)}
              className="flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[var(--success)] px-6 text-xl font-bold tracking-wide text-[var(--success-on-solid)] transition-colors duration-200 hover:opacity-95"
            >
              <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>{t.iTookThis}</span>
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onSnooze(currentMed.id)}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-4 py-3 text-base font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
              >
                <Clock className="h-5 w-5 shrink-0 text-[var(--warning-ink)]" aria-hidden="true" />
                <span>{t.remindMeLater}</span>
              </button>

              <button
                type="button"
                onClick={() => onMarkNotTaken(currentMed.id)}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-4 py-3 text-base font-semibold text-[var(--error-ink)] transition-colors duration-200 hover:bg-[var(--error-subtle)]"
              >
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t.notTaken}</span>
              </button>
            </div>
          </div>

          {renderUpcomingSection()}
          {renderAskMediWatchButton()}
          {renderEmergencyFooter()}
          {onUnpair && (
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-2.5 text-xs text-[var(--text-60)] transition-opacity duration-200">
              <span className="inline-flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOffline
                      ? 'bg-[var(--warning)]'
                      : isSyncing
                        ? 'animate-pulse bg-[var(--primary)] motion-reduce:animate-none'
                        : 'bg-[var(--success)]'
                  }`}
                  aria-hidden="true"
                />
                {isOffline ? 'Offline mode' : isSyncing ? 'Syncing with caregiver…' : 'Paired & live'}
              </span>
              <button
                type="button"
                onClick={onUnpair}
                className="cursor-pointer font-semibold text-[var(--text-60)] underline-offset-2 transition-colors hover:text-[var(--error-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                Unpair Device
              </button>
            </div>
          )}
        </>
      )}

      {/* Module 2: Pill Box Finder Modal */}
      {locatorMed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="locator-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-[var(--text-87)] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)]"
                  aria-hidden="true"
                >
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
                    {t.whereIsItTitle}
                  </p>
                  <h2
                    id="locator-modal-title"
                    className="text-lg font-bold text-[var(--text-87)]"
                  >
                    {locatorMed.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onStopSpeaking();
                  setLocatorMed(null);
                }}
                aria-label={s.common.dismiss}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
                {t.whereIsItSubtitle}
              </p>
              <p className="mt-2 text-2xl font-bold leading-snug text-[var(--text-87)] sm:text-3xl">
                {locatorMed.storageLocation?.trim() || t.whereIsItFallback}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => onLocateMedication(locatorMed)}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-bold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
              >
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.playBeaconAgain}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onStopSpeaking();
                  setLocatorMed(null);
                }}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl bg-[var(--text-87)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:opacity-90"
              >
                {s.common.dismiss}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Module 4: Ask MediWatch Grounded Q&A Sheet */}
      <AskMediWatchSheet
        open={askSheetOpen}
        onClose={() => setAskSheetOpen(false)}
        language={language}
        medications={medications}
        patientProfile={patientProfile}
        isOffline={isOffline}
        isSpeaking={isSpeaking}
        isListening={isListening}
        onSpeakAnswer={onSpeakText}
        onStopSpeaking={onStopSpeaking}
        onStartFreeformListen={onStartFreeformListen}
      />
    </section>
  );
}
