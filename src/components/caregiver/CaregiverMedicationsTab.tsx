'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Filter,
  MapPin,
  PackagePlus,
  Pencil,
  Plus,
  RotateCcw,
  ScanLine,
  Trash2,
} from 'lucide-react';
import { APP_I18N, translateMedFields } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';
import { PillGlyph } from '../PillIllustration';
import { VisualPillStrip } from '../VisualPillStrip';
import { MedStatusBadge } from './MedStatusBadge';

export type InventoryFilter = 'all' | 'attention' | 'low_stock';

interface CaregiverMedicationsTabProps {
  language: LanguageCode;
  medications: Medication[];
  filter: InventoryFilter;
  simulateMiss: boolean;
  onFilterChange: (filter: InventoryFilter) => void;
  onOpenAddMed: () => void;
  onOpenEditMed: (med: Medication) => void;
  onOpenScanner: () => void;
  onRefillStock: (medId: string) => void;
  onDeleteMedication: (medId: string) => void;
  onResetSchedule: () => void;
}

export function CaregiverMedicationsTab({
  language,
  medications,
  filter,
  simulateMiss,
  onFilterChange,
  onOpenAddMed,
  onOpenEditMed,
  onOpenScanner,
  onRefillStock,
  onDeleteMedication,
  onResetSchedule,
}: CaregiverMedicationsTabProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredMeds = medications.filter((med) => {
    if (filter === 'low_stock') {
      return med.stockLeft <= med.lowStockThreshold;
    }
    if (filter === 'attention') {
      return (
        med.status === 'DUE' ||
        med.status === 'MISSED' ||
        med.status === 'NOT_TAKEN' ||
        med.status === 'SNOOZED' ||
        (simulateMiss && med.status !== 'TAKEN')
      );
    }
    return true;
  });

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
      {/* Header & Primary Actions */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
            {cg.inventoryTitle}
          </h2>
          <p className="text-sm text-[var(--text-60)]">{cg.inventorySubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenScanner}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-87)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <ScanLine className="h-3.5 w-3.5 text-[var(--jeans-ink)]" aria-hidden="true" />
            {cg.scanRxShort}
          </button>
          <button
            type="button"
            onClick={onOpenAddMed}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {cg.addMedication}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      {medications.length > 0 && (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-2"
          role="group"
          aria-label={cg.filterLabel}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-60)]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              {cg.filterLabel}
            </span>
            {(
              [
                { id: 'all', label: cg.filters.all },
                { id: 'attention', label: cg.filters.attention },
                { id: 'low_stock', label: cg.filters.low_stock },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterChange(item.id)}
                aria-pressed={filter === item.id}
                className={`min-h-[44px] cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  filter === item.id
                    ? 'border-[var(--primary)] bg-[var(--primary-strong)] text-[var(--primary-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--text-60)]">
            {cg.activeMedsBadge(medications.length)}
          </span>
        </div>
      )}

      {/* States */}
      {medications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-10 text-center">
          <p className="text-base font-bold text-[var(--text-87)]">
            {cg.emptyTitle}
          </p>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-60)]">
            {cg.emptyBody}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onOpenAddMed}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] hover:opacity-90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {cg.addMedication}
            </button>
            <button
              type="button"
              onClick={onResetSchedule}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {cg.loadSampleSchedule}
            </button>
          </div>
        </div>
      ) : filteredMeds.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-10 text-center">
          <p className="text-base font-bold text-[var(--text-87)]">
            {cg.noMatchTitle}
          </p>
          <p className="mt-1 text-sm text-[var(--text-60)]">{cg.noMatchBody}</p>
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
          >
            {cg.showAllMeds}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredMeds.map((med) => {
            const isOutOfStock = med.stockLeft === 0;
            const isLowStock =
              med.stockLeft > 0 && med.stockLeft <= med.lowStockThreshold;
            const medLoc = translateMedFields(
              language,
              med.dosage,
              med.timingNote,
              med.pillCue.label
            );

            return (
              <div
                key={med.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      <PillGlyph
                        shape={med.pillCue.shape}
                        swatchHex={med.pillCue.swatchHex}
                        size="sm"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--text-87)]">
                        {med.name}
                      </p>
                      <p className="truncate text-xs text-[var(--text-60)]">
                        {medLoc.dosage} · {medLoc.timingNote}
                      </p>
                      <p className="mt-1 font-mono text-xs font-semibold text-[var(--text-87)]">
                        {med.scheduledTime} ·{' '}
                        <span className="font-sans font-normal text-[var(--text-60)]">
                          {medLoc.pillLabel}
                        </span>
                      </p>
                    </div>
                  </div>
                  <MedStatusBadge
                    med={med}
                    language={language}
                    simulateMiss={simulateMiss}
                  />
                </div>

                {/* Plain Purpose, Food & Safety Rule, and Storage Location */}
                {(med.purpose || med.foodSafetyRule || med.storageLocation) && (
                  <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2.5 text-xs">
                    {med.purpose && (
                      <p className="text-[var(--text-87)]">
                        <span className="font-semibold text-[var(--text-60)]">
                          {s.elder.plainPurposeLabel}:{' '}
                        </span>
                        {med.purpose}
                      </p>
                    )}
                    {med.foodSafetyRule && (
                      <p className="text-[var(--text-87)]">
                        <span className="font-semibold text-[var(--text-60)]">
                          {s.elder.foodSafetyLabel}:{' '}
                        </span>
                        {med.foodSafetyRule}
                      </p>
                    )}
                    {med.storageLocation && (
                      <p className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-87)]">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[var(--text-60)]"
                          aria-hidden="true"
                        />
                        <span>{med.storageLocation}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* Visual 10-Slot Foil Strip */}
                <VisualPillStrip med={med} language={language} compact />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <div>
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        {cg.outOfStockBadge}
                      </span>
                    ) : isLowStock ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--warning)] bg-[var(--warning-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--warning-ink)]">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        {cg.lowStockBadge(med.stockLeft)}
                      </span>
                    ) : (
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-60)]">
                        {cg.tabsCount(med.stockLeft)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRefillStock(med.id)}
                      title={cg.refillTitle}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                        isOutOfStock || isLowStock
                          ? 'border-[var(--warning)] bg-[var(--warning-subtle)] text-[var(--warning-ink)] hover:bg-[var(--warning-strong)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      {cg.refillButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEditMed(med)}
                      aria-label={cg.editAria(med.name)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      {cg.edit}
                    </button>
                    {confirmDeleteId === med.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteMedication(med.id);
                          }}
                          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[var(--error)] bg-[var(--error)] px-3 py-1.5 text-xs font-bold text-[var(--error-on-solid)] hover:opacity-90"
                        >
                          {cg.confirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-60)] hover:bg-[var(--bg-hover)]"
                        >
                          {cg.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(med.id)}
                        aria-label={cg.deleteAria(med.name)}
                        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-[var(--error)] bg-[var(--error-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--error-ink)] hover:bg-[var(--error-strong)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
