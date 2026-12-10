'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageCode } from '@/lib/mockMeds';
import { parseVoiceIntent, VoiceIntentResult } from '@/lib/voiceIntent';

const LANG_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
};

export type VoiceEngine = 'browser' | 'server' | 'edge-neural' | 'none';

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceAssistant(language: LanguageCode) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [voiceEngine] = useState<VoiceEngine>(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return 'browser';
    }
    return 'server';
  });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopListening = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopListening]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    async (text: string, overrideLang?: LanguageCode) => {
      if (typeof window === 'undefined') return;
      const locale = LANG_LOCALE_MAP[overrideLang || language] || 'en-IN';

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = locale;
        utterance.rate = 0.92; // Slightly slower for elder clarity
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        return;
      }

      // Optional server fallback when Web Speech API is unavailable
      try {
        setIsSpeaking(true);
        await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, lang: locale }),
        });
      } finally {
        setIsSpeaking(false);
      }
    },
    [language]
  );

  const startListening = useCallback(
    (onIntent: (result: VoiceIntentResult, transcript: string) => void) => {
      if (typeof window === 'undefined') return;
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechRecognitionCtor =
        win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRecognitionCtor) {
        setLastTranscript('Voice recognition not supported in this browser.');
        return;
      }

      stopListening();
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = LANG_LOCALE_MAP[language] || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const result = event.results?.[0]?.[0];
        const transcript = result?.transcript || '';
        const confidence =
          typeof result?.confidence === 'number' ? result.confidence : 0.85;
        setLastTranscript(transcript);
        const parsed = parseVoiceIntent(transcript, confidence);
        stopListening();
        onIntent(parsed, transcript);
      };

      recognition.onerror = () => {
        stopListening();
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();

      // 8-second listening window
      timeoutRef.current = setTimeout(() => {
        stopListening();
      }, 8000);
    },
    [language, stopListening]
  );

  return {
    isSpeaking,
    isListening,
    lastTranscript,
    voiceEngine,
    voiceNotice,
    setVoiceNotice,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
