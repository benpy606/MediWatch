'use client';

import { APP_I18N, translateMedFields } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';

export const STRIP_CAPACITY = 10;

export interface StripSlotState {
  remainingInStrip: number;
  poppedCount: number;
  nextSlotNumber: number;
  extraSealedStrips: number;
}

/**
 * Maps total stockLeft into a 10-slot visual blister strip state.
 * Example: stockLeft = 7 => 7/10 left, slots 1-3 popped, next slot = #4.
 */
export function getStripSlotState(stockLeft: number): StripSlotState {
  const safeStock = Math.max(0, stockLeft);
  if (safeStock === 0) {
    return {
      remainingInStrip: 0,
      poppedCount: STRIP_CAPACITY,
      nextSlotNumber: STRIP_CAPACITY,
      extraSealedStrips: 0,
    };
  }
  const remainingInStrip = ((safeStock - 1) % STRIP_CAPACITY) + 1;
  const poppedCount = STRIP_CAPACITY - remainingInStrip;
  const nextSlotNumber = Math.min(STRIP_CAPACITY, poppedCount + 1);
  const extraSealedStrips = Math.floor((safeStock - 1) / STRIP_CAPACITY);
  return {
    remainingInStrip,
    poppedCount,
    nextSlotNumber,
    extraSealedStrips,
  };
}

interface VisualPillStripProps {
  med: Medication;
  language: LanguageCode;
  compact?: boolean;
}

/**
 * 10-slot interactive-look blister foil strip in strict AMOLED #000000 / Light monochrome.
 */
export function VisualPillStrip({
  med,
  language,
  compact = false,
}: VisualPillStripProps) {
  const s = APP_I18N[language];
  const t = s.elder;
  const medLoc = translateMedFields(
    language,
    med.dosage,
    med.timingNote,
    med.pillCue.label
  );
  const shapeLabel = s.medText.shapeName[med.pillCue.shape];
  const strip = getStripSlotState(med.stockLeft);

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
            {t.stripDetectorTitle}
          </p>
          <p className="truncate text-xs font-semibold text-[var(--text-87)]">
            {medLoc.pillLabel || `${shapeLabel} Tablet`} •{' '}
            {med.stockLeft > 0
              ? t.stripSlotLabel(strip.nextSlotNumber)
              : s.caregiver.outOfStockBadge}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--text-87)]">
            {t.stripLeftBadge(strip.remainingInStrip, STRIP_CAPACITY)}
          </span>
          {strip.extraSealedStrips > 0 && (
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--text-60)]">
              +{strip.extraSealedStrips}×10
            </span>
          )}
        </div>
      </div>

      {/* 10-slot 2x5 foil blister grid */}
      <div
        className="grid grid-cols-5 gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2"
        role="img"
        aria-label={`${med.name}: ${strip.remainingInStrip} of ${STRIP_CAPACITY} tablets remaining in active strip`}
      >
        {Array.from({ length: STRIP_CAPACITY }, (_, index) => {
          const slotNum = index + 1;
          const isPopped = slotNum <= strip.poppedCount;
          const isNext = !isPopped && slotNum === strip.nextSlotNumber;

          return (
            <div
              key={slotNum}
              title={
                isPopped
                  ? `Slot #${slotNum}: Popped`
                  : isNext
                  ? `Slot #${slotNum}: Next dose`
                  : `Slot #${slotNum}: Sealed`
              }
              className={`relative flex items-center justify-center rounded-md border transition-colors ${
                compact ? 'h-7' : 'h-9'
              } ${
                isPopped
                  ? 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-45'
                  : isNext
                  ? 'border-[var(--text-87)] bg-[var(--bg-elevated)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-panel)]'
              }`}
            >
              {isPopped ? (
                <span className="font-mono text-[10px] font-medium text-[var(--text-38)] line-through">
                  {slotNum}
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <span
                    className={`inline-block border border-black/30 ${
                      med.pillCue.shape === 'capsule'
                        ? 'h-2.5 w-4 rounded-full'
                        : med.pillCue.shape === 'oval'
                        ? 'h-2.5 w-3.5 rounded-full'
                        : 'h-3 w-3 rounded-full'
                    }`}
                    style={{ backgroundColor: med.pillCue.swatchHex }}
                    aria-hidden="true"
                  />
                  {!compact && (
                    <span className="font-mono text-[10px] font-bold text-[var(--text-60)]">
                      {slotNum}
                    </span>
                  )}
                </span>
              )}
              {isNext && (
                <span
                  className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--text-87)]"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
