import { useRef, useState, useCallback, useEffect } from 'react';
import type { SpeechRecognitionState } from '../types';

type OnResultCallback = (finalTranscript: string) => void;

interface UseSpeechRecognitionReturn extends SpeechRecognitionState {
  startListening: (onResult?: OnResultCallback) => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

const isSupported =
  typeof window !== 'undefined' &&
  !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [state, setState] = useState<SpeechRecognitionState>({
    isSupported,
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isListeningRef = useRef(false);
  const onResultRef = useRef<OnResultCallback | undefined>(undefined);

  const createRecognition = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let finalSegment = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalSegment += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + finalSegment,
        interimTranscript: interim,
        error: null,
      }));

      if (finalSegment && onResultRef.current) {
        onResultRef.current(finalSegment);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // 'no-speech' is benign — Chrome fires it after silence, auto-restart handles it
      if (event.error === 'no-speech') return;
      setState((prev) => ({ ...prev, error: event.error }));
    };

    recognition.onend = () => {
      // Auto-restart to work around Chrome's ~60s hard timeout
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          // Recognition already started — ignore
        }
      } else {
        setState((prev) => ({ ...prev, isListening: false, interimTranscript: '' }));
      }
    };

    return recognition;
  }, []);

  const startListening = useCallback(
    (onResult?: OnResultCallback) => {
      if (!isSupported) return;

      onResultRef.current = onResult;
      isListeningRef.current = true;
      setState((prev) => ({ ...prev, isListening: true, error: null }));

      if (!recognitionRef.current) {
        recognitionRef.current = createRecognition();
      }

      try {
        recognitionRef.current.start();
      } catch {
        // Already running
      }
    },
    [createRecognition]
  );

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    recognitionRef.current?.stop();
    setState((prev) => ({ ...prev, isListening: false, interimTranscript: '' }));
  }, []);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: '', interimTranscript: '' }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      recognitionRef.current?.stop();
    };
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  };
}
