import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/sahaay';

function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function useSpeechSynthesis() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean>(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (id: string, text: string, preferredLanguage: Language) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSupported(false);
        return;
      }

      if (speakingId === id) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();

      const cleanText = text.replace(/\s+/g, ' ').trim();
      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const isHindi = containsDevanagari(cleanText) || preferredLanguage === 'hi';
      utterance.lang = isHindi ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.94; // Slightly slower, clearer pace for seniors
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const targetPrefix = isHindi ? 'hi' : 'en';
        const exactRegional = voices.find((v) => v.lang.toLowerCase() === (isHindi ? 'hi-in' : 'en-in'));
        const langMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
        if (exactRegional) {
          utterance.voice = exactRegional;
        } else if (langMatch) {
          utterance.voice = langMatch;
        }
      }

      utterance.onend = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };
      utterance.onerror = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };

      utteranceRef.current = utterance;
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stop]
  );

  return {
    supported,
    speakingId,
    speak,
    stop,
  };
}
