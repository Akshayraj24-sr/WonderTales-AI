"use client"

import { useState, useCallback, useEffect } from 'react';

const LANG_MAP: Record<string, string> = {
  'English': 'en-US',
  'Hindi': 'hi-IN',
  'Kannada': 'kn-IN',
  'Tamil': 'ta-IN',
  'Telugu': 'te-IN'
};

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const isSupported = 'speechSynthesis' in window;
    setSupported(isSupported);
    if (isSupported) {
      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
        }
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const speak = useCallback((text: string, options?: { 
    lang?: string; 
    rate?: number; 
    pitch?: number;
    characterType?: string;
  }) => {
    if (!supported) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = LANG_MAP[options?.lang || 'English'] || 'en-US';
    utterance.lang = targetLang;
    
    // Find the best voice for the language
    const langVoices = voices.filter(v => v.lang.startsWith(targetLang.split('-')[0]));
    
    // Heuristic: Prefer Google voices or high-quality voices if available
    let preferredVoice = langVoices.find(v => v.name.includes('Google')) || langVoices[0];
    
    // English specific character heuristics
    if (targetLang === 'en-US' && langVoices.length > 0) {
      if (options?.characterType === 'Wizard' || options?.characterType === 'Explorer') {
        preferredVoice = langVoices.find(v => v.name.toLowerCase().includes('male') || v.name.includes('David')) || preferredVoice;
      } else {
        preferredVoice = langVoices.find(v => v.name.includes('Samantha') || v.name.includes('Zira') || v.name.includes('Google US English')) || preferredVoice;
      }
    }

    if (preferredVoice) utterance.voice = preferredVoice;
    
    // Programmatic "Reality" Adjustments based on Character Type
    let pitch = options?.pitch ?? 1.1;
    let rate = options?.rate ?? 0.9;

    if (options?.characterType === 'Wizard') {
      pitch = 0.85; // Wiser/Deeper
      rate = 0.85; // Deliberate
    } else if (options?.characterType === 'Dragon' || options?.characterType === 'Dinosaur') {
      pitch = 0.7; // Very deep
      rate = 0.8;
    } else if (options?.characterType === 'Cloud Spirit' || options?.characterType === 'Talking Animal') {
      pitch = 1.25; // Higher/Playful
      rate = 1.0;
    } else if (options?.characterType === 'Space Pilot') {
      pitch = 1.0;
      rate = 1.1; // Professional/Crisp
    }

    utterance.pitch = pitch;
    utterance.rate = rate;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [supported, voices]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { speak, stop, speaking, supported };
}
