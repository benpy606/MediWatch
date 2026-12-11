'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';

export interface ElderPairingData {
  patientId: string;
  caregiverId: string;
  deviceToken: string;
  deviceId: string;
  pairedAt: string;
}

export const ELDER_PAIRING_STORAGE_KEY = 'mediwatch_elder_pairing';

interface ElderPairingScreenProps {
  onBack: () => void;
  onPaired: (data: ElderPairingData) => void;
}

export function ElderPairingScreen({
  onBack,
  onPaired,
}: ElderPairingScreenProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const verifyCode = async (code: string) => {
    setStatus('verifying');
    setErrorMessage(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus('error');
      setErrorMessage('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }

    try {
      const deviceName =
        typeof navigator !== 'undefined' && navigator.platform
          ? `Elder (${navigator.platform})`
          : 'Elder Device';

      const { data, error } = await supabase.rpc('verify_and_pair_device', {
        p_code: code,
        p_device_name: deviceName,
      });

      if (error) {
        setStatus('error');
        setErrorMessage(`Could not verify pairing code: ${error.message}`);
        return;
      }

      const result = data as {
        ok?: boolean;
        error?: string;
        caregiver_id?: string;
        patient_id?: string;
        device_token?: string;
        device_id?: string;
      } | null;

      if (!result?.ok || !result.caregiver_id || !result.patient_id || !result.device_token || !result.device_id) {
        setStatus('error');
        setErrorMessage(result?.error || 'Invalid or expired pairing code. Please try again.');
        return;
      }

      const pairingData: ElderPairingData = {
        patientId: result.patient_id,
        caregiverId: result.caregiver_id,
        deviceToken: result.device_token,
        deviceId: result.device_id,
        pairedAt: new Date().toISOString(),
      };

      localStorage.setItem(ELDER_PAIRING_STORAGE_KEY, JSON.stringify(pairingData));
      setStatus('success');

      setTimeout(() => {
        onPaired(pairingData);
      }, 700);
    } catch {
      setStatus('error');
      setErrorMessage('Could not verify pairing code. Please try again.');
    }
  };

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/[^0-9]/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setStatus('idle');
      setErrorMessage(null);
      return;
    }

    const next = [...digits];
    next[index] = cleaned.slice(-1);
    setDigits(next);
    setStatus('idle');
    setErrorMessage(null);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullCode = next.join('');
    if (fullCode.length === 6 && !next.includes('')) {
      void verifyCode(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, 6);

    if (!pasted) return;

    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);

    if (pasted.length === 6) {
      void verifyCode(pasted);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-87)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 shadow-sm sm:p-8">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back to mode selection"
          className="mb-6 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[var(--text-60)] transition-colors hover:text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-300 ${
              status === 'success'
                ? 'scale-110 border-[var(--success)] bg-[var(--success-subtle)] text-[var(--success-ink)]'
                : 'border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]'
            }`}
          >
            {status === 'success' ? (
              <CheckCircle2 className="h-7 w-7 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
            ) : status === 'verifying' ? (
              <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <KeyRound className="h-7 w-7" aria-hidden="true" />
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Enter Pairing Code</h1>
          <p className="mt-1.5 text-sm text-[var(--text-60)]">
            Type the 6-digit code from your caretaker&apos;s screen.
          </p>
        </div>

        <div
          role="group"
          aria-label="6-digit pairing code"
          className={`mt-8 flex justify-center gap-2 sm:gap-3 ${
            status === 'error' ? 'animate-[shake_0.35s_ease-in-out] motion-reduce:animate-none' : ''
          }`}
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              id={`pairing-digit-${index + 1}`}
              name={`pairing_digit_${index + 1}`}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              disabled={status === 'verifying' || status === 'success'}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onFocus={(e) => e.target.select()}
              onPaste={handlePaste}
              aria-label={`Pairing code digit ${index + 1} of 6`}
              aria-invalid={status === 'error'}
              aria-describedby={errorMessage ? 'pairing-error' : undefined}
              className={`h-14 w-11 rounded-xl border bg-[var(--bg-sunken)] text-center font-mono text-2xl font-bold uppercase transition-all duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)] focus-visible:ring-offset-2 sm:h-16 sm:w-12 ${
                digit
                  ? 'scale-105 border-[var(--primary)] text-[var(--text-87)] shadow-sm'
                  : 'border-[var(--border-input)] text-[var(--text-60)]'
              } ${
                status === 'error'
                  ? 'border-[var(--error)] text-[var(--error-ink)]'
                  : status === 'success'
                    ? 'border-[var(--success)] text-[var(--success-ink)]'
                    : ''
              }`}
            />
          ))}
        </div>

        {errorMessage && (
          <p id="pairing-error" role="alert" className="mt-4 text-center text-xs font-semibold text-[var(--error-ink)]">
            {errorMessage}
          </p>
        )}

        {status === 'success' && (
          <p role="status" aria-live="polite" className="mt-4 text-center text-xs font-semibold text-[var(--success-ink)]">
            Paired! Opening Elderly Mode...
          </p>
        )}
      </div>
    </main>
  );
}
