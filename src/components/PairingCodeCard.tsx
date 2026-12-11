'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Loader2, Smartphone, Trash2 } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';
import { getSupabaseClient } from '@/lib/supabase';
import {
  syncPatientProfileToSupabase,
  type PatientProfile,
} from '@/lib/patientProfile';
import {
  fetchPairedDevices,
  revokePairedDevice,
  type PairedDevice,
} from '@/lib/syncService';

function generateSixDigitCode(): string {
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

interface PairingCodeCardProps {
  language: LanguageCode;
  patientProfile: PatientProfile;
}

export function PairingCodeCard({ language, patientProfile }: PairingCodeCardProps) {
  const s = APP_I18N[language];
  const p = s.caregiver.pairing;
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<PairedDevice[]>([]);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const list = await fetchPairedDevices(user.id);
    setDevices(list);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user || !active) return;
      return fetchPairedDevices(user.id).then((list) => {
        if (active) setDevices(list);
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRevoke = async (deviceId: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setRevokingId(deviceId);
    const ok = await revokePairedDevice(user.id, deviceId);
    if (ok) {
      setDevices((prev) => prev.filter((d) => d.id !== deviceId));
    }
    setRevokingId(null);
  };

  const handleGenerate = async () => {
    setError(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError('You must be signed in to generate a pairing code.');
        return;
      }

      await syncPatientProfileToSupabase(patientProfile);

      // Invalidate any previous unused codes for this caregiver/patient
      await supabase
        .from('pairing_codes')
        .update({ is_used: true })
        .eq('caregiver_id', user.id)
        .eq('patient_id', patientProfile.patientId)
        .eq('is_used', false);

      const newCode = generateSixDigitCode();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      const { error: insertError } = await supabase.from('pairing_codes').insert({
        code: newCode,
        caregiver_id: user.id,
        patient_id: patientProfile.patientId,
        is_used: false,
        expires_at: expiresAt,
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setCode(newCode);
      setCopied(false);
    } catch {
      setError('Could not generate pairing code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-87)]">
              {p.title}
            </h2>
            <p className="text-xs text-[var(--text-60)]">
              {p.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)] focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {p.generateButton}
        </button>
      </div>

      {code && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-4 py-3">
          <div className="font-mono text-2xl font-bold tracking-[0.35em] text-[var(--text-87)]">
            {code}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? p.copiedAria : p.copyAria}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-medium text-[var(--text-87)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--success-ink)]" aria-hidden="true" />
                {p.copied}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {p.copy}
              </>
            )}
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? p.copiedAria : p.generatedAnnouncement(code)}
          </span>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs font-semibold text-[var(--error-ink)]">{error}</p>
      )}

      {devices.length > 0 && (
        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
            {p.pairedDevicesTitle(devices.length)}
          </p>
          <div className="space-y-2">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-3 py-2"
              >
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-4 w-4 text-[var(--primary-ink)]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-87)]">
                      {device.deviceName}
                    </p>
                    <p className="text-[11px] text-[var(--text-60)]">
                      {p.pairedDate(new Date(device.pairedAt).toLocaleDateString())}
                    </p>
                  </div>
                </div>
                {confirmRevokeId === device.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmRevokeId(null);
                        void handleRevoke(device.id);
                      }}
                      disabled={revokingId === device.id}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg bg-[var(--error)] px-3 py-1.5 text-xs font-bold text-[var(--error-on-solid)] hover:opacity-90 disabled:opacity-50"
                    >
                      {revokingId === device.id ? p.revoking : s.caregiver.confirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRevokeId(null)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-60)] hover:bg-[var(--bg-hover)]"
                    >
                      {s.caregiver.cancel}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRevokeId(device.id)}
                    disabled={revokingId === device.id}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--error)] bg-[var(--error-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--error-ink)] hover:bg-[var(--error-strong)] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {revokingId === device.id ? p.revoking : p.revoke}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
