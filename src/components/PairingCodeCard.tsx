'use client';

import { useState } from 'react';
import { Check, Copy, KeyRound, Loader2 } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import {
  syncPatientProfileToSupabase,
  type PatientProfile,
} from '@/lib/patientProfile';

function generateSixDigitCode(): string {
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

interface PairingCodeCardProps {
  patientProfile: PatientProfile;
}

export function PairingCodeCard({ patientProfile }: PairingCodeCardProps) {
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-87)]">
              Pair Elderly Device
            </h2>
            <p className="text-xs text-[var(--text-60)]">
              Generate a one-time 6-digit code for the elderly phone (valid 15 min).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          Generate One-Time Code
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
            aria-label={copied ? 'Pairing code copied' : 'Copy pairing code'}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-1.5 text-xs font-medium text-[var(--text-87)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-400">{error}</p>
      )}
    </section>
  );
}
