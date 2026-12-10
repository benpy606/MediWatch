'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Lock,
  MessageSquareWarning,
  PackagePlus,
  RotateCcw,
  Terminal,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { APP_I18N, translateMedFields } from '@/lib/i18n';
import type { PatientProfile } from '@/lib/patientProfile';
import {
  type AdherenceLogEntry,
  type LanguageCode,
  type Medication,
  type RxPreset,
} from '@/lib/mockMeds';
import { PillGlyph } from './PillIllustration';
import { PairingCodeCard } from './PairingCodeCard';
import { RxScanner } from './RxScanner';

type InventoryFilter = 'all' | 'attention' | 'low_stock';

export interface EscalationStatus {
  delivered: boolean;
  mode: 'live' | 'sandbox';
  previewMessage: string;
  timestamp: string;
  type: 'missed_dose' | 'low_stock' | 'emergency';
}

interface CaregiverConsoleProps {
  language: LanguageCode;
  medications: Medication[];
  logs: AdherenceLogEntry[];
  patientProfile: PatientProfile;
  onUpdatePatientProfile: (profile: PatientProfile) => void;
  simulateMiss: boolean;
  escalationStatus?: EscalationStatus | null;
  isScanning: boolean;
  activePresetId: string | null;
  uploadedFileName: string | null;
  onSelectPreset: (preset: RxPreset) => void;
  onFileSelected: (fileName: string) => void;
  onClearScan: () => void;
  onRefillStock: (medId: string) => void;
  onAddMedication: (med: Medication) => void;
  onDeleteMedication: (medId: string) => void;
  onResetSchedule: () => void;
  onClearSchedule: () => void;
}

export function CaregiverConsole({
  language,
  medications,
  logs,
  patientProfile,
  onUpdatePatientProfile,
  simulateMiss,
  escalationStatus,
  isScanning,
  activePresetId,
  uploadedFileName,
  onSelectPreset,
  onFileSelected,
  onClearScan,
  onRefillStock,
  onAddMedication,
  onDeleteMedication,
  onResetSchedule,
  onClearSchedule,
}: CaregiverConsoleProps) {
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [draftProfile, setDraftProfile] = useState<PatientProfile>(patientProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePatientProfile(draftProfile);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };
  const s = APP_I18N[language];
  const [showAddMed, setShowAddMed] = useState(false);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('1 Tablet');
  const [newMedTime, setNewMedTime] = useState('08:00');
  const [newMedTimingNote, setNewMedTimingNote] = useState('After Meal');
  const [newMedStock, setNewMedStock] = useState(14);

  const handleAddMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMedName.trim();
    if (!trimmed) return;
    const existing = editingMedId ? medications.find((m) => m.id === editingMedId) : null;
    const med: Medication = {
      id: existing ? existing.id : `med-${Date.now()}`,
      name: trimmed,
      dosage: newMedDosage.trim() || '1 Tablet',
      timingNote: newMedTimingNote.trim() || 'After Meal',
      scheduledTime: newMedTime || '08:00',
      pillCue: existing?.pillCue ?? {
        shape: 'oval',
        label: 'White Oval',
        swatchHex: '#f8fafc',
        highlightTag: 'bk',
      },
      stripCode: existing?.stripCode ?? `MW-${Math.floor(1000 + Math.random() * 9000)}`,
      stockLeft: Math.max(1, Number(newMedStock) || 10),
      lowStockThreshold: existing?.lowStockThreshold ?? 3,
      status: existing?.status ?? 'DUE',
      lockedUntil: existing?.lockedUntil,
    };
    onAddMedication(med);
    setNewMedName('');
    setEditingMedId(null);
    setShowAddMed(false);
  };
  const cg = s.caregiver;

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

  const renderStatusBadge = (med: Medication) => {
    if (simulateMiss && med.status === 'DUE') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {s.status.MISSED}
        </span>
      );
    }

    switch (med.status) {
      case 'TAKEN':
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--success)] bg-[var(--success-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--success-ink)]">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            {s.status.TAKEN}
          </span>
        );
      case 'DUE':
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--primary)] bg-[var(--primary-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--primary-ink)]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {s.status.DUE}
          </span>
        );
      case 'SNOOZED':
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--warning)] bg-[var(--warning-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--warning-ink)]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {s.status.SNOOZED}
          </span>
        );
      case 'NOT_TAKEN':
      case 'MISSED':
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
            <XCircle className="h-3 w-3" aria-hidden="true" />
            {med.status === 'NOT_TAKEN' ? s.status.NOT_TAKEN : s.status.MISSED}
          </span>
        );
      case 'LOCKED':
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--jeans-ink)]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            {s.status.LOCKED}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-60)]">
            {s.status.UPCOMING}
          </span>
        );
    }
  };

  return (
    <section
      aria-label={s.navbar.caregiverConsole}
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="mb-6">
        <PairingCodeCard patientProfile={patientProfile} />
      </div>

      {/* Top Patient Summary Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-5 py-3.5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
            {cg.monitoredPatient}
          </p>
          <p className="text-base font-bold text-[var(--text-87)]">
            {patientProfile.patientName || '—'}, {patientProfile.patientAge || '—'}{' '}
            {s.common.yearsSuffix}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-60)]">
          <span>
            {cg.caregiverLabel}:{' '}
            <strong className="font-semibold text-[var(--text-87)]">
              {patientProfile.caretakerName || '—'}
            </strong>
          </span>
          <span className="font-mono text-[var(--jeans-ink)]">
            {patientProfile.caretakerPhone || '—'}
          </span>
          <button
            type="button"
            onClick={onResetSchedule}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-87)] transition-colors duration-200 hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            {s.common.resetDemo}
          </button>
        </div>
      </div>

      {/* Patient & Caretaker Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[var(--jeans-ink)]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[var(--text-87)]">
              {cg.profileTitle}
            </h2>
          </div>
          <button
            type="submit"
            className="min-h-[40px] cursor-pointer rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] transition-colors hover:opacity-90"
          >
            {profileSaved ? cg.profileSaved : cg.saveProfile}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
            {cg.patientNameLabel}
            <input
              type="text"
              value={draftProfile.patientName}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, patientName: e.target.value }))
              }
              required
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
            {cg.patientAgeLabel}
            <input
              type="number"
              min={1}
              max={120}
              value={draftProfile.patientAge}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, patientAge: e.target.value }))
              }
              required
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
            {cg.caretakerNameLabel}
            <input
              type="text"
              value={draftProfile.caretakerName}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, caretakerName: e.target.value }))
              }
              required
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
            {cg.caretakerPhoneLabel}
            <input
              type="tel"
              value={draftProfile.caretakerPhone}
              onChange={(e) =>
                setDraftProfile((prev) => ({ ...prev, caretakerPhone: e.target.value }))
              }
              required
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 font-mono text-sm text-[var(--text-87)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
        </div>
      </form>

      {/* 2-Column Bento Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column — Prescription & Strip Scanner */}
        <div className="lg:col-span-5">
          <RxScanner
            language={language}
            activePresetId={activePresetId}
            uploadedFileName={uploadedFileName}
            isScanning={isScanning}
            onSelectPreset={onSelectPreset}
            onFileSelected={onFileSelected}
            onClearScan={onClearScan}
          />
        </div>

        {/* Right Column — Live Adherence & Refill Inventory Table */}
        <div className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
                {cg.inventoryTitle}
              </h2>
              <p className="text-sm text-[var(--text-60)]">{cg.inventorySubtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddMed((prev) => !prev)}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md bg-[var(--primary)] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
              >
                + Add Timing
              </button>
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--text-60)]">
                {cg.activeMedsBadge(medications.length)}
              </span>
              {medications.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSchedule}
                  aria-label={s.common.clear}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  {s.common.clear}
                </button>
              )}
            </div>
          </div>

          {showAddMed && (
            <form
              onSubmit={handleAddMedSubmit}
              className="mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-3.5 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                placeholder="Medicine name (e.g. Metformin)"
                value={newMedName}
                onChange={(e) => setNewMedName(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-87)] outline-none focus:border-[var(--primary)]"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg · 1 Tablet)"
                value={newMedDosage}
                onChange={(e) => setNewMedDosage(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-87)] outline-none focus:border-[var(--primary)]"
              />
              <input
                type="time"
                required
                value={newMedTime}
                onChange={(e) => setNewMedTime(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-87)] outline-none focus:border-[var(--primary)]"
              />
              <input
                type="text"
                placeholder="Meal timing (e.g. After Breakfast)"
                value={newMedTimingNote}
                onChange={(e) => setNewMedTimingNote(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-87)] outline-none focus:border-[var(--primary)]"
              />
              <div className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={newMedStock}
                  onChange={(e) => setNewMedStock(Number(e.target.value))}
                  aria-label="Initial stock count"
                  className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-87)] outline-none focus:border-[var(--primary)]"
                />
                <span className="text-xs text-[var(--text-60)]">tablets in stock</span>
                <button
                  type="submit"
                  className="ml-auto cursor-pointer rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Save to Supabase
                </button>
              </div>
            </form>
          )}

          {/* Inventory Filter Bar */}
          {medications.length > 0 && (
            <div
              className="mb-3 flex flex-wrap items-center gap-2"
              role="group"
              aria-label={cg.filterLabel}
            >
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
                  onClick={() => setFilter(item.id)}
                  aria-pressed={filter === item.id}
                  className={`min-h-[36px] cursor-pointer rounded-lg border px-3 py-1 text-xs font-semibold transition-colors duration-200 ${
                    filter === item.id
                      ? 'border-[var(--primary)] bg-[var(--primary-strong)] text-[var(--primary-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* State 1: Empty Inventory */}
          {medications.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-8 text-center">
              <p className="text-base font-bold text-[var(--text-87)]">
                {cg.emptyTitle}
              </p>
              <p className="mt-1 max-w-sm text-sm text-[var(--text-60)]">
                {cg.emptyBody}
              </p>
              <button
                type="button"
                onClick={onResetSchedule}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:opacity-95"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {cg.loadSampleSchedule}
              </button>
            </div>
          ) : filteredMeds.length === 0 ? (
            /* State 2: Filter Returned No Matches */
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-8 text-center">
              <p className="text-base font-bold text-[var(--text-87)]">
                {cg.noMatchTitle}
              </p>
              <p className="mt-1 text-sm text-[var(--text-60)]">{cg.noMatchBody}</p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
              >
                {cg.showAllMeds}
              </button>
            </div>
          ) : (
            /* State 3: Populated Table */
            <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-60)]">
                    <th scope="col" className="px-4 py-3">
                      {cg.table.medication}
                    </th>
                    <th scope="col" className="px-3 py-3">
                      {cg.table.schedule}
                    </th>
                    <th scope="col" className="px-3 py-3">
                      {cg.table.visualCue}
                    </th>
                    <th scope="col" className="px-3 py-3">
                      {cg.table.stockLeft}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {cg.table.status}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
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
                      <tr
                        key={med.id}
                        className="transition-colors duration-150 hover:bg-[var(--bg-hover)]"
                      >
                        <td className="max-w-[190px] px-4 py-3.5">
                          <p
                            className="truncate font-semibold text-[var(--text-87)]"
                            title={med.name}
                          >
                            {med.name}
                          </p>
                          <p
                            className="truncate text-xs text-[var(--text-60)]"
                            title={`${medLoc.dosage} • ${medLoc.timingNote}`}
                          >
                            {medLoc.dosage} • {medLoc.timingNote}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-87)]">
                          {med.scheduledTime}
                        </td>
                        <td className="max-w-[160px] px-3 py-3.5">
                          <div className="flex items-center gap-2">
                            <PillGlyph
                              shape={med.pillCue.shape}
                              swatchHex={med.pillCue.swatchHex}
                              size="sm"
                            />
                            <span
                              className="line-clamp-2 text-xs leading-snug text-[var(--text-60)]"
                              title={medLoc.pillLabel}
                            >
                              {medLoc.pillLabel}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          {isOutOfStock ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                {cg.outOfStockBadge}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRefillStock(med.id)}
                                title={cg.refillTitle}
                                className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                              >
                                <PackagePlus className="h-3 w-3" aria-hidden="true" />
                                {cg.refillButton}
                              </button>
                            </div>
                          ) : isLowStock ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--warning)] bg-[var(--warning-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--warning-ink)]">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                {cg.lowStockBadge(med.stockLeft)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRefillStock(med.id)}
                                title={cg.refillTitle}
                                className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                              >
                                <PackagePlus className="h-3 w-3" aria-hidden="true" />
                                {cg.refillButton}
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-87)]">
                              {cg.tabsCount(med.stockLeft)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {renderStatusBadge(med)}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMedId(med.id);
                                setNewMedName(med.name);
                                setNewMedDosage(med.dosage);
                                setNewMedTime(med.scheduledTime);
                                setNewMedTimingNote(med.timingNote);
                                setNewMedStock(med.stockLeft);
                                setShowAddMed(true);
                              }}
                              aria-label={`Edit ${med.name}`}
                              className="inline-flex min-h-[28px] cursor-pointer items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMedication(med.id)}
                              aria-label={`Delete ${med.name}`}
                              className="inline-flex min-h-[28px] cursor-pointer items-center rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-400 hover:bg-red-500/20"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom Panel — Escalation & Alert Log */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 lg:col-span-12">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal
                className="h-4 w-4 text-[var(--jeans-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
                {cg.logTitle}
              </h2>
            </div>
            <span className="font-mono text-xs text-[var(--text-60)]">
              {cg.liveStreamEvents(logs.length)}
            </span>
          </div>

          {(simulateMiss || escalationStatus) && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-4 rounded-xl border border-[var(--error)] bg-[var(--error-subtle)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquareWarning
                    className="h-5 w-5 text-[var(--error-ink)]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-bold text-[var(--error-ink)]">
                    {cg.escalationCardTitle}
                  </span>
                </div>
                <span className="rounded-md bg-[var(--error)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-on-solid)]">
                  {escalationStatus?.mode === 'live' && escalationStatus.delivered
                    ? 'SENT'
                    : escalationStatus?.mode === 'sandbox'
                    ? 'SANDBOX'
                    : cg.dispatchedSimulated}
                </span>
              </div>
              <p className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3 font-mono text-xs leading-relaxed text-[var(--text-87)]">
                {escalationStatus?.previewMessage ||
                  cg.escalationSmsBody(
                    patientProfile.patientId,
                    patientProfile.patientName
                  )}
              </p>
            </div>
          )}

          {/* Terminal Log Feed */}
          <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-3.5 font-mono text-xs">
            {logs.length === 0 ? (
              <p className="py-4 text-center text-[var(--text-60)]">
                {cg.emptyLogText}
              </p>
            ) : (
              <ul className="space-y-2">
                {logs.map((entry) => {
                  const dotColor =
                    entry.severity === 'success'
                      ? 'var(--success-ink)'
                      : entry.severity === 'warning'
                      ? 'var(--warning-ink)'
                      : entry.severity === 'error'
                      ? 'var(--error-ink)'
                      : 'var(--primary-ink)';
                  return (
                    <li key={entry.id} className="flex items-start gap-2.5 leading-relaxed">
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                      <span className="shrink-0 tabular-nums text-[var(--text-60)]">
                        [{entry.timestamp}]
                      </span>
                      <span className="break-words text-[var(--text-87)]">
                        {s.formatLog(entry.messageKey, entry.params)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
