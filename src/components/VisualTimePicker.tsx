'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';

interface VisualTimePickerProps {
  value: string;
  onChange: (nextTime: string) => void;
  language?: LanguageCode;
  ariaLabel?: string;
}

const PRESET_TIMES = [
  { label: 'Morning', time: '08:00 AM' },
  { label: 'Afternoon', time: '01:30 PM' },
  { label: 'Night', time: '08:30 PM' },
  { label: 'Bedtime', time: '10:00 PM' },
];

const HOURS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES = ['00', '15', '30', '45'];

function parse12h(value: string): { hour: string; minute: string; period: 'AM' | 'PM' } {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value.trim());
  if (match) {
    return {
      hour: match[1].padStart(2, '0'),
      minute: match[2],
      period: match[3].toUpperCase() === 'PM' ? 'PM' : 'AM',
    };
  }
  return { hour: '08', minute: '00', period: 'AM' };
}

export function VisualTimePicker({
  value,
  onChange,
  language = 'en',
  ariaLabel,
}: VisualTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const parsed = parse12h(value);
  const tp = APP_I18N[language].scanner.timePicker;

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const updateParts = (hour: string, minute: string, period: 'AM' | 'PM') => {
    onChange(`${hour}:${minute} ${period}`);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={ariaLabel || `${tp.ariaLabel}: ${value || '08:00 AM'}`}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-input)] bg-[var(--bg-panel)] px-2.5 py-2 font-mono text-xs font-semibold text-[var(--text-87)] transition-colors hover:border-[var(--primary)]"
      >
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[var(--primary-ink)]" aria-hidden="true" />
          <span>{value || '08:00 AM'}</span>
        </span>
        <span className="text-[11px] font-medium text-[var(--text-60)]">
          {isOpen ? tp.done : tp.set}
        </span>
      </button>

      {isOpen && (
        <div className="mt-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] p-2.5 shadow-lg">
          {/* Quick Meal/Time Presets */}
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {PRESET_TIMES.map((preset) => (
              <button
                key={preset.time}
                type="button"
                onClick={() => {
                  onChange(preset.time);
                  setIsOpen(false);
                }}
                className={`min-h-[28px] cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  value === preset.time
                    ? 'border-[var(--primary)] bg-[var(--primary-subtle)] text-[var(--primary-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-60)] hover:text-[var(--text-87)]'
                }`}
              >
                {preset.label} · {preset.time}
              </button>
            ))}
          </div>

          {/* Visual Hour / Minute / AM-PM Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
                {tp.hour}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => updateParts(h, parsed.minute, parsed.period)}
                    className={`min-h-[28px] cursor-pointer rounded py-1 font-mono text-[11px] font-semibold ${
                      parsed.hour === h
                        ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
                {tp.min}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {MINUTES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateParts(parsed.hour, m, parsed.period)}
                    className={`min-h-[28px] cursor-pointer rounded py-1 font-mono text-[11px] font-semibold ${
                      parsed.minute === m
                        ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    :{m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-60)]">
                {tp.period}
              </p>
              <div className="flex flex-col gap-1.5">
                {(['AM', 'PM'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParts(parsed.hour, parsed.minute, p)}
                    className={`min-h-[32px] cursor-pointer rounded py-1.5 font-mono text-[11px] font-bold ${
                      parsed.period === p
                        ? 'bg-[var(--primary)] text-[var(--primary-on-solid)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
