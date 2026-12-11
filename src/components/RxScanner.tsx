'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileText,
  Loader2,
  Pill,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import { VisualTimePicker } from './VisualTimePicker';
import { APP_I18N } from '@/lib/i18n';
import { parseRxText } from '@/lib/rxParser';
import {
  RX_PRESETS,
  type LanguageCode,
  type Medication,
  type RxPreset,
} from '@/lib/mockMeds';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface RxOcrResult {
  medications: Medication[];
  rawFields: {
    name: string;
    dosage: string;
    timing: string;
    visualCue: string;
  };
  source?: 'tesseract-local' | 'mock-fallback';
}

interface RxScannerProps {
  language: LanguageCode;
  activePresetId: string | null;
  uploadedFileName: string | null;
  isScanning: boolean;
  onSelectPreset: (preset: RxPreset) => void;
  onFileSelected: (fileName: string) => void;
  onClearScan: () => void;
  onApplyMedications?: (medications: Medication[], sourceLabel: string) => void;
  headingLevel?: 'h2' | 'h3';
}

export function RxScanner({
  language,
  activePresetId,
  uploadedFileName,
  isScanning,
  onSelectPreset,
  onFileSelected,
  onClearScan,
  onApplyMedications,
  headingLevel = 'h2',
}: RxScannerProps) {
  const HeadingTag = headingLevel;
  const s = APP_I18N[language];
  const sc = s.scanner;

  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<RxOcrResult | null>(null);
  const [ocrFileName, setOcrFileName] = useState<string | null>(null);
  const [isApplied, setIsApplied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const scanning = isScanning || isOcrLoading;

  const activePreset = RX_PRESETS.find((p) => p.id === activePresetId) ?? null;

  const getPresetLabel = (preset: RxPreset) =>
    preset.id === 'cardiac' ? sc.presetCardiac : sc.presetFever;

  const getPresetSummary = (preset: RxPreset) =>
    preset.id === 'cardiac' ? sc.presetCardiacSummary : sc.presetFeverSummary;

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setValidationError(sc.invalidFileError(file.name));
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setValidationError(sc.fileTooLargeError);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setValidationError(null);
    setIsApplied(false);
    setOcrResult(null);
    setOcrFileName(file.name);
    setIsOcrLoading(true);
    onFileSelected(file.name);
    if (inputRef.current) inputRef.current.value = '';

    try {
      const {
        data: { text },
      } = await Tesseract.recognize(file, 'eng');
      const { medications } = parseRxText(text);
      if (medications.length === 0) {
        setValidationError(
          'No structured medicine lines (e.g. 1-0-1, BD, OD, SOS) detected. Try a clearer image or use a Demo Preset below.'
        );
        return;
      }
      const first = medications[0];
      setOcrResult({
        medications,
        rawFields: {
          name: first.name,
          dosage: first.dosage,
          timing: first.timingNote,
          visualCue: first.pillCue.label,
        },
        source: 'tesseract-local',
      });
    } catch {
      setValidationError('Unable to run local OCR on this image. Please try again.');
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handleApplySchedule = () => {
    const medsToApply = ocrResult?.medications ?? activePreset?.medications;
    if (!medsToApply) return;
    const label = ocrResult
      ? ocrFileName ?? 'Scanned Rx'
      : activePreset?.label ?? 'Prescription Preset';
    if (onApplyMedications) {
      onApplyMedications(medsToApply, label);
    }
    setIsApplied(true);
  };

  const handleClear = () => {
    setOcrResult(null);
    setOcrFileName(null);
    setIsApplied(false);
    setValidationError(null);
    onClearScan();
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <HeadingTag className="text-base font-bold tracking-tight text-[var(--text-87)]">
            {sc.title}
          </HeadingTag>
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--jeans-ink)]">
            {scanning ? sc.parsingBadge : sc.ocrReady}
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-60)]">{sc.subtitle}</p>

        {/* Dropzone */}
        <label
          htmlFor="rx-file-input"
          onDragOver={(e) => {
            e.preventDefault();
            if (!scanning) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!scanning) void handleFiles(e.dataTransfer.files);
          }}
          className={`mt-4 flex min-h-[148px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors duration-200 focus-within:ring-2 focus-within:ring-[var(--primary-ink)] focus-within:ring-offset-2 ${
            scanning
              ? 'cursor-wait border-[var(--primary)] bg-[var(--primary-subtle)]'
              : isDragging
              ? 'cursor-pointer border-[var(--primary)] bg-[var(--primary-subtle)]'
              : validationError
              ? 'cursor-pointer border-[var(--error)] bg-[var(--error-subtle)]'
              : 'cursor-pointer border-[var(--border-input)] bg-[var(--bg-sunken)] hover:border-[var(--primary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          <input
            ref={inputRef}
            id="rx-file-input"
            name="rx_file"
            type="file"
            accept="image/*"
            disabled={scanning}
            className="sr-only"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <span
            className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--primary-ink)]"
            aria-hidden="true"
          >
            {scanning ? (
              <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />
            ) : (
              <UploadCloud className="h-5 w-5" />
            )}
          </span>
          <span className="text-sm font-semibold text-[var(--text-87)]">
            {scanning ? sc.parsingPrompt : sc.dropPrompt}
          </span>
          <span className="mt-1 text-xs text-[var(--text-60)]">{sc.dropHint}</span>
        </label>

        {/* File Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="mt-3 flex items-start justify-between gap-2 rounded-xl border border-[var(--error)] bg-[var(--error-subtle)] p-3 text-xs"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--error-ink)]"
                aria-hidden="true"
              />
              <span className="leading-relaxed text-[var(--error-ink)]">
                {validationError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              aria-label={s.common.dismiss}
              className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--error-ink)] hover:bg-[var(--error-strong)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {scanning && (
          <div
            aria-busy="true"
            aria-label={sc.parsingPrompt}
            className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
          >
            <div className="h-4 w-2/3 rounded skeleton-shimmer motion-reduce:animate-none" />
            <div className="h-3 w-4/5 rounded skeleton-shimmer motion-reduce:animate-none" />
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-24 rounded-md skeleton-shimmer motion-reduce:animate-none" />
              <div className="h-6 w-24 rounded-md skeleton-shimmer motion-reduce:animate-none" />
            </div>
          </div>
        )}

        {/* Active Preset / File Feedback */}
        {!scanning && (activePreset || uploadedFileName || ocrResult) && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText
                  className="h-4 w-4 shrink-0 text-[var(--primary-ink)]"
                  aria-hidden="true"
                />
                <p
                  className="truncate text-sm font-semibold text-[var(--text-87)]"
                  title={
                    activePreset
                      ? activePreset.doctorName
                      : ocrFileName ?? uploadedFileName ?? undefined
                  }
                >
                  {activePreset
                    ? activePreset.doctorName
                    : ocrFileName ?? uploadedFileName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--success-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--success-ink)]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {activePreset || ocrResult ? sc.parsedBadge : sc.stagedBadge}
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label={s.common.clear}
                  title={s.common.clear}
                  className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-1 text-xs text-[var(--text-60)]">
              {activePreset
                ? `${activePreset.hospital} • ${getPresetSummary(activePreset)}`
                : ocrResult
                ? sc.extractedCount(
                    ocrResult.medications.length,
                    ocrResult.source === 'tesseract-local' ? 'Local Tesseract OCR' : 'OCR Preview'
                  )
                : sc.stagedNote}
            </p>

            {ocrResult && (
              <div className="mt-3 space-y-3">
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {ocrResult.medications.map((med, idx) => (
                    <div
                      key={med.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-60)]">
                          #{idx + 1} · {med.pillCue.label}
                        </span>
                        {ocrResult.medications.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setOcrResult((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      medications: prev.medications.filter(
                                        (m) => m.id !== med.id
                                      ),
                                    }
                                  : prev
                              )
                            }
                            aria-label={sc.removeItemAria(med.name)}
                            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-[var(--text-60)] hover:bg-[var(--error-subtle)] hover:text-[var(--error-ink)]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          id={`ocr-med-name-${med.id}`}
                          name={`ocr_med_name_${idx}`}
                          type="text"
                          value={med.name}
                          onChange={(e) =>
                            setOcrResult((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    medications: prev.medications.map((m) =>
                                      m.id === med.id ? { ...m, name: e.target.value } : m
                                    ),
                                  }
                                : prev
                            )
                          }
                          placeholder={sc.medNamePlaceholder}
                          aria-label={sc.medNamePlaceholder}
                          className="min-h-[44px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-panel)] px-2.5 py-2 text-xs font-semibold text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                        />
                        <input
                          id={`ocr-med-dosage-${med.id}`}
                          name={`ocr_med_dosage_${idx}`}
                          type="text"
                          value={med.dosage}
                          onChange={(e) =>
                            setOcrResult((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    medications: prev.medications.map((m) =>
                                      m.id === med.id ? { ...m, dosage: e.target.value } : m
                                    ),
                                  }
                                : prev
                            )
                          }
                          placeholder={sc.dosagePlaceholder}
                          aria-label={sc.dosagePlaceholder}
                          className="min-h-[44px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-panel)] px-2.5 py-2 text-xs font-medium text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          id={`ocr-med-timing-${med.id}`}
                          name={`ocr_med_timing_${idx}`}
                          type="text"
                          value={med.timingNote}
                          onChange={(e) =>
                            setOcrResult((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    medications: prev.medications.map((m) =>
                                      m.id === med.id
                                        ? { ...m, timingNote: e.target.value }
                                        : m
                                    ),
                                  }
                                : prev
                            )
                          }
                          placeholder={sc.timingPlaceholder}
                          aria-label={sc.timingPlaceholder}
                          className="min-h-[44px] w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-panel)] px-2.5 py-2 text-xs font-medium text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
                        />
                        <VisualTimePicker
                          language={language}
                          ariaLabel={`${sc.timePicker.ariaLabel} (${med.name})`}
                          value={med.scheduledTime}
                          onChange={(nextTime) =>
                            setOcrResult((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    medications: prev.medications.map((m) =>
                                      m.id === med.id
                                        ? { ...m, scheduledTime: nextTime }
                                        : m
                                    ),
                                  }
                                : prev
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleApplySchedule}
                  disabled={isApplied}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                    isApplied
                      ? 'cursor-default border border-[var(--success)] bg-[var(--success-subtle)] text-[var(--success-ink)]'
                      : 'cursor-pointer bg-[var(--primary)] text-[var(--primary-on-solid)] hover:opacity-95'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isApplied ? sc.appliedSchedule : sc.applySchedule}
                  </span>
                </button>
              </div>
            )}

            {activePreset && (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {activePreset.medications.map((med) => {
                    const tagColor =
                      med.pillCue.highlightTag === 'bk'
                        ? 'var(--highlight-bk)'
                        : med.pillCue.highlightTag === 'ck'
                        ? 'var(--highlight-ck)'
                        : 'var(--highlight-sk)';
                    return (
                      <span
                        key={med.id}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1 font-mono text-[11px] font-medium text-[var(--text-87)]"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: tagColor }}
                          aria-hidden="true"
                        />
                        <Pill className="h-3 w-3 shrink-0 text-[var(--text-60)]" aria-hidden="true" />
                        <span className="truncate">{med.name}</span>
                        <span className="text-[10px] text-[var(--text-60)]">
                          ({med.scheduledTime})
                        </span>
                      </span>
                    );
                  })}
                </div>

                {onApplyMedications && (
                  <button
                    type="button"
                    onClick={handleApplySchedule}
                    disabled={isApplied}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                      isApplied
                        ? 'cursor-default border border-[var(--success)] bg-[var(--success-subtle)] text-[var(--success-ink)]'
                        : 'cursor-pointer bg-[var(--text-87)] text-[var(--bg-canvas)] hover:opacity-90'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isApplied ? sc.appliedSchedule : sc.applySchedule}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* One-Click Demo Presets */}
      <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-60)]">
          {sc.quickPresetsLabel}
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {RX_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={scanning}
                onClick={() => {
                  setValidationError(null);
                  setIsApplied(false);
                  setOcrResult(null);
                  onSelectPreset(preset);
                }}
                aria-pressed={isSelected}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors duration-200 ${
                  scanning
                    ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-[var(--text-38)]'
                    : isSelected
                    ? 'cursor-pointer border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-on-solid)]'
                    : 'cursor-pointer border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getPresetLabel(preset)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
