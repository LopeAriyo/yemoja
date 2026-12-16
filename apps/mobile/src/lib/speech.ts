import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

/** Reads a voice note aloud with the device's own voice. */
export function useReadAloud() {
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => () => void Speech.stop(), []);

  const toggle = async (text: string) => {
    await Speech.stop();
    if (playing === text) {
      setPlaying(null);
      return;
    }
    setPlaying(text);
    const stop = () => setPlaying((current) => (current === text ? null : current));
    Speech.speak(text, { language: 'en-GB', onDone: stop, onStopped: stop, onError: stop });
  };
  return { playing, toggle };
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
  start: () => void;
  stop: () => void;
}

function getRecognition(): (new () => Recognition) | undefined {
  if (Platform.OS !== 'web') return undefined;
  const scope = globalThis as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/**
 * Live speech to text, in browsers that have it. Expo Go has no speech
 * recognition of its own, so on a phone people use the keyboard's microphone.
 */
export function useDictation(onText: (text: string) => void) {
  const recognition = useRef<Recognition | null>(null);
  const [isListening, setIsListening] = useState(false);
  useEffect(() => () => recognition.current?.stop(), []);

  const toggle = () => {
    if (isListening) {
      recognition.current?.stop();
      return;
    }
    const Recogniser = getRecognition();
    if (!Recogniser) return;
    const next = new Recogniser();
    next.lang = 'en-GB';
    next.continuous = true;
    next.interimResults = true;
    next.onresult = ({ results }) =>
      onText(Array.from(results, (result) => result[0]?.transcript ?? '').join(' '));
    next.onend = () => setIsListening(false);
    next.onerror = () => setIsListening(false);
    next.start();
    recognition.current = next;
    setIsListening(true);
  };
  return { isSupported: !!getRecognition(), isListening, toggle };
}
