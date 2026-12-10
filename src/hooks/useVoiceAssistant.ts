'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_I18N } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/mockMeds';
import { parseVoiceIntent, type VoiceIntentResult } from '@/lib/voiceIntent';

export type VoiceEngine = 'edge-neural' | 'browser' | null;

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

export function useVoiceAssistant(language: LanguageCode) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngine>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const listenTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopSpeaking = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioRef.current) {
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
    (text: string, lang: LanguageCode) => {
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
        utterance.rate = 1.08;

        const voices = window.speechSynthesis.getVoices();
        const exactMatch =
          voices.find(
            (v) =>
              v.lang.toLowerCase() === strings.bcp47.toLowerCase() &&
              v.name.toLowerCase().includes('natural')
          ) ??
          voices.find((v) => v.lang.toLowerCase() === strings.bcp47.toLowerCase()) ??
          voices.find((v) =>
            v.lang.toLowerCase().startsWith(lang.toLowerCase())
          );

        if (exactMatch) {
          utterance.voice = exactMatch;
        }

        setVoiceEngine('browser');
        utterance.onend = () => setIsSpeaking(false);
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
    async (text: string, lang: LanguageCode = language) => {
      stopSpeaking();
      setVoiceNotice(null);
      setIsSpeaking(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, lang, rate: '+12%' }),
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const blob = await res.blob();
        if (controller.signal.aborted || blob.size === 0) {
          if (!controller.signal.aborted) {
            speakWithBrowserFallback(text, lang);
          }
          return;
        }

        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        setVoiceEngine('edge-neural');

        audio.onended = () => {
          setIsSpeaking(false);
          if (objectUrlRef.current === url) {
            URL.revokeObjectURL(url);
            objectUrlRef.current = null;
          }
        };

        audio.onerror = () => {
          if (objectUrlRef.current === url) {
            URL.revokeObjectURL(url);
            objectUrlRef.current = null;
          }
          speakWithBrowserFallback(text, lang);
        };

        await audio.play();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setIsSpeaking(false);
          return;
        }
        speakWithBrowserFallback(text, lang);
      }
    },
    [language, speakWithBrowserFallback, stopSpeaking]
  );

  const startListening = useCallback(
    (
      onResolved: (result: VoiceIntentResult, transcript: string) => void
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
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;
        recognition.continuous = false;

        recognition.onresult = (event) => {
          const firstResult = event.results?.[0];
          const transcript = firstResult?.[0]?.transcript ?? '';
          setLastTranscript(transcript);
          const parsed = parseVoiceIntent(transcript);
          stopListening();
          onResolved(parsed, transcript);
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
          recognitionRef.current = null;
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();

        // 8-second safety window per implementation plan
        listenTimeoutRef.current = setTimeout(() => {
          stopListening();
        }, 8000);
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
