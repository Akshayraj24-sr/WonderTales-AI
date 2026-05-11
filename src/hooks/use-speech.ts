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

    // Get preferred voice from settings
    let savedPersona = 'child-friendly-female';
    try {
      const savedSettings = localStorage.getItem('wondertales_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.voicePersona) savedPersona = parsed.voicePersona;
      }
    } catch (e) {}

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = LANG_MAP[options?.lang || 'English'] || 'en-US';
    utterance.lang = targetLang;
    
    // Find the best voice for the language
    const langVoices = voices.filter(v => v.lang.startsWith(targetLang.split('-')[0]));
    
    // Select voice based on persona and language
    let preferredVoice = langVoices.find(v => v.name.includes('Google')) || langVoices[0];
    
    if (targetLang === 'en-US' && langVoices.length > 0) {
      if (savedPersona === 'standard-male') {
        preferredVoice = langVoices.find(v => v.name.toLowerCase().includes('male') || v.name.includes('David') || v.name.includes('Daniel')) || preferredVoice;
      } else if (savedPersona === 'playful-robot') {
        preferredVoice = langVoices.find(v => v.name.includes('Zira') || v.name.includes('Mechanical')) || preferredVoice;
      } else if (savedPersona === 'mystical-wizard') {
        preferredVoice = langVoices.find(v => v.name.includes('Microsoft') && v.name.includes('Male')) || preferredVoice;
      } else {
        // Default Sweet Female
        preferredVoice = langVoices.find(v => v.name.includes('Samantha') || v.name.includes('Google US English') || v.name.includes('Susan')) || preferredVoice;
      }
    }

    if (preferredVoice) utterance.voice = preferredVoice;
    
    // Tone adjustments
    let pitch = options?.pitch ?? 1.0;
    let rate = options?.rate ?? 1.0;

    // Apply persona defaults
    if (savedPersona === 'playful-robot') {
      pitch = 1.4;
      rate = 1.1;
    } else if (savedPersona === 'mystical-wizard') {
      pitch = 0.8;
      rate = 0.85;
    } else if (savedPersona === 'standard-male') {
      pitch = 0.9;
      rate = 0.9;
    }

    // Overlay character-specific logic (e.g. if the story mentions a dragon)
    if (options?.characterType === 'Dragon' || options?.characterType === 'Dinosaur') {
      pitch = Math.max(0.6, pitch - 0.3);
      rate = Math.max(0.7, rate - 0.1);
    } else if (options?.characterType === 'Cloud Spirit') {
      pitch = Math.min(1.8, pitch + 0.3);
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
