'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  LayoutDashboard,
  MapPin,
  MessageSquareWarning,
  Pill,
  Terminal,
  UserCog,
  X,
} from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { PatientProfile } from '@/lib/patientProfile';
import type {
  AdherenceLogEntry,
  LanguageCode,
  Medication,
  RxPreset,
} from '@/lib/mockMeds';
import { RxScanner } from './RxScanner';
import { CaregiverLogsTab } from './caregiver/CaregiverLogsTab';
import {
  CaregiverMedicationsTab,
  type InventoryFilter,
} from './caregiver/CaregiverMedicationsTab';
import { CaregiverOverviewTab } from './caregiver/CaregiverOverviewTab';
import { CaregiverPatientTab } from './caregiver/CaregiverPatientTab';

type CaregiverTab = 'overview' | 'medications' | 'patient' | 'logs';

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
  onUpdateStorageLocation: (location: string) => void;
  simulateMiss: boolean;
  escalationStatus?: EscalationStatus | null;
  isScanning: boolean;
  activePresetId: string | null;
  uploadedFileName: string | null;
  onSelectPreset: (preset: RxPreset) => void;
  onApplyMedications: (medications: Medication[], sourceLabel: string) => void;
  onFileSelected: (fileName: string) => void;
  onClearScan: () => void;
  onRefillStock: (medId: string) => void;
  onAddMedication: (med: Medication) => void;
  onDeleteMedication: (medId: string) => void;
  onResetSchedule: () => void;
  onClearSchedule: () => void;
  onClearLogs: () => void;
}

export function CaregiverConsole({
  language,
  medications,
  logs,
  patientProfile,
  onUpdatePatientProfile,
  onUpdateStorageLocation,
  simulateMiss,
  escalationStatus,
  isScanning,
  activePresetId,
  uploadedFileName,
  onSelectPreset,
  onApplyMedications,
  onFileSelected,
  onClearScan,
  onRefillStock,
  onAddMedication,
  onDeleteMedication,
  onResetSchedule,
  onClearSchedule,
  onClearLogs,
}: CaregiverConsoleProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;

  const [activeTab, setActiveTab] = useState<CaregiverTab>('overview');
  const [filter, setFilter] = useState<InventoryFilter>('all');

  // Add/Edit Medication modal state
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('1 Tablet');
  const [medTime, setMedTime] = useState('08:00');
  const [medTimingNote, setMedTimingNote] = useState('After Meal');
  const [medStock, setMedStock] = useState(14);
  const [medPurpose, setMedPurpose] = useState('');
  const [medFoodSafetyRule, setMedFoodSafetyRule] = useState('');
  const [medStorageLocation, setMedStorageLocation] = useState('');

  // Scan Rx modal state
  const [scannerModalOpen, setScannerModalOpen] = useState(false);

  // Compact Medi Box Storage Location editor state
  const resolvedBoxLocation =
    patientProfile.mediBoxLocation?.trim() ||
    medications.find((m) => m.storageLocation?.trim())?.storageLocation?.trim() ||
    'Kitchen Top Shelf';
  const [boxLocationDraft, setBoxLocationDraft] = useState<string | null>(null);
  const [boxLocationSaved, setBoxLocationSaved] = useState(false);

  const boxLocationInput = boxLocationDraft ?? resolvedBoxLocation;

  const handleSaveBoxLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = boxLocationInput.trim();
    if (!cleaned) return;
    onUpdateStorageLocation(cleaned);
    setBoxLocationDraft(null);
    setBoxLocationSaved(true);
    setTimeout(() => setBoxLocationSaved(false), 2000);
  };

  useEffect(() => {
    if (!medModalOpen && !scannerModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (medModalOpen) setMedModalOpen(false);
        if (scannerModalOpen) setScannerModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [medModalOpen, scannerModalOpen]);

  const openAddModal = () => {
    setEditingMedId(null);
    setMedName('');
    setMedDosage('1 Tablet');
    setMedTime('08:00');
    setMedTimingNote('After Meal');
    setMedStock(14);
    setMedPurpose('');
    setMedFoodSafetyRule('');
    setMedStorageLocation(resolvedBoxLocation);
    setMedModalOpen(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingMedId(med.id);
    setMedName(med.name);
    setMedDosage(med.dosage);
    setMedTime(med.scheduledTime);
    setMedTimingNote(med.timingNote);
    setMedStock(med.stockLeft);
    setMedPurpose(med.purpose ?? '');
    setMedFoodSafetyRule(med.foodSafetyRule ?? '');
    setMedStorageLocation(med.storageLocation?.trim() || resolvedBoxLocation);
    setMedModalOpen(true);
  };

  const handleMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = medName.trim();
    if (!trimmed) return;
    const existing = editingMedId
      ? medications.find((m) => m.id === editingMedId)
      : null;

    // Determine initial status from device time
    const timeStr = medTime || '08:00';
    const [hh, mm] = timeStr.split(':').map((n) => parseInt(n, 10));
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const schedMinutes =
      Number.isFinite(hh) && Number.isFinite(mm) ? hh * 60 + mm : nowMinutes;
    const computedStatus =
      schedMinutes > nowMinutes
        ? 'UPCOMING'
        : existing?.status === 'TAKEN' || existing?.status === 'LOCKED'
        ? existing.status
        : 'DUE';

    const med: Medication = {
      id: existing ? existing.id : `med-${Date.now()}`,
      name: trimmed,
      dosage: medDosage.trim() || '1 Tablet',
      timingNote: medTimingNote.trim() || 'After Meal',
      scheduledTime: timeStr,
      pillCue: existing?.pillCue ?? {
        shape: 'oval',
        label: 'White Oval',
        swatchHex: '#f8fafc',
        highlightTag: 'bk',
      },
      stripCode:
        existing?.stripCode ?? `MW-${Math.floor(1000 + Math.random() * 9000)}`,
      stockLeft: Math.max(0, Number.isFinite(medStock) ? Number(medStock) : 10),
      lowStockThreshold: existing?.lowStockThreshold ?? 3,
      status: computedStatus,
      lockedUntil: existing?.lockedUntil,
      purpose: medPurpose.trim() || undefined,
      foodSafetyRule: medFoodSafetyRule.trim() || undefined,
      storageLocation: medStorageLocation.trim() || resolvedBoxLocation,
    };

    onAddMedication(med);
    setMedModalOpen(false);
    setEditingMedId(null);
  };

  const handleGoToMedications = (nextFilter: InventoryFilter = 'all') => {
    setFilter(nextFilter);
    setActiveTab('medications');
  };

  const attentionCount = medications.filter(
    (m) =>
      m.status === 'DUE' ||
      m.status === 'MISSED' ||
      m.status === 'NOT_TAKEN' ||
      m.status === 'SNOOZED' ||
      (simulateMiss && m.status !== 'TAKEN')
  ).length;

  const tabs: Array<{
    id: CaregiverTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'medications',
      label: 'Medications',
      icon: Pill,
      badge: medications.length > 0 ? medications.length : undefined,
    },
    { id: 'patient', label: 'Patient & Pairing', icon: UserCog },
    {
      id: 'logs',
      label: 'Activity Logs',
      icon: Terminal,
      badge: logs.length > 0 ? logs.length : undefined,
    },
  ];

  return (
    <section
      aria-label={s.navbar.caregiverConsole}
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8"
    >
      {/* Compact Patient Context Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-5 py-4 shadow-sm">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
            {cg.monitoredPatient}
          </p>
          <p className="text-lg font-bold text-[var(--text-87)]">
            {patientProfile.patientName
              ? patientProfile.patientName
                  .trim()
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                  .join(' ')
              : '—'}
            , {patientProfile.patientAge || '—'}{' '}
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
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-2.5 py-1 font-mono text-[var(--jeans-ink)]">
            {patientProfile.caretakerPhone || '—'}
          </span>
        </div>
      </div>

      {/* Prominent Escalation Alert Banner */}
      {(simulateMiss || escalationStatus) && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-5 rounded-2xl border border-[var(--error-border)] bg-[var(--error-subtle)] p-4 shadow-sm"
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
          <p className="mt-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3 font-mono text-xs leading-relaxed text-[var(--text-87)]">
            {escalationStatus?.previewMessage ||
              cg.escalationSmsBody(
                patientProfile.patientId,
                patientProfile.patientName
              )}
          </p>
        </div>
      )}

      {/* Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="Caregiver sections"
        className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2 shadow-sm sm:flex sm:flex-wrap"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:flex-initial sm:px-4 ${
                isActive
                  ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                  : 'text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    isActive
                      ? 'bg-black/20 text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-87)]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Compact Medi Box Storage Location Bar (Syncs with MediWatch Engine & Voice Locator) */}
      <form
        onSubmit={handleSaveBoxLocation}
        className="mb-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 shadow-sm"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-60)]">
          <MapPin className="h-4 w-4 shrink-0 text-[var(--primary-ink)]" aria-hidden="true" />
          <label htmlFor="caregiver-medi-box-location" className="whitespace-nowrap">
            Medi Box Location
          </label>
        </div>
        <input
          id="caregiver-medi-box-location"
          type="text"
          value={boxLocationInput}
          onChange={(e) => setBoxLocationDraft(e.target.value)}
          placeholder="e.g. Kitchen Top Shelf"
          className="min-h-[38px] min-w-[180px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-87)] focus:border-[var(--primary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!boxLocationInput.trim() || boxLocationInput.trim() === resolvedBoxLocation}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {boxLocationSaved ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved
            </>
          ) : (
            'Update Location'
          )}
        </button>
      </form>

      {/* Active Tab Content */}
      {activeTab === 'overview' && (
        <CaregiverOverviewTab
          language={language}
          medications={medications}
          simulateMiss={simulateMiss}
          onRefillStock={onRefillStock}
          onOpenAddMed={openAddModal}
          onOpenScanner={() => setScannerModalOpen(true)}
          onGoToMedications={handleGoToMedications}
        />
      )}

      {activeTab === 'medications' && (
        <CaregiverMedicationsTab
          language={language}
          medications={medications}
          filter={filter}
          simulateMiss={simulateMiss}
          onFilterChange={setFilter}
          onOpenAddMed={openAddModal}
          onOpenEditMed={openEditModal}
          onOpenScanner={() => setScannerModalOpen(true)}
          onRefillStock={onRefillStock}
          onDeleteMedication={onDeleteMedication}
          onResetSchedule={onResetSchedule}
        />
      )}

      {activeTab === 'patient' && (
        <CaregiverPatientTab
          language={language}
          patientProfile={patientProfile}
          medCount={medications.length}
          onUpdatePatientProfile={onUpdatePatientProfile}
          onResetSchedule={onResetSchedule}
          onClearSchedule={onClearSchedule}
        />
      )}

      {activeTab === 'logs' && (
        <CaregiverLogsTab
          language={language}
          logs={logs}
          onClearLogs={onClearLogs}
        />
      )}

      {/* Add / Edit Medication Modal */}
      {medModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="med-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMedModalOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="med-modal-title"
                className="text-base font-bold text-[var(--text-87)]"
              >
                {editingMedId ? 'Edit Medication' : 'Add Medication'}
              </h3>
              <button
                type="button"
                onClick={() => setMedModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleMedSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)] sm:col-span-2">
                  Medicine Name
                  <input
                    type="text"
                    required
                    placeholder="e.g. Metformin"
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
                  Dosage
                  <input
                    type="text"
                    placeholder="e.g. 500mg · 1 Tablet"
                    value={medDosage}
                    onChange={(e) => setMedDosage(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
                  Scheduled Time
                  <input
                    type="time"
                    required
                    value={medTime}
                    onChange={(e) => setMedTime(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
                  Meal Timing
                  <input
                    type="text"
                    placeholder="e.g. After Breakfast"
                    value={medTimingNote}
                    onChange={(e) => setMedTimingNote(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
                  Tablets in Stock
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={medStock}
                    onChange={(e) => setMedStock(Number(e.target.value))}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)] sm:col-span-2">
                  {cg.plainPurposeField}
                  <input
                    type="text"
                    placeholder="e.g. Controls blood pressure"
                    value={medPurpose}
                    onChange={(e) => setMedPurpose(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)] sm:col-span-2">
                  {cg.foodSafetyField}
                  <input
                    type="text"
                    placeholder="e.g. Take after breakfast with water"
                    value={medFoodSafetyRule}
                    onChange={(e) => setMedFoodSafetyRule(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)] sm:col-span-2">
                  {cg.storageLocationField}
                  <input
                    type="text"
                    placeholder={resolvedBoxLocation}
                    value={medStorageLocation}
                    onChange={(e) => setMedStorageLocation(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMedModalOpen(false)}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--primary)] px-5 py-2 text-xs font-bold text-[var(--primary-on-solid)] hover:opacity-90"
                >
                  {editingMedId ? 'Save Changes' : 'Add Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scan Rx Modal */}
      {scannerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scanner-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setScannerModalOpen(false);
          }}
        >
          <div className="max-h-[90vh] max-w-2xl w-full mx-4 overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3
                id="scanner-modal-title"
                className="text-base font-bold text-[var(--text-87)]"
              >
                Scan Prescription (Rx)
              </h3>
              <button
                type="button"
                onClick={() => setScannerModalOpen(false)}
                aria-label="Close scanner"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <RxScanner
              language={language}
              activePresetId={activePresetId}
              uploadedFileName={uploadedFileName}
              isScanning={isScanning}
              onSelectPreset={onSelectPreset}
              onApplyMedications={onApplyMedications}
              onFileSelected={onFileSelected}
              onClearScan={onClearScan}
            />
          </div>
        </div>
      )}
    </section>
  );
}
