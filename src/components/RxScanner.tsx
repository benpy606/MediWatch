'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileText,
  Loader2,
  Pill,
  UploadCloud,
  X,
} from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import { RX_PRESETS, type LanguageCode, type RxPreset } from '@/lib/mockMeds';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface RxScannerProps {
  language: LanguageCode;
  activePresetId: string | null;
  uploadedFileName: string | null;
  isScanning: boolean;
  onSelectPreset: (preset: RxPreset) => void;
  onFileSelected: (fileName: string) => void;
  onClearScan: () => void;
}

export function RxScanner({
  language,
  activePresetId,
  uploadedFileName,
  isScanning,
  onSelectPreset,
  onFileSelected,
  onClearScan,
}: RxScannerProps) {
  const s = APP_I18N[language];
  const sc = s.scanner;

  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activePreset = RX_PRESETS.find((p) => p.id === activePresetId) ?? null;

  const getPresetLabel = (preset: RxPreset) =>
    preset.id === 'cardiac' ? sc.presetCardiac : sc.presetFever;

  const getPresetSummary = (preset: RxPreset) =>
    preset.id === 'cardiac' ? sc.presetCardiacSummary : sc.presetFeverSummary;

  const handleFiles = (files: FileList | null) => {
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
    onFileSelected(file.name);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
            {sc.title}
          </h2>
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--jeans-ink)]">
            {isScanning ? sc.parsingBadge : sc.ocrReady}
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-60)]">{sc.subtitle}</p>

        {/* Dropzone */}
        {/* TODO: BRANCH_FEATURE feat/rx-ocr */}
        <label
          htmlFor="rx-file-input"
          onDragOver={(e) => {
            e.preventDefault();
            if (!isScanning) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!isScanning) handleFiles(e.dataTransfer.files);
          }}
          className={`mt-4 flex min-h-[148px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors duration-200 ${
            isScanning
              ? 'cursor-wait border-[var(--primary)] bg-[var(--primary-subtle)]'
              : isDragging
              ? 'cursor-pointer border-[var(--primary)] bg-[var(--primary-subtle)]'
              : validationError
              ? 'cursor-pointer border-[var(--error)] bg-[var(--error-subtle)]'
              : 'cursor-pointer border-[var(--border-subtle)] bg-[var(--bg-sunken)] hover:border-[var(--primary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          <input
            ref={inputRef}
            id="rx-file-input"
            type="file"
            accept="image/*"
            capture="environment"
            disabled={isScanning}
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <span
            className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--primary-ink)]"
            aria-hidden="true"
          >
            {isScanning ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <UploadCloud className="h-5 w-5" />
            )}
          </span>
          <span className="text-sm font-semibold text-[var(--text-87)]">
            {isScanning ? sc.parsingPrompt : sc.dropPrompt}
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
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--error-ink)] hover:bg-[var(--error-strong)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isScanning && (
          <div
            aria-busy="true"
            aria-label={sc.parsingPrompt}
            className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
          >
            <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--bg-hover)]" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--bg-hover)]" />
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-24 animate-pulse rounded-md bg-[var(--bg-hover)]" />
              <div className="h-6 w-24 animate-pulse rounded-md bg-[var(--bg-hover)]" />
            </div>
          </div>
        )}

        {/* Active Preset / File Feedback */}
        {!isScanning && (activePreset || uploadedFileName) && (
          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText
                  className="h-4 w-4 shrink-0 text-[var(--primary-ink)]"
                  aria-hidden="true"
                />
                <p
                  className="truncate text-sm font-semibold text-[var(--text-87)]"
                  title={
                    activePreset ? activePreset.doctorName : uploadedFileName ?? undefined
                  }
                >
                  {activePreset ? activePreset.doctorName : uploadedFileName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--success-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--success-ink)]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {activePreset ? sc.parsedBadge : sc.stagedBadge}
                </span>
                <button
                  type="button"
                  onClick={onClearScan}
                  aria-label={s.common.clear}
                  title={s.common.clear}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--text-60)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-87)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-1 text-xs text-[var(--text-60)]">
              {activePreset
                ? `${activePreset.hospital} • ${getPresetSummary(activePreset)}`
                : sc.stagedNote}
            </p>

            {activePreset && (
              <div className="mt-3 flex flex-wrap gap-1.5">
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
                    </span>
                  );
                })}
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
                disabled={isScanning}
                onClick={() => {
                  setValidationError(null);
                  onSelectPreset(preset);
                }}
                aria-pressed={isSelected}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors duration-200 ${
                  isScanning
                    ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-[var(--text-38)]'
                    : isSelected
                    ? 'cursor-pointer border-[var(--primary)] bg-[var(--primary)] text-white'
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
