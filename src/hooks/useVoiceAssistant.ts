'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';
import { parseVoiceIntent, type VoiceIntentResult } from '@/lib/voiceIntent';

export type VoiceEngine = 'edge-neural' | 'browser' | null;

const PREFERRED_VOICE_BY_LANG: Record<LanguageCode, string> = {
  en: 'neerja',
  hi: 'swara',
  mr: 'aarohi',
  ta: 'pallavi',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

const ACKNOWLEDGMENT_FILLERS = new Set([
  'ok',
  'okay',
  'thanks',
  'thank you',
  'okay thanks',
  'ok thank you',
  'got it',
  'alright',
  'fine',
  'accha',
  'theek hai',
  'thik hai',
  'ho',
  'sari',
]);

function isAcknowledgmentFiller(transcript: string): boolean {
  const normalized = transcript
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ACKNOWLEDGMENT_FILLERS.has(normalized);
}

const SILENCE_DEBOUNCE_MS = 2800;

export function useVoiceAssistant(language: LanguageCode) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngine>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const speakIdRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const listenTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopSpeaking = useCallback(() => {
    speakIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (listenTimeoutRef.current) {
      clearTimeout(listenTimeoutRef.current);
      listenTimeoutRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  const speakWithBrowserFallback = useCallback(
    (text: string, lang: LanguageCode, onEnded?: () => void) => {
      const strings = APP_I18N[lang];
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsSpeaking(false);
        setVoiceNotice(strings.elder.voiceUnavailable);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = strings.bcp47;
        utterance.rate = 1.1;

        const voices = window.speechSynthesis.getVoices();
        const preferredName = PREFERRED_VOICE_BY_LANG[lang];
        const targetLang = strings.bcp47.toLowerCase();
        const exactMatch =
          voices.find((v) => {
            const name = v.name.toLowerCase();
            return (
              v.lang.toLowerCase() === targetLang &&
              name.includes(preferredName) &&
              !name.includes('expressive')
            );
          }) ??
          voices.find(
            (v) =>
              v.lang.toLowerCase() === targetLang &&
              v.name.toLowerCase().includes(preferredName)
          ) ??
          voices.find((v) => v.name.toLowerCase().includes(preferredName)) ??
          voices.find(
            (v) =>
              v.lang.toLowerCase() === targetLang &&
              v.name.toLowerCase().includes('natural')
          ) ??
          voices.find((v) => v.lang.toLowerCase() === targetLang) ??
          voices.find((v) =>
            v.lang.toLowerCase().startsWith(lang.toLowerCase())
          );

        if (exactMatch) {
          utterance.voice = exactMatch;
        }

        setVoiceEngine('browser');
        utterance.onend = () => {
          setIsSpeaking(false);
          onEnded?.();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setVoiceNotice(strings.elder.voiceUnavailable);
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
        setVoiceNotice(strings.elder.voiceUnavailable);
      }
    },
    []
  );

  const speak = useCallback(
    async (
      text: string,
      lang: LanguageCode = language,
      onEnded?: () => void
    ) => {
      stopSpeaking();
      const mySpeakId = ++speakIdRef.current;
      setVoiceNotice(null);
      setIsSpeaking(true);

      const controller = new AbortController();
      abortRef.current = controller;
      let timedOut = false;
      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 6000);

      try {
        const res = await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, lang, rate: '+12%' }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
          return;
        }

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const canStreamMse =
          Boolean(res.body) &&
          typeof MediaSource !== 'undefined' &&
          MediaSource.isTypeSupported('audio/mpeg');

        if (canStreamMse && res.body) {
          const mediaSource = new MediaSource();
          const url = URL.createObjectURL(mediaSource);
          objectUrlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          setVoiceEngine('edge-neural');

          const cleanupUrl = () => {
            if (objectUrlRef.current === url) {
              URL.revokeObjectURL(url);
              objectUrlRef.current = null;
            }
          };

          const triggerFallback = () => {
            if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
              return;
            }
            audio.onended = null;
            audio.onerror = null;
            audio.pause();
            if (audioRef.current === audio) {
              audioRef.current = null;
            }
            cleanupUrl();
            speakWithBrowserFallback(text, lang, onEnded);
          };

          audio.onended = () => {
            const isCurrent = mySpeakId === speakIdRef.current;
            if (isCurrent) {
              setIsSpeaking(false);
            }
            cleanupUrl();
            if (isCurrent) {
              onEnded?.();
            }
          };

          audio.onerror = () => {
            triggerFallback();
          };

          let sourceBuffer: SourceBuffer | null = null;
          const pendingChunks: Uint8Array[] = [];
          let streamDone = false;
          let playStarted = false;
          let totalBytesAppended = 0;

          const flushQueue = () => {
            if (
              !sourceBuffer ||
              sourceBuffer.updating ||
              mediaSource.readyState !== 'open' ||
              mySpeakId !== speakIdRef.current ||
              controller.signal.aborted
            ) {
              return;
            }

            if (pendingChunks.length > 0) {
              let totalLen = 0;
              for (const c of pendingChunks) totalLen += c.byteLength;
              const merged = new Uint8Array(totalLen);
              let offset = 0;
              while (pendingChunks.length > 0) {
                const next = pendingChunks.shift()!;
                merged.set(next, offset);
                offset += next.byteLength;
              }
              totalBytesAppended += merged.byteLength;
              try {
                sourceBuffer.appendBuffer(merged);
              } catch {
                triggerFallback();
              }
              return;
            }

            if (streamDone) {
              if (totalBytesAppended === 0) {
                triggerFallback();
                return;
              }
              try {
                mediaSource.endOfStream();
              } catch {
                // Ignore if MediaSource already closed
              }
            }
          };

          mediaSource.addEventListener(
            'sourceopen',
            () => {
              if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
                return;
              }
              try {
                sourceBuffer = mediaSource.addSourceBuffer('audio/mpeg');
              } catch {
                triggerFallback();
                return;
              }

              sourceBuffer.addEventListener('updateend', () => {
                if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
                  return;
                }
                if (!playStarted && audio.buffered.length > 0) {
                  playStarted = true;
                  void audio.play().catch((playErr) => {
                    if (
                      playErr instanceof DOMException &&
                      playErr.name === 'AbortError'
                    ) {
                      return;
                    }
                    triggerFallback();
                  });
                }
                flushQueue();
              });

              sourceBuffer.addEventListener('error', () => {
                triggerFallback();
              });

              flushQueue();
            },
            { once: true }
          );

          const reader = res.body.getReader();
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
                void reader.cancel().catch(() => {});
                cleanupUrl();
                return;
              }
              if (done) {
                streamDone = true;
                flushQueue();
                return;
              }
              if (value && value.byteLength > 0) {
                pendingChunks.push(value);
                flushQueue();
              }
            }
          } catch {
            void reader.cancel().catch(() => {});
            if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
              cleanupUrl();
              return;
            }
            triggerFallback();
            return;
          }
        }

        // Fallback for browsers without MSE audio/mpeg support (e.g. iOS Safari)
        const blob = await res.blob();
        if (mySpeakId !== speakIdRef.current || controller.signal.aborted) {
          return;
        }
        if (blob.size === 0) {
          speakWithBrowserFallback(text, lang, onEnded);
          return;
        }

        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        setVoiceEngine('edge-neural');

        audio.onended = () => {
          const isCurrent = mySpeakId === speakIdRef.current;
          if (isCurrent) {
            setIsSpeaking(false);
          }
          if (objectUrlRef.current === url) {
            URL.revokeObjectURL(url);
            objectUrlRef.current = null;
          }
          if (isCurrent) {
            onEnded?.();
          }
        };

        audio.onerror = () => {
          if (objectUrlRef.current === url) {
            URL.revokeObjectURL(url);
            objectUrlRef.current = null;
          }
          if (mySpeakId === speakIdRef.current) {
            speakWithBrowserFallback(text, lang, onEnded);
          }
        };

        await audio.play();
      } catch (err) {
        clearTimeout(timeoutId);
        if (mySpeakId !== speakIdRef.current) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError' && !timedOut) {
          setIsSpeaking(false);
          return;
        }
        speakWithBrowserFallback(text, lang, onEnded);
      }
    },
    [language, speakWithBrowserFallback, stopSpeaking]
  );

  const startListening = useCallback(
    (
      onResolved: (result: VoiceIntentResult, transcript: string) => void,
      options?: { freeform?: boolean }
    ) => {
      const strings = APP_I18N[language];
      setVoiceNotice(null);
      setLastTranscript(null);

      if (isListening) {
        stopListening();
        return;
      }

      if (typeof window === 'undefined') return;
      const win = window as SpeechRecognitionWindow;
      const RecognitionCtor =
        win.SpeechRecognition ?? win.webkitSpeechRecognition;

      if (!RecognitionCtor) {
        setVoiceNotice(strings.elder.voiceUnavailable);
        return;
      }

      stopSpeaking();

      try {
        const recognition = new RecognitionCtor();
        recognition.lang = strings.bcp47;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;
        recognition.continuous = true;

        let latestTranscript = '';
        let latestConfidence = 1;
        let finalized = false;

        const finalizeTranscript = () => {
          if (finalized) return;
          finalized = true;
          const transcript = latestTranscript.trim();
          stopListening();
          if (!transcript) return;

          if (isAcknowledgmentFiller(transcript)) {
            setLastTranscript(null);
            return;
          }

          const parsed = options?.freeform
            ? {
                intent: 'UNKNOWN' as const,
                confidence: latestConfidence,
                matchedPhrase: null,
                needsConfirmation: false,
              }
            : parseVoiceIntent(transcript);
          onResolved(parsed, transcript);
        };

        recognition.onresult = (event) => {
          const results = event.results;
          const parts: string[] = [];
          for (let i = 0; i < results.length; i += 1) {
            const alt = results[i]?.[0];
            if (alt?.transcript) {
              parts.push(alt.transcript);
              if (typeof alt.confidence === 'number' && alt.confidence > 0) {
                latestConfidence = alt.confidence;
              }
            }
          }
          latestTranscript = parts.join(' ').replace(/\s+/g, ' ').trim();
          if (latestTranscript) {
            setLastTranscript(latestTranscript);
          }

          if (listenTimeoutRef.current) {
            clearTimeout(listenTimeoutRef.current);
          }
          listenTimeoutRef.current = setTimeout(
            finalizeTranscript,
            SILENCE_DEBOUNCE_MS
          );
        };

        recognition.onerror = (event) => {
          stopListening();
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setVoiceNotice(strings.elder.micDeniedNotice);
          } else if (event.error !== 'aborted') {
            setVoiceNotice(strings.elder.voiceNotUnderstood);
          }
        };

        recognition.onend = () => {
          if (listenTimeoutRef.current) {
            clearTimeout(listenTimeoutRef.current);
            listenTimeoutRef.current = null;
          }
          if (!finalized && latestTranscript.trim()) {
            finalizeTranscript();
            return;
          }
          recognitionRef.current = null;
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
      } catch {
        stopListening();
        setVoiceNotice(strings.elder.voiceUnavailable);
      }
    },
    [isListening, language, stopListening, stopSpeaking]
  );

  return {
    isSpeaking,
    isListening,
    voiceEngine,
    voiceNotice,
    lastTranscript,
    setVoiceNotice,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
