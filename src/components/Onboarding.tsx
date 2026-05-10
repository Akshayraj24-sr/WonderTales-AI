
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight, Wand2, Star, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface OnboardingProps {
  onComplete: () => void;
}

const AVATARS = ['🧙‍♂️', '👸', '🦸', '🧚', '🐉', '🚀', '🦊', '🧜‍♀️', '🦁', '🤖', '🧝', '🦄'];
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNextStep = () => setStep(step + 1);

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
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            className="h-full w-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden bg-gradient-to-br from-[#7C3AED] to-[#4C1D95]"
          >
            {/* Floating Emojis */}
            {['🌟', '🚀', '🐉', '🌈', '📖'].map((emoji, i) => (
              <div
                key={i}
                className="floating-emoji text-4xl"
                style={{
                  '--duration': `${5 + Math.random() * 5}s`,
                  '--delay': `${Math.random() * 5}s`,
                  '--x': `${Math.random() * 90}%`,
                } as any}
              >
                {emoji}
              </div>
            ))}

            <div className="z-10 space-y-8">
              <h1 className="text-6xl md:text-8xl font-headline font-bold text-white onboarding-logo">
                WonderTales ✨
              </h1>
              <p className="text-xl md:text-2xl text-white/60 font-medium max-w-md mx-auto leading-relaxed">
                Where every child is the hero of their own story
              </p>
              <Button
                onClick={handleNextStep}
                className="h-16 px-12 text-xl font-bold rounded-full bg-white text-[#7C3AED] hover:bg-white/90 shadow-2xl pressable"
              >
                Let's Begin! <ChevronRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%', opacity: 0 }}
            className="h-full w-full bg-white flex flex-col"
          >
            <div className="h-2 w-full bg-primary/20">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: '40%' }} />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto w-full space-y-12">
              <header className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-headline font-bold text-accent">
                  What's your name, little storyteller? 📖
                </h2>
              </header>

              <div className="w-full space-y-8">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Type your name here..."
                  className="h-20 text-3xl font-headline rounded-[2.5rem] border-primary/20 bg-slate-50 px-10 text-center focus:ring-4 focus:ring-primary/10 transition-all"
                />

                <div className="space-y-6">
                  <p className="text-center font-bold text-muted-foreground text-lg">Pick your avatar!</p>
                  <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex justify-center gap-4 px-4">
                      {AVATARS.map((avatar) => (
                        <button
                          key={avatar}
                          onClick={() => setSelectedAvatar(avatar)}
                          className={cn(
                            "text-5xl h-24 w-24 flex items-center justify-center rounded-full transition-all duration-200 pressable",
                            selectedAvatar === avatar 
                              ? "bg-primary/20 ring-4 ring-primary scale-110" 
                              : "bg-slate-50 hover:bg-slate-100"
                          )}
                        >
                          {avatar}
                        </button>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </div>
              </div>

              <Button
                disabled={name.trim().length < 2 || !selectedAvatar}
                onClick={handleNextStep}
                className="h-16 px-12 text-xl font-bold rounded-full bg-accent hover:bg-accent/90 shadow-xl disabled:bg-slate-200 disabled:text-slate-400 pressable"
              >
                Next <ChevronRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%', opacity: 0 }}
            className="h-full w-full bg-white flex flex-col"
          >
            <div className="h-2 w-full bg-primary/20">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: '70%' }} />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-3xl mx-auto w-full space-y-12">
              <header className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-headline font-bold text-accent">
                  How old are you? 🐣
                </h2>
                <p className="text-muted-foreground font-medium text-lg">This helps me write the perfect story for you!</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {AGE_GROUPS.map((age) => {
                  const isSelected = selectedAge === age.id;
                  return (
                    <Card
                      key={age.id}
                      onClick={() => setSelectedAge(age.id)}
                      className={cn(
                        "p-8 rounded-[2.5rem] border-4 cursor-pointer transition-all duration-300 text-center space-y-4 relative group pressable",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-lg scale-[1.05]" 
                          : "border-slate-100 hover:border-primary/20"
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
                Next <ChevronRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            className="h-full w-full bg-white flex flex-col"
          >
            <div className="h-2 w-full bg-primary/20">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: '100%' }} />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto w-full space-y-12">
              <header className="text-center space-y-4">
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
                        "p-8 rounded-[2.5rem] border-4 cursor-pointer transition-all duration-200 text-center space-y-4 relative group pressable",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-lg scale-[1.02]" 
                          : "border-slate-100 hover:border-primary/20"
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
                className="h-20 px-16 text-2xl font-headline font-bold rounded-full bg-accent hover:bg-accent/90 shadow-2xl pressable"
              >
                Start My Adventure! 🚀
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
