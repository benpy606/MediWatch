'use client';

import { AlertTriangle, CheckCircle2, Clock, Lock, XCircle } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';

interface MedStatusBadgeProps {
  med: Medication;
  language: LanguageCode;
  simulateMiss: boolean;
}

export function MedStatusBadge({
  med,
  language,
  simulateMiss,
}: MedStatusBadgeProps) {
  const s = APP_I18N[language];

  if (simulateMiss && med.status === 'DUE') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error-border)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        {s.status.MISSED}
      </span>
    );
  }

  switch (med.status) {
    case 'TAKEN':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--success-border)] bg-[var(--success-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--success-ink)]">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          {s.status.TAKEN}
        </span>
      );
    case 'OVERDUE':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error-border)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {s.status.OVERDUE}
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
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--warning-border)] bg-[var(--warning-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--warning-ink)]">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {s.status.SNOOZED}
        </span>
      );
    case 'NOT_TAKEN':
    case 'MISSED':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--error-border)] bg-[var(--error-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--error-ink)]">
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
}
