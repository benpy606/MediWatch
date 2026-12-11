'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Mic, Send, Square, Volume2, X } from 'lucide-react';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { answerQuestionLocally } from '@/lib/askMediWatchEngine';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode, Medication } from '@/lib/mockMeds';
import type { PatientProfile } from '@/lib/patientProfile';

interface AskMediWatchSheetProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  medications: Medication[];
  patientProfile: PatientProfile;
  isOffline: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  onSpeakAnswer: (text: string) => void;
  onStopSpeaking: () => void;
  onStartFreeformListen: (onTranscript: (text: string) => void) => void;
  queuedQuestion?: { id: number; text: string } | null;
}

export function AskMediWatchSheet({
  open,
  onClose,
  language,
  medications,
  patientProfile,
  isOffline,
  isSpeaking,
  isListening,
  onSpeakAnswer,
  onStopSpeaking,
  onStartFreeformListen,
  queuedQuestion,
}: AskMediWatchSheetProps) {
  const s = APP_I18N[language];
  const t = s.elder;

  const [inputValue, setInputValue] = useState('');
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [answerSource, setAnswerSource] = useState<'local' | 'gemini' | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const lastQueuedIdRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const handleClose = useCallback(() => {
    onStopSpeaking();
    onClose();
  }, [onClose, onStopSpeaking]);

  useDialogA11y({
    open,
    containerRef: sheetRef,
    onClose: handleClose,
  });

  const submitQuestion = useCallback(
    async (rawQuestion: string) => {
      const q = rawQuestion.trim();
      if (!q) return;

      setLastQuestion(q);
      setInputValue('');
      setIsLoading(true);

      // Compute instant deterministic grounded answer first
      const localReply = answerQuestionLocally({
        question: q,
        language,
        medications,
        patientProfile,
      });

      if (isOffline) {
        setAnswer(localReply);
        setAnswerSource('local');
        setIsLoading(false);
        onSpeakAnswer(localReply);
        return;
      }

      try {
        const res = await fetch('/api/ask-mediwatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q,
            language,
            medications,
            patientProfile,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            answer?: string;
            source?: 'local' | 'gemini';
          };
          const finalAnswer = data.answer?.trim() || localReply;
          setAnswer(finalAnswer);
          setAnswerSource(data.source ?? 'local');
          setIsLoading(false);
          onSpeakAnswer(finalAnswer);
          return;
        }
      } catch {
        // Fallback to local engine
      }

      setAnswer(localReply);
      setAnswerSource('local');
      setIsLoading(false);
      onSpeakAnswer(localReply);
    },
    [isOffline, language, medications, onSpeakAnswer, patientProfile]
  );

  useEffect(() => {
    if (!open || !queuedQuestion || queuedQuestion.id === lastQueuedIdRef.current) {
      return;
    }
    lastQueuedIdRef.current = queuedQuestion.id;
    const timer = setTimeout(() => {
      void submitQuestion(queuedQuestion.text);
    }, 0);
    return () => clearTimeout(timer);
  }, [open, queuedQuestion, submitQuestion]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-mediwatch-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={sheetRef}
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-[var(--text-87)] shadow-2xl focus:outline-none sm:rounded-2xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)]"
              aria-hidden="true"
            >
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="ask-mediwatch-title"
                className="text-lg font-bold tracking-tight text-[var(--text-87)]"
              >
                {t.askMediWatchTitle}
              </h2>
              <p className="text-xs text-[var(--text-60)]">
                {t.askMediWatchSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={s.common.dismiss}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 3 One-Tap Question Chips */}
        <div className="mt-4 flex flex-col gap-2">
          {t.askChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isLoading}
              onClick={() => void submitQuestion(chip)}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--text-87)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
            >
              <span>{chip}</span>
              <span className="font-mono text-xs text-[var(--text-60)]" aria-hidden="true">→</span>
            </button>
          ))}
        </div>

        {/* Voice Button ("TAP TO SPEAK") */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() =>
              onStartFreeformListen((transcript) => {
                if (transcript.trim()) {
                  void submitQuestion(transcript);
                }
              })
            }
            aria-pressed={isListening}
            className={`flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-4 py-3 text-base font-bold transition-colors ${
              isListening
                ? 'border-[var(--text-87)] bg-[var(--text-87)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-87)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{isListening ? t.stopListening : t.tapToSpeak}</span>
          </button>
        </div>

        {/* Text Input Fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuestion(inputValue);
          }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            id="ask-mediwatch-input"
            name="ask_mediwatch_question"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.askPlaceholder}
            aria-label={t.askPlaceholder}
            className="min-h-[46px] flex-1 rounded-xl border border-[var(--border-input)] bg-[var(--bg-panel)] px-3.5 text-base text-[var(--text-87)] placeholder:text-[var(--text-38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--text-87)] px-4 py-2 text-sm font-bold text-[var(--bg-canvas)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t.askSend}</span>
          </button>
        </form>

        {/* Grounded Answer Box */}
        {(lastQuestion || answer || isLoading) && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-panel)] p-4"
          >
            {lastQuestion && (
              <p className="font-mono text-xs text-[var(--text-60)]">
                Q: &ldquo;{lastQuestion}&rdquo;
              </p>
            )}
            {isLoading ? (
              <div className="mt-2 space-y-2.5" aria-busy="true" aria-label={t.checkingSchedule}>
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-60)]">
                  <span>{t.checkingSchedule}</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)] loading-dot motion-reduce:animate-none" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)] loading-dot [animation-delay:150ms] motion-reduce:animate-none" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)] loading-dot [animation-delay:300ms] motion-reduce:animate-none" />
                  </span>
                </div>
                <div className="h-4 w-5/6 rounded skeleton-shimmer motion-reduce:animate-none" />
                <div className="h-4 w-2/3 rounded skeleton-shimmer motion-reduce:animate-none" />
              </div>
            ) : (
              answer && (
                <>
                  <p className="mt-2 text-lg font-semibold leading-relaxed text-[var(--text-87)]">
                    {answer}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-60)]">
                      {answerSource === 'gemini'
                        ? t.sourceGemini
                        : t.sourceLocal}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking ? onStopSpeaking() : onSpeakAnswer(answer)
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-87)] hover:bg-[var(--bg-hover)]"
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.stopSpeaking}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.readAloud}</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
