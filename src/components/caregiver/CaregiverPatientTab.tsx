'use client';

import { useState } from 'react';
import { AlertTriangle, RotateCcw, Trash2, User } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';
import type { PatientProfile } from '@/lib/patientProfile';
import { PairingCodeCard } from '../PairingCodeCard';

interface CaregiverPatientTabProps {
  language: LanguageCode;
  patientProfile: PatientProfile;
  medCount: number;
  onUpdatePatientProfile: (profile: PatientProfile) => void;
  onResetSchedule: () => void;
  onClearSchedule: () => void;
}

function PatientProfileForm({
  language,
  patientProfile,
  onUpdatePatientProfile,
}: {
  language: LanguageCode;
  patientProfile: PatientProfile;
  onUpdatePatientProfile: (profile: PatientProfile) => void;
}) {
  const s = APP_I18N[language];
  const cg = s.caregiver;
  const [draftProfile, setDraftProfile] = useState<PatientProfile>(patientProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePatientProfile(draftProfile);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm"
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
          className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90"
        >
          {profileSaved ? cg.profileSaved : cg.saveProfile}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {profileSaved ? cg.profileSaved : ''}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
          {cg.patientNameLabel}
          <input
            id="patient-name-input"
            name="patient_name"
            type="text"
            value={draftProfile.patientName}
            onChange={(e) =>
              setDraftProfile((prev) => ({ ...prev, patientName: e.target.value }))
            }
            required
            className="min-h-[44px] rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
          {cg.patientAgeLabel}
          <input
            id="patient-age-input"
            name="patient_age"
            type="number"
            min={1}
            max={120}
            value={draftProfile.patientAge}
            onChange={(e) =>
              setDraftProfile((prev) => ({ ...prev, patientAge: e.target.value }))
            }
            required
            className="min-h-[44px] rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
          {cg.caretakerNameLabel}
          <input
            id="caretaker-name-input"
            name="caretaker_name"
            type="text"
            value={draftProfile.caretakerName}
            onChange={(e) =>
              setDraftProfile((prev) => ({
                ...prev,
                caretakerName: e.target.value,
              }))
            }
            required
            className="min-h-[44px] rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-60)]">
          {cg.caretakerPhoneLabel}
          <input
            id="caretaker-phone-input"
            name="caretaker_phone"
            type="tel"
            value={draftProfile.caretakerPhone}
            onChange={(e) =>
              setDraftProfile((prev) => ({
                ...prev,
                caretakerPhone: e.target.value,
              }))
            }
            required
            className="min-h-[44px] rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3 font-mono text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          />
        </label>
      </div>
    </form>
  );
}

export function CaregiverPatientTab({
  language,
  patientProfile,
  medCount,
  onUpdatePatientProfile,
  onResetSchedule,
  onClearSchedule,
}: CaregiverPatientTabProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;
  const [confirmClear, setConfirmClear] = useState(false);

  const profileKey = `${patientProfile.patientId}|${patientProfile.patientName}|${patientProfile.patientAge}|${patientProfile.caretakerName}|${patientProfile.caretakerPhone}`;

  return (
    <div className="space-y-6">
      {/* Device Pairing */}
      <PairingCodeCard language={language} patientProfile={patientProfile} />

      {/* Patient & Caretaker Profile Form */}
      <PatientProfileForm
        key={profileKey}
        language={language}
        patientProfile={patientProfile}
        onUpdatePatientProfile={onUpdatePatientProfile}
      />

      {/* Danger Zone */}
      <div className="rounded-2xl border border-[var(--error)]/40 bg-[var(--error-subtle)]/40 p-5">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle
            className="h-4 w-4 text-[var(--error-ink)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-[var(--error-ink)]">
            {cg.dangerZoneTitle}
          </h2>
        </div>
        <p className="mb-4 text-xs text-[var(--text-60)]">
          {cg.dangerZoneBody}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetSchedule}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 font-mono text-xs font-semibold text-[var(--text-87)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {s.common.resetDemo}
          </button>
          {medCount > 0 &&
            (confirmClear ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onClearSchedule();
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--error)] px-4 py-2 font-mono text-xs font-bold text-[var(--error-on-solid)] hover:opacity-90"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {cg.confirmClearAll}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                >
                  {cg.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--error)] bg-[var(--error-subtle)] px-4 py-2 font-mono text-xs font-bold text-[var(--error-ink)] transition-opacity hover:opacity-90"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {s.common.clear} {cg.clearSchedule}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
