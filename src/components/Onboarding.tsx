"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight, Wand2, Star, Check, Rocket, Zap, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { AvatarBuilder } from './AvatarBuilder';

interface OnboardingProps {
  onComplete: () => void;
}

const MOODS = [
  { id: 'Funny', emoji: '😂', label: 'Funny' },
  { id: 'Adventure', emoji: '🤩', label: 'Adventure' },
  { id: 'Heartwarming', emoji: '🥹', label: 'Heartwarming' },
  { id: 'Spooky', emoji: '😱', label: 'Spooky' },
];

const AGE_GROUPS = [
  { id: '3-5', emoji: '🐣', label: 'Tiny Tales', ageRange: 'Ages 3–5' },
  { id: '6-8', emoji: '🌱', label: 'Story Explorer', ageRange: 'Ages 6–8' },
  { id: '9-12', emoji: '🚀', label: 'Epic Adventures', ageRange: 'Ages 9–12' },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Prefill name if available from landing page
    const saved = localStorage.getItem('wondertales_onboarding');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.name) setName(data.name);
      if (data.avatar) setSelectedAvatar(data.avatar);
    }
  }, []);

  const handleNextStep = () => setStep(step + 1);

  const handleAvatarComplete = (avatarString: string) => {
    setSelectedAvatar(avatarString);
    if (name.trim().length >= 2) {
      setIsJoining(true);
      setTimeout(() => {
        setStep(2);
        setIsJoining(false);
      }, 800);
    }
  };

  const toggleMood = (moodId: string) => {
    setSelectedMoods(prev => 
      prev.includes(moodId) ? prev.filter(m => m !== moodId) : [...prev, moodId]
    );
  };

  const handleFinish = () => {
    const onboardingData = {
      name,
      avatar: selectedAvatar,
      ageGroup: selectedAge,
      favoriteMoods: selectedMoods,
    };
    localStorage.setItem('wondertales_onboarding', JSON.stringify(onboardingData));
    localStorage.setItem('ageGroup', selectedAge || '6-8');
    localStorage.setItem('onboardingComplete', 'true');
    
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });
    }
    
    onComplete();
  };

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[1000] overflow-hidden bg-background">
      {/* Floating Emojis Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {['🌟', '🚀', '🐉', '🌈', '📖', '🍭', '🪄', '✨'].map((emoji, i) => (
          <div
            key={i}
            className="floating-emoji text-4xl"
            style={{
              '--duration': `${6 + Math.random() * 8}s`,
              '--delay': `${Math.random() * 5}s`,
              '--x': `${Math.random() * 95}%`,
            } as any}
          >
            {emoji}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
            transition={{ duration: 0.8 }}
            className="h-full w-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95]"
          >
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="z-10 space-y-8 max-w-2xl w-full"
            >
              <div className="space-y-2">
                <h1 className="text-5xl md:text-7xl font-headline font-bold text-white onboarding-logo drop-shadow-2xl">
                  WonderTales
                </h1>
                <p className="text-xl md:text-2xl text-white/80 font-medium italic">
                  Create your magical identity! ✨
                </p>
              </div>

              <Card className="glass border-none rounded-[3rem] p-8 md:p-10 shadow-2xl space-y-6">
                <div className="space-y-4">
                  <p className="text-lg font-bold text-white/90">What is your hero name? 📖</p>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Type your name..."
                    className="h-14 text-xl font-headline rounded-2xl border-white/20 bg-white/10 text-white placeholder:text-white/40 text-center focus:ring-4 focus:ring-white/20 transition-all"
                  />
                </div>

                <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10">
                  <p className="text-lg font-bold text-white/90 mb-4 flex items-center justify-center gap-2">
                    <User className="h-5 w-5" /> Build Your Hero
                  </p>
                  <AvatarBuilder onComplete={handleAvatarComplete} initialAvatar={selectedAvatar || undefined} />
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            className="h-full w-full bg-white bedtime-mode:bg-slate-900 flex flex-col"
          >
            <div className="h-3 w-full bg-primary/20">
              <motion.div 
                initial={{ width: 0 }} 
                animate={{ width: '60%' }} 
                className="h-full bg-primary" 
              />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full space-y-12">
              <header className="text-center space-y-4">
                <div className="text-[100px] mb-4 animate-float drop-shadow-2xl">{selectedAvatar}</div>
                <h2 className="text-4xl md:text-5xl font-headline font-bold text-accent">
                  Welcome, {name}! 🌟
                </h2>
                <p className="text-muted-foreground font-medium text-xl">How old are you today?</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {AGE_GROUPS.map((age) => {
                  const isSelected = selectedAge === age.id;
                  return (
                    <Card
                      key={age.id}
                      onClick={() => setSelectedAge(age.id)}
                      className={cn(
                        "p-8 rounded-[3rem] border-4 cursor-pointer transition-all duration-300 text-center space-y-4 relative group pressable",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-xl scale-[1.05]" 
                          : "border-slate-100 bedtime-mode:border-slate-800 hover:border-primary/20"
                      )}
                    >
                      <div className="text-6xl group-hover:scale-110 transition-transform">
                        {age.emoji}
                      </div>
                      <div>
                        <p className="font-bold text-xl text-accent">{age.label}</p>
                        <p className="text-sm font-bold text-muted-foreground">{age.ageRange}</p>
                      </div>
                      {isSelected && (
                        <div className="absolute top-4 right-4 bg-primary text-white p-1 rounded-full">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>

              <Button
                disabled={!selectedAge}
                onClick={handleNextStep}
                className="h-16 px-12 text-xl font-bold rounded-full bg-accent hover:bg-accent/90 shadow-xl disabled:bg-slate-200 disabled:text-slate-400 pressable"
              >
                Almost There! <ChevronRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="h-full w-full bg-white bedtime-mode:bg-slate-900 flex flex-col"
          >
            <div className="h-3 w-full bg-primary/20">
              <motion.div 
                initial={{ width: '60%' }} 
                animate={{ width: '100%' }} 
                className="h-full bg-primary" 
              />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto w-full space-y-12">
              <header className="text-center space-y-4">
                <div className="bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Wand2 className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-4xl md:text-5xl font-headline font-bold text-accent">
                  What kind of stories do you love? 🌟
                </h2>
              </header>

              <div className="grid grid-cols-2 gap-6 w-full">
                {MOODS.map((mood) => {
                  const isSelected = selectedMoods.includes(mood.id);
                  return (
                    <Card
                      key={mood.id}
                      onClick={() => toggleMood(mood.id)}
                      className={cn(
                        "p-8 rounded-[3rem] border-4 cursor-pointer transition-all duration-200 text-center space-y-4 relative group pressable",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-xl scale-[1.02]" 
                          : "border-slate-100 bedtime-mode:border-slate-800 hover:border-primary/20"
                      )}
                    >
                      {isSelected && (
                        <div className="absolute top-4 right-4 bg-primary text-white p-1 rounded-full">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                      <div className="text-6xl group-hover:scale-110 transition-transform">
                        {mood.emoji}
                      </div>
                      <p className="font-bold text-xl">{mood.label}</p>
                    </Card>
                  );
                })}
              </div>

              <Button
                onClick={handleFinish}
                className="h-20 px-16 text-3xl font-headline font-bold rounded-full bg-accent hover:bg-accent/90 shadow-2xl pressable"
              >
                START MY ADVENTURE! 🚀
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
