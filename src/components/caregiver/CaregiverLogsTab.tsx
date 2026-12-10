'use client';

import { Terminal } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { AdherenceLogEntry, LanguageCode } from '@/lib/mockMeds';

interface CaregiverLogsTabProps {
  language: LanguageCode;
  logs: AdherenceLogEntry[];
}

export function CaregiverLogsTab({ language, logs }: CaregiverLogsTabProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[var(--jeans-ink)]" aria-hidden="true" />
          <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
            {cg.logTitle}
          </h2>
        </div>
        <span className="font-mono text-xs text-[var(--text-60)]">
          {cg.liveStreamEvents(logs.length)}
        </span>
      </div>

      <div className="max-h-[460px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-4 font-mono text-xs">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-[var(--text-60)]">
            {cg.emptyLogText}
          </p>
        ) : (
          <ul className="space-y-2.5">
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
                <li
                  key={entry.id}
                  className="flex items-start gap-2.5 leading-relaxed"
                >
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
  );
}
