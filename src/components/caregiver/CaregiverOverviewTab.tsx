'use client';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  PackagePlus,
  Plus,
  ScanLine,
} from 'lucide-react';
import { APP_I18N, translateMedFields } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';
import { PillGlyph } from '../PillIllustration';
import { MedStatusBadge } from './MedStatusBadge';

interface CaregiverOverviewTabProps {
  language: LanguageCode;
  medications: Medication[];
  simulateMiss: boolean;
  onRefillStock: (medId: string) => void;
  onOpenAddMed: () => void;
  onOpenScanner: () => void;
  onGoToMedications: (filter?: 'all' | 'attention' | 'low_stock') => void;
}

export function CaregiverOverviewTab({
  language,
  medications,
  simulateMiss,
  onRefillStock,
  onOpenAddMed,
  onOpenScanner,
  onGoToMedications,
}: CaregiverOverviewTabProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;

  const totalCount = medications.length;
  const takenCount = medications.filter((m) => m.status === 'TAKEN').length;
  const adherencePct =
    totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  const attentionMeds = medications.filter(
    (m) =>
      m.status === 'DUE' ||
      m.status === 'MISSED' ||
      m.status === 'NOT_TAKEN' ||
      m.status === 'SNOOZED' ||
      (simulateMiss && m.status !== 'TAKEN')
  );

  const lowStockMeds = medications.filter(
    (m) => m.stockLeft <= m.lowStockThreshold
  );

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
              {cg.todaysAdherence}
            </span>
            <CheckCircle2
              className="h-4 w-4 text-[var(--success-ink)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[var(--text-87)]">
            {totalCount > 0 ? `${adherencePct}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[var(--text-60)]">
            {cg.dosesTakenToday(takenCount, totalCount)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onGoToMedications('attention')}
          className="cursor-pointer rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 text-left shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--bg-hover)]"
        >
          <span className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
              {cg.filters.attention}
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                attentionMeds.length > 0
                  ? 'text-[var(--warning-ink)]'
                  : 'text-[var(--text-60)]'
              }`}
              aria-hidden="true"
            />
          </span>
          <span className="mt-2 block font-mono text-3xl font-bold tabular-nums text-[var(--text-87)]">
            {attentionMeds.length}
          </span>
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--primary-ink)]">
            {cg.viewDueMissed} <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onGoToMedications('low_stock')}
          className="cursor-pointer rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 text-left shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--bg-hover)]"
        >
          <span className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
              {cg.filters.low_stock}
            </span>
            <PackagePlus
              className={`h-4 w-4 ${
                lowStockMeds.length > 0
                  ? 'text-[var(--error-ink)]'
                  : 'text-[var(--text-60)]'
              }`}
              aria-hidden="true"
            />
          </span>
          <span className="mt-2 block font-mono text-3xl font-bold tabular-nums text-[var(--text-87)]">
            {lowStockMeds.length}
          </span>
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--primary-ink)]">
            {lowStockMeds.length > 0 ? cg.refillNeededSoon : cg.allStockHealthy}{' '}
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 shadow-sm">
        <span className="mr-auto text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
          {cg.quickActions}
        </span>
        <button
          type="button"
          onClick={onOpenAddMed}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {cg.addMedication}
        </button>
        <button
          type="button"
          onClick={onOpenScanner}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-87)] transition-colors hover:bg-[var(--bg-hover)]"
        >
          <ScanLine className="h-4 w-4 text-[var(--jeans-ink)]" aria-hidden="true" />
          {cg.scanRxFull}
        </button>
      </div>

      {/* Needs Attention & Low Stock Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Attention List */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-87)]">
              {cg.dosesNeedingAttention}
            </h2>
            <button
              type="button"
              onClick={() => onGoToMedications('attention')}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-2 text-xs font-semibold text-[var(--primary-ink)] hover:underline"
            >
              {cg.seeAll}
            </button>
          </div>
          {attentionMeds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-6 text-center text-xs text-[var(--text-60)]">
              {cg.allOnTrack}
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {attentionMeds.slice(0, 5).map((med) => {
                const medLoc = translateMedFields(
                  language,
                  med.dosage,
                  med.timingNote,
                  med.pillCue.label
                );
                return (
                  <li
                    key={med.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <PillGlyph
                        shape={med.pillCue.shape}
                        swatchHex={med.pillCue.swatchHex}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-87)]">
                          {med.name}
                        </p>
                        <p className="truncate text-xs text-[var(--text-60)]">
                          {med.scheduledTime} · {medLoc.dosage}
                        </p>
                      </div>
                    </div>
                    <MedStatusBadge
                      med={med}
                      language={language}
                      simulateMiss={simulateMiss}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Low Stock Refill List */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-87)]">
              {cg.lowStockRefills}
            </h2>
            <button
              type="button"
              onClick={() => onGoToMedications('low_stock')}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-2 text-xs font-semibold text-[var(--primary-ink)] hover:underline"
            >
              {cg.seeAll}
            </button>
          </div>
          {lowStockMeds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-6 text-center text-xs text-[var(--text-60)]">
              {cg.noLowStock}
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {lowStockMeds.slice(0, 5).map((med) => (
                <li
                  key={med.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-87)]">
                      {med.name}
                    </p>
                    <p className="text-xs font-mono text-[var(--warning-ink)]">
                      {med.stockLeft === 0
                        ? cg.outOfStockBadge
                        : cg.lowStockBadge(med.stockLeft)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRefillStock(med.id)}
                    title={cg.refillTitle}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                  >
                    <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    {cg.refillButton}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
