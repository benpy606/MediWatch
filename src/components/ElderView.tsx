'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Lock,
  MapPin,
  Mic,
  PhoneCall,
  RotateCcw,
  ScanLine,
  Sparkles,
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
import { parseVoiceIntent } from '@/lib/voiceIntent';
import { AskMediWatchSheet } from './AskMediWatchSheet';
import { PillGlyph } from './PillIllustration';
import { VisualPillStrip } from './VisualPillStrip';

function formatDisplayName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const PREVIEW_SAMPLE_MED: Medication = {
  id: '__preview_med__',
  name: 'Tablet Shelcal 500',
  dosage: '1 Yellow Tablet',
  timingNote: 'After Food',
  scheduledTime: '08:30 PM',
  pillCue: {
    shape: 'oval',
    label: 'Yellow Oval Tablet',
    swatchHex: '#FACC15',
    highlightTag: 'ck',
  },
  stripCode: 'SHELCAL • Ca+D3',
  stockLeft: 8,
  lowStockThreshold: 3,
  status: 'DUE',
  purpose: 'Calcium & Vitamin D3 for bone strength',
  foodSafetyRule: 'Take 1 yellow tablet after food with a full glass of water',
  storageLocation: 'Kitchen — Top Left Drawer, Blue Box',
};

function isLikelyQuestion(transcript: string): boolean {
  const q = transcript.trim().toLowerCase();
  if (!q) return false;
  if (q.includes('?')) return true;
  return /^(what|when|where|which|who|why|how|did|do|does|is|are|can|could|tell|explain|kya|kab|kahan|kidhar|kaun|kaise|kuthe|eppo|enna|yaar)\b/.test(
    q
  );
}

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
  onUnpair?: () => void;
  snoozeUntilMap?: Record<string, number>;
  nowMs?: number;
  activeReminderBanner?: string | null;
  onDismissReminderBanner?: () => void;
  onPreviewUpcomingDose?: (med: Medication) => void;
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
  onUnpair,
  snoozeUntilMap,
  nowMs,
  activeReminderBanner,
  onDismissReminderBanner,
  onPreviewUpcomingDose,
  isSyncing = false,
}: ElderViewProps) {
  const s = APP_I18N[language];
  const t = s.elder;

  const [locatorMed, setLocatorMed] = useState<Medication | null>(null);
  const [askSheetOpen, setAskSheetOpen] = useState(false);
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [previewUndo, setPreviewUndo] = useState<UndoBannerInfo | null>(null);
  const [queuedVoiceQuestion, setQueuedVoiceQuestion] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const openLocatorFor = (med: Medication) => {
    setLocatorMed(med);
    onLocateMedication(med);
  };

  useEffect(() => {
    if (!locatorMed) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onStopSpeaking();
        setLocatorMed(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locatorMed, onStopSpeaking]);

  const currentMed = medications.find((m) =>
    ['DUE', 'OVERDUE', 'SNOOZED', 'MISSED'].includes(m.status)
  );

  const nextUpcomingCandidate = medications.find(
    (m) => m.status === 'UPCOMING' || m.status === 'LOCKED'
  );
  const previewMed: Medication = nextUpcomingCandidate
    ? { ...nextUpcomingCandidate, status: 'DUE' }
    : PREVIEW_SAMPLE_MED;
  const isShowingPreview = !currentMed && isPreviewActive;
  const effectiveMed = currentMed ?? (isShowingPreview ? previewMed : undefined);

  const upcomingMeds = medications
    .filter(
      (m) =>
        m.id !== effectiveMed?.id &&
        m.status !== 'TAKEN' &&
        m.status !== 'NOT_TAKEN'
    )
    .slice(0, 3);

  const scheduledDiff = (() => {
    if (!effectiveMed || !nowMs) return null;
    const trimmed = effectiveMed.scheduledTime.trim();
    let schedMinutes: number | null = null;
    const match24 = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
    if (match24) {
      const h = parseInt(match24[1], 10);
      const m = parseInt(match24[2], 10);
      if (h >= 0 && h < 24 && m >= 0 && m < 60) schedMinutes = h * 60 + m;
    } else {
      const match12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
      if (match12) {
        let h = parseInt(match12[1], 10);
        const m = parseInt(match12[2], 10);
        const period = match12[3].toUpperCase();
        if (h === 12) h = period === 'AM' ? 0 : 12;
        else if (period === 'PM') h += 12;
        if (h >= 0 && h < 24 && m >= 0 && m < 60) schedMinutes = h * 60 + m;
      }
    }
    if (schedMinutes === null) return null;
    const now = new Date(nowMs);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return schedMinutes - nowMinutes;
  })();

  const isEarlyLocked =
    !isShowingPreview &&
    Boolean(effectiveMed) &&
    effectiveMed?.status !== 'SNOOZED' &&
    effectiveMed?.status !== 'NOT_TAKEN' &&
    !simulateMiss &&
    scheduledDiff !== null &&
    scheduledDiff > 30;

  const isTimeOverdue =
    !isShowingPreview &&
    Boolean(effectiveMed) &&
    effectiveMed?.status !== 'SNOOZED' &&
    effectiveMed?.status !== 'NOT_TAKEN' &&
    scheduledDiff !== null &&
    scheduledDiff < -15;

  const isOverdue =
    effectiveMed?.status === 'OVERDUE' ||
    ((simulateMiss || isTimeOverdue) && !isShowingPreview);

  const activeUndo = lastUndo ?? previewUndo;
  const undoBannerText = activeUndo
    ? `${activeUndo.medName} — ${
        activeUndo.actionType === 'taken'
          ? s.status.TAKEN
          : activeUndo.actionType === 'snoozed'
          ? s.status.snoozed10m
          : s.status.NOT_TAKEN
      }`
    : null;

  const handleEffectiveTaken = () => {
    if (!effectiveMed) return;
    if (isShowingPreview) {
      setPreviewUndo({ medName: effectiveMed.name, actionType: 'taken' });
      setIsPreviewActive(false);
      onStopSpeaking();
      onSpeakText(t.spokenConfirmTaken(effectiveMed.name));
      return;
    }
    onMarkTaken(effectiveMed.id);
  };

  const handleEffectiveSnooze = () => {
    if (!effectiveMed) return;
    if (isShowingPreview) {
      setPreviewUndo({ medName: effectiveMed.name, actionType: 'snoozed' });
      setIsPreviewActive(false);
      onStopSpeaking();
      onSpeakText(t.spokenConfirmSnooze(effectiveMed.name));
      return;
    }
    onSnooze(effectiveMed.id);
  };

  const handleEffectiveNotTaken = () => {
    if (!effectiveMed) return;
    if (isShowingPreview) {
      setPreviewUndo({ medName: effectiveMed.name, actionType: 'not_taken' });
      setIsPreviewActive(false);
      onStopSpeaking();
      onSpeakText(t.spokenConfirmNotTaken(effectiveMed.name));
      return;
    }
    onMarkNotTaken(effectiveMed.id);
  };

  const isPoliteAck = (text: string) => {
    const norm = text
      .toLowerCase()
      .replace(/[.,!?।]/g, '')
      .trim();
    return /^(ok|okay|thanks|thank you|got it|accha|achha|theek hai|thik hai|dhanyawad|nandri|alright|fine)$/.test(
      norm
    );
  };

  const handleFabVoicePress = () => {
    onStartFreeformListen((transcript) => {
      const cleaned = transcript.trim();
      if (!cleaned || isPoliteAck(cleaned)) return;
      if (effectiveMed && !isLikelyQuestion(cleaned)) {
        const parsed = parseVoiceIntent(cleaned);
        if (parsed.intent === 'TAKEN') {
          handleEffectiveTaken();
          return;
        }
        if (parsed.intent === 'REMIND_LATER') {
          handleEffectiveSnooze();
          return;
        }
        if (parsed.intent === 'NOT_TAKEN') {
          handleEffectiveNotTaken();
          return;
        }
      }
      setQueuedVoiceQuestion({ id: Date.now(), text: cleaned });
      setAskSheetOpen(true);
    });
  };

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
            className="min-h-[44px] shrink-0 cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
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
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 shadow-sm sm:p-5"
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

  const effectiveMedLoc = effectiveMed
    ? translateMedFields(
        language,
        effectiveMed.dosage,
        effectiveMed.timingNote,
        effectiveMed.pillCue.label
      )
    : null;

  const formattedPatientName = formatDisplayName(patientProfile.patientName);

  return (
    <section
      aria-label={s.navbar.elderView}
      className="mx-auto flex w-full max-w-[640px] flex-col gap-5 px-4 pt-6 pb-40 sm:pt-8 sm:pb-44"
    >
      {/* Subtle Patient Greeting */}
      {(formattedPatientName || nowMs) && (
        <div className="flex items-center justify-between gap-3 px-1">
          {formattedPatientName ? (
            <p className="text-3xl font-semibold text-[var(--text-87)] sm:text-4xl">
              {t.greetingPrefix}{' '}
              <span className="text-[var(--primary-ink)]">
                {formattedPatientName}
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
            onClick={() => {
              if (lastUndo) {
                onUndoLastAction();
              } else if (previewUndo) {
                setPreviewUndo(null);
                setIsPreviewActive(true);
              }
            }}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {s.common.undo}
          </button>
        </div>
      )}

      {/* State A: Empty Schedule (unless Preview is active) */}
      {medications.length === 0 && !isShowingPreview ? (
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
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewUndo(null);
                  setIsPreviewActive(true);
                  onPreviewUpcomingDose?.(previewMed);
                }}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--primary)] bg-[var(--primary-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-strong)]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.previewDoseButton}</span>
              </button>
            </div>
          </article>
          {renderEmergencyFooter()}
        </>
      ) : !effectiveMed || !effectiveMedLoc ? (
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
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setPreviewUndo(null);
                  setIsPreviewActive(true);
                  onPreviewUpcomingDose?.(previewMed);
                }}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--primary)] bg-[var(--primary-subtle)] px-5 py-2.5 text-sm font-bold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-strong)]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.previewDoseButton}</span>
              </button>
            </div>
          </article>

          {renderUpcomingSection()}
          {renderEmergencyFooter()}
        </>
      ) : (
        /* State C: Active Due / Snoozed / Missed Dose (or Test/Upcoming Preview) */
        <>
          {isShowingPreview && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--primary)] bg-[var(--primary-subtle)] px-4 py-3">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 shrink-0 text-[var(--primary-ink)]" aria-hidden="true" />
                <span className="font-mono text-xs font-bold tracking-wider text-[var(--primary-ink)]">
                  {t.previewDoseBadge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onStopSpeaking();
                  setIsPreviewActive(false);
                }}
                className="min-h-[44px] cursor-pointer rounded-lg border border-[var(--primary)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-bold text-[var(--primary-ink)] hover:bg-[var(--bg-hover)]"
              >
                {t.exitPreview}
              </button>
            </div>
          )}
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
                  className="min-h-[44px] shrink-0 cursor-pointer rounded-lg border border-[var(--primary)] bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] hover:opacity-90"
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
              className="flex items-start gap-3 rounded-2xl border border-[var(--error-border)] bg-[var(--error-subtle)] p-4 text-[var(--text-87)] shadow-sm"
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
          <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wider ${
                  isOverdue
                    ? 'border-[var(--error-border)] bg-[var(--error-subtle)] text-[var(--error-ink)]'
                    : isEarlyLocked
                    ? 'border-[var(--jeans)] bg-[var(--jeans-subtle)] text-[var(--jeans-ink)]'
                    : effectiveMed.status === 'SNOOZED'
                    ? 'border-[var(--warning-border)] bg-[var(--warning-subtle)] text-[var(--warning-ink)]'
                    : effectiveMed.status === 'NOT_TAKEN'
                    ? 'border-[var(--error-border)] bg-[var(--error-subtle)] text-[var(--error-ink)]'
                    : 'border-[var(--primary)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]'
                }`}
              >
                {isEarlyLocked && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                {isOverdue
                  ? s.status.missedOverdue
                  : isEarlyLocked
                  ? s.status.LOCKED
                  : effectiveMed.status === 'SNOOZED'
                  ? (() => {
                      const until = snoozeUntilMap?.[effectiveMed.id];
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
                  : effectiveMed.status === 'NOT_TAKEN'
                  ? s.status.NOT_TAKEN
                  : s.status.DUE}
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--text-87)]">
                {effectiveMed.scheduledTime}
              </span>
            </div>

            <div className="mt-4 space-y-1.5">
              <h1 className="break-words text-3xl font-bold leading-tight tracking-tight text-[var(--text-87)] sm:text-4xl">
                {effectiveMed.name}
              </h1>
              <p className="text-lg font-medium text-[var(--text-60)] sm:text-xl">
                {effectiveMedLoc.dosage} • {effectiveMedLoc.timingNote}
              </p>
            </div>

            {effectiveMed.stockLeft === 0 && (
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
                  shape={effectiveMed.pillCue.shape}
                  swatchHex={effectiveMed.pillCue.swatchHex}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
                    {t.visualCue}
                  </p>
                  <p
                    className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-87)]"
                    title={effectiveMedLoc.pillLabel}
                  >
                    {effectiveMedLoc.pillLabel}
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
                    title={effectiveMed.stripCode}
                  >
                    {effectiveMed.stripCode}
                  </p>
                </div>
              </div>
            </div>

            {/* Module 1: Pills Info ("What Is This For?" Card) */}
            {(effectiveMed.purpose || effectiveMed.foodSafetyRule) && (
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
                {effectiveMed.purpose && (
                  <p className="text-lg font-bold leading-snug text-[var(--text-87)] sm:text-xl">
                    {effectiveMed.purpose}
                  </p>
                )}
                {effectiveMed.foodSafetyRule && (
                  <p className="mt-1.5 text-base font-medium leading-relaxed text-[var(--text-60)]">
                    <span className="font-semibold text-[var(--text-87)]">
                      {t.foodSafetyLabel}:{' '}
                    </span>
                    {effectiveMed.foodSafetyRule}
                  </p>
                )}
              </div>
            )}

            {/* Module 3: 10-Slot Visual Foil Strip & Live Tablet Counter */}
            <div className="mt-4">
              <VisualPillStrip med={effectiveMed} language={language} />
            </div>

            {/* Voice Controls + Module 2 ("WHERE IS IT?" Locator) */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  isSpeaking ? onStopSpeaking() : onReadAloud(effectiveMed)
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
                onClick={() => openLocatorFor(effectiveMed)}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-3 text-base font-bold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
              >
                <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t.whereIsItButton}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleListen(effectiveMed)}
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
              onClick={handleEffectiveTaken}
              disabled={isEarlyLocked}
              className={`flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[var(--success)] px-6 text-xl font-bold tracking-wide text-[var(--success-on-solid)] transition-colors duration-200 ${
                isEarlyLocked
                  ? 'cursor-not-allowed opacity-50'
                  : 'cursor-pointer hover:opacity-95'
              }`}
            >
              <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>{t.iTookThis}</span>
            </button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleEffectiveSnooze}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-4 py-3 text-base font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
              >
                <Clock className="h-5 w-5 shrink-0 text-[var(--warning-ink)]" aria-hidden="true" />
                <span>{t.remindMeLater}</span>
              </button>

              <button
                type="button"
                onClick={handleEffectiveNotTaken}
                className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-4 py-3 text-base font-semibold text-[var(--error-ink)] transition-colors duration-200 hover:bg-[var(--error-subtle)]"
              >
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t.notTaken}</span>
              </button>
            </div>
          </div>

          {renderUpcomingSection()}
          {renderEmergencyFooter()}
          {onUnpair && (
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-2.5 text-xs text-[var(--text-60)] transition-opacity duration-200">
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
                  {isSyncing && !isOffline && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--primary)] sync-ping motion-reduce:animate-none" />
                  )}
                  <span
                    className={`relative h-2 w-2 rounded-full ${
                      isOffline
                        ? 'bg-[var(--warning)]'
                        : isSyncing
                          ? 'bg-[var(--primary)]'
                          : 'bg-[var(--success)]'
                    }`}
                  />
                </span>
                {isOffline ? 'Offline mode' : isSyncing ? 'Syncing with caregiver…' : 'Paired & live'}
              </span>
              <button
                type="button"
                onClick={onUnpair}
                className="min-h-[44px] cursor-pointer rounded-lg px-2.5 py-2 font-semibold text-[var(--text-60)] underline-offset-2 transition-colors hover:text-[var(--error-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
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
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onStopSpeaking();
              setLocatorMed(null);
            }
          }}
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
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
                {t.whereIsItSubtitle}
              </p>
              <p className="mt-2 text-2xl font-bold leading-snug text-[var(--text-87)] sm:text-3xl">
                {locatorMed.storageLocation?.trim() ||
                  patientProfile.mediBoxLocation?.trim() ||
                  t.whereIsItFallback}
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
        queuedQuestion={queuedVoiceQuestion}
      />

      {/* Bottom-Middle AI Voice FAB (AMOLED Palette + Breathing Pulse Ring) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-36 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)]/90 to-transparent"
        aria-hidden="true"
      />
      <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center">
        {(isListening || (!effectiveMed && (voiceNotice || lastTranscript))) && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-3 max-w-[90vw] truncate rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md ${
              isListening
                ? 'border-[var(--success)] bg-[var(--bg-panel)]/95 text-[var(--success-ink)]'
                : voiceNotice
                ? 'border-[var(--warning)] bg-[var(--warning-subtle)] text-[var(--warning-ink)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-panel)]/95 text-[var(--text-87)]'
            }`}
          >
            {isListening
              ? t.listeningActiveHint
              : voiceNotice
              ? voiceNotice
              : `${t.voiceHeardPrefix} "${lastTranscript}"`}
          </div>
        )}

        <div className="relative flex items-center justify-center">
          {/* Gentle Breathing Pulse Rings */}
          <span
            aria-hidden="true"
            className={`ai-orb-ring pointer-events-none absolute inset-0 rounded-full border ${
              isListening
                ? 'border-[var(--success)]/50 bg-[var(--success-strong)]'
                : 'border-[var(--primary)]/45 bg-[var(--primary-strong)]'
            }`}
          />
          <span
            aria-hidden="true"
            className={`ai-orb-ring-delayed pointer-events-none absolute inset-0 rounded-full ${
              isListening ? 'bg-[var(--success-subtle)]' : 'bg-[var(--primary-subtle)]'
            }`}
          />

          <button
            type="button"
            onClick={handleFabVoicePress}
            aria-pressed={isListening}
            aria-label={isListening ? t.stopListening : t.tapToSpeak}
            className={`relative flex h-[88px] w-[88px] cursor-pointer items-center justify-center rounded-full border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--primary-ink)] ${
              isListening
                ? 'scale-105 border-[var(--success)] bg-[var(--bg-elevated)] text-[var(--success-ink)] shadow-[0_0_36px_var(--success-strong),0_10px_28px_rgba(0,0,0,0.85)]'
                : 'ai-orb-breathe border-[var(--primary)] bg-gradient-to-b from-[var(--bg-elevated)] to-[var(--bg-panel)] text-[var(--primary-ink)] hover:scale-105 hover:border-[var(--primary-ink)]'
            }`}
          >
            <div className="relative flex items-center justify-center">
              <Mic className="h-8 w-8" aria-hidden="true" />
              {isListening ? (
                <span
                  aria-hidden="true"
                  className="ml-1 flex items-end gap-0.5"
                >
                  <span className="h-2.5 w-1 animate-pulse rounded-full bg-[var(--success-ink)] motion-reduce:animate-none" />
                  <span className="h-4 w-1 animate-pulse rounded-full bg-[var(--success-ink)] [animation-delay:150ms] motion-reduce:animate-none" />
                  <span className="h-3 w-1 animate-pulse rounded-full bg-[var(--success-ink)] [animation-delay:300ms] motion-reduce:animate-none" />
                </span>
              ) : (
                <Sparkles
                  className="absolute -right-3 -top-2 h-4 w-4 text-[var(--primary-ink)]"
                  aria-hidden="true"
                />
              )}
            </div>
          </button>
        </div>

        <span
          className={`mt-2 rounded-full border bg-[var(--bg-panel)]/95 px-3 py-1 font-mono text-xs font-bold tracking-wider shadow-sm backdrop-blur-sm ${
            isListening
              ? 'border-[var(--success)]/60 text-[var(--success-ink)]'
              : 'border-[var(--border-strong)] text-[var(--primary-ink)]'
          }`}
        >
          {isListening ? t.stopListening : t.tapToSpeak}
        </span>
      </div>
    </section>
  );
}
