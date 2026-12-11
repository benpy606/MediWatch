'use client';

import { Terminal, Trash2 } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { AdherenceLogEntry, LanguageCode } from '@/lib/mockMeds';

interface CaregiverLogsTabProps {
  language: LanguageCode;
  logs: AdherenceLogEntry[];
  onClearLogs: () => void;
}

export function CaregiverLogsTab({
  language,
  logs,
  onClearLogs,
}: CaregiverLogsTabProps) {
  const s = APP_I18N[language];
  const cg = s.caregiver;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[var(--jeans-ink)]" aria-hidden="true" />
          <h2 className="text-base font-bold tracking-tight text-[var(--text-87)]">
            {cg.logTitle}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[var(--text-60)]">
            {cg.liveStreamEvents(logs.length)}
          </span>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-87)] transition-colors hover:border-[var(--error)] hover:bg-[var(--error-subtle)] hover:text-[var(--error-ink)]"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{cg.clearLogs}</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[460px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-4 font-mono text-xs">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-[var(--text-60)]">
            {cg.emptyLogText}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {logs.map((entry) => {
              const severityMeta =
                entry.severity === 'success'
                  ? {
                      badge: 'OK',
                      cls: 'border-[var(--success-border)] bg-[var(--success-subtle)] text-[var(--success-ink)]',
                    }
                  : entry.severity === 'warning'
                  ? {
                      badge: 'WARN',
                      cls: 'border-[var(--warning-border)] bg-[var(--warning-subtle)] text-[var(--warning-ink)]',
                    }
                  : entry.severity === 'error'
                  ? {
                      badge: 'ALERT',
                      cls: 'border-[var(--error-border)] bg-[var(--error-subtle)] text-[var(--error-ink)]',
                    }
                  : {
                      badge: 'INFO',
                      cls: 'border-[var(--border-subtle)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]',
                    };
              return (
                <li
                  key={entry.id}
                  className="flex items-start gap-2 leading-relaxed"
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${severityMeta.cls}`}
                  >
                    {severityMeta.badge}
                  </span>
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
