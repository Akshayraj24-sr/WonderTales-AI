"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight, BookOpen, Star, Rocket, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AvatarBuilder } from './AvatarBuilder';
import { cn } from '@/lib/utils';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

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
  const [step, setStep] = useState(0); // 0: Splash, 1: Welcome, 2: Magic Intro, 3: Meet You, 4: Age, 5: Moods
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  const [stars, setStars] = useState<{ left: string; top: string; size: string; duration: string; delay: string }[]>([]);

  useEffect(() => {
    setMounted(true);
    
    // Generate stars for splash
    const newStars = Array.from({ length: 60 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${2 + Math.random() * 1.5}px`,
      duration: `${1.5 + Math.random() * 2.5}s`,
      delay: `${Math.random() * 5}s`
    }));
    setStars(newStars);

    const saved = localStorage.getItem('wondertales_onboarding');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.name) setName(data.name);
      if (data.avatar) setSelectedAvatar(data.avatar);
    }

    // Auto-advance Splash
    if (step === 0) {
      const timer = setTimeout(() => {
        setStep(1);
      }, 3500); // 3s splash + 0.5s fade
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleNextStep = () => {
    haptic.tap();
    SoundEngine.play('tap');
    setStep(step + 1);
  };

  const handleAvatarComplete = (avatarString: string) => {
    setSelectedAvatar(avatarString);
    if (name.trim().length >= 2) {
      haptic.success();
      SoundEngine.play('success');
      setStep(4);
    }
  };

  const toggleMood = (moodId: string) => {
    haptic.tap();
    SoundEngine.play('tap');
    setSelectedMoods(prev => 
      prev.includes(moodId) ? prev.filter(m => m !== moodId) : [...prev, moodId]
    );
  };

  const handleFinish = () => {
    haptic.success();
    SoundEngine.play('success');
    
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
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full relative flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#0D0D2B] to-[#1A0533] z-[1100]"
          >
            {/* Twinkling Stars */}
            <div className="absolute inset-0 pointer-events-none">
              {stars.map((star, i) => (
                <div
                  key={i}
                  className="absolute bg-white rounded-full"
                  style={{
                    left: star.left,
                    top: star.top,
                    width: star.size,
                    height: star.size,
                    animation: `twinkle-star ${star.duration} ease-in-out infinite`,
                    animationDelay: star.delay,
                  } as any}
                />
              ))}
              {/* 3 Shooting Stars */}
              <div className="shooting-star-streak" style={{ animationDelay: '0s', top: '10%', right: '10%' }} />
              <div className="shooting-star-streak" style={{ animationDelay: '1.2s', top: '30%', right: '30%' }} />
              <div className="shooting-star-streak" style={{ animationDelay: '2.4s', top: '20%', right: '50%' }} />
            </div>

            <div className="relative z-10 space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                className="text-[80px] leading-none mb-4"
              >
                📖
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-white text-4xl md:text-5xl font-headline font-bold tracking-tight"
              >
                WonderTales
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="text-white text-lg font-medium"
              >
                Where YOU are the hero ✨
              </motion.p>
            </div>

            {/* White Fade Transition Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 1] }}
              transition={{ times: [0, 0.85, 1], duration: 3.5 }}
              className="absolute inset-0 bg-white pointer-events-none z-50"
            />
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-[#0D0D1A] relative overflow-y-auto"
          >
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

            <div className="space-y-6 z-10">
              <motion.div
                initial={{ scale: 0.5, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", damping: 12 }}
                className="text-9xl mb-4"
              >
                ✨
              </motion.div>
              <h1 className="text-6xl md:text-8xl font-headline font-bold text-white drop-shadow-2xl">
                Welcome to WonderTales
              </h1>
              <p className="text-2xl text-primary/80 font-medium italic">The magic is about to begin...</p>
              <Button 
                onClick={handleNextStep}
                className="mt-10 h-20 px-12 text-3xl font-headline font-bold rounded-full bg-primary text-primary-foreground hover:scale-110 transition-transform shadow-2xl pressable"
              >
                Let's Go! 🚀
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="magic-intro"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-indigo-900 to-purple-900 overflow-y-auto"
          >
            <div className="space-y-6 z-10 max-w-2xl">
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <BookOpen className="h-40 w-40 text-primary mx-auto drop-shadow-[0_0_30px_rgba(167,139,250,0.6)]" />
              </motion.div>
              <h2 className="text-5xl md:text-7xl font-headline font-bold text-white">
                Create magical stories
              </h2>
              <p className="text-2xl text-white/70 font-medium">Every adventure is written just for you, by the stars themselves.</p>
              <Button 
                onClick={handleNextStep}
                className="h-16 px-10 text-2xl font-bold rounded-full bg-accent hover:bg-accent/90 pressable"
              >
                I'm Ready! 📖
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-meet"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
            className="h-full w-full flex flex-col items-center justify-start sm:justify-center p-8 text-center relative overflow-y-auto bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95]"
          >
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="z-10 space-y-8 max-w-2xl w-full py-10"
            >
              <div className="space-y-2">
                <h1 className="text-5xl md:text-7xl font-headline font-bold text-white onboarding-logo drop-shadow-2xl">
                  Let's meet you!
                </h1>
                <p className="text-xl md:text-2xl text-white/80 font-medium italic">
                  Tell us about our newest hero ✨
                </p>
              </div>

              <Card className="glass border-none rounded-[3rem] p-8 md:p-10 shadow-2xl space-y-6 text-left">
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

        {step === 4 && (
          <motion.div
            key="step-age"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            className="h-full w-full bg-white bedtime-mode:bg-slate-900 flex flex-col"
          >
            <div className="h-3 w-full bg-primary/20 shrink-0">
              <motion.div 
                initial={{ width: 0 }} 
                animate={{ width: '60%' }} 
                className="h-full bg-primary" 
              />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-start sm:justify-center p-8 max-w-4xl mx-auto w-full space-y-12 overflow-y-auto py-12">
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
                      onClick={() => {
                        haptic.tap();
                        SoundEngine.play('tap');
                        setSelectedAge(age.id);
                      }}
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
                          <Rocket className="h-4 w-4" />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>

              <Button
                disabled={!selectedAge}
                onClick={handleNextStep}
                className="h-16 px-12 text-xl font-bold rounded-full bg-accent hover:bg-accent/90 shadow-xl disabled:bg-slate-200 disabled:text-slate-400 pressable shrink-0"
              >
                Almost There! <ChevronRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div
            key="step-mood"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="h-full w-full bg-white bedtime-mode:bg-slate-900 flex flex-col"
          >
            <div className="h-3 w-full bg-primary/20 shrink-0">
              <motion.div 
                initial={{ width: '60%' }} 
                animate={{ width: '100%' }} 
                className="h-full bg-primary" 
              />
            </div>

            <div className="flex-1 flex flex-col items-center justify-start sm:justify-center p-8 max-w-2xl mx-auto w-full space-y-12 overflow-y-auto py-12">
              <header className="text-center space-y-4">
                <div className="bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-10 w-10 text-primary" />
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
                          <Star className="h-4 w-4" />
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
                className="h-20 px-16 text-3xl font-headline font-bold rounded-full bg-accent hover:bg-accent/90 shadow-2xl pressable shrink-0"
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
