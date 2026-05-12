
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Stars, Zap, ChevronRight, Wand2, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

const AVATARS = ['🧙‍♂️', '👸', '🦸', '🧚', '🐉', '🚀', '🦊', '🧜‍♀️', '🦁', '🤖', '🧝', '🦄'];

export default function LandingPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleJoinNow = () => {
    if (name.trim().length < 2 || !selectedAvatar) return;
    
    haptic.success();
    SoundEngine.play('success');
    setIsJoining(true);

    // Save choice to local storage for signup page to pick up
    const onboardingData = {
      name,
      avatar: selectedAvatar,
    };
    localStorage.setItem('wondertales_onboarding', JSON.stringify(onboardingData));

    setTimeout(() => {
      router.push('/signup');
    }, 800);
  };

  if (isUserLoading || !mounted) return null;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] text-white">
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

      <nav className="relative z-50 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
            <Stars className="h-10 w-10 text-primary" />
          </motion.div>
          <span className="text-3xl md:text-4xl font-headline font-bold text-white tracking-tight">WonderTales</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-bold text-lg rounded-full px-8 hover:bg-white/10 text-white pressable">Login</Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col items-center justify-center p-4 pt-10 pb-32 text-center">
        <AnimatePresence mode="wait">
          {!isJoining ? (
            <motion.div 
              key="picker"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
              className="z-10 space-y-10 max-w-2xl w-full"
            >
              <div className="space-y-4">
                <h1 className="text-6xl md:text-8xl font-headline font-bold text-white onboarding-logo drop-shadow-2xl">
                  WonderTales
                </h1>
                <p className="text-2xl md:text-3xl text-white/80 font-medium italic">
                  Create your magical identity! ✨
                </p>
              </div>

              <Card className="glass border-none rounded-[3rem] p-8 md:p-10 shadow-2xl space-y-8">
                <div className="space-y-6">
                  <p className="text-xl font-bold text-white/90">What is your hero name? 📖</p>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Type your name..."
                    className="h-16 text-2xl font-headline rounded-2xl border-white/20 bg-white/10 text-white placeholder:text-white/40 text-center focus:ring-4 focus:ring-white/20 transition-all"
                  />
                </div>

                <div className="space-y-6">
                  <p className="text-xl font-bold text-white/90">Pick your avatar! 🧙‍♂️</p>
                  <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex gap-4 px-2">
                      {AVATARS.map((avatar) => (
                        <button
                          key={avatar}
                          onClick={() => {
                            setSelectedAvatar(avatar);
                            haptic.tap();
                            SoundEngine.play('tap');
                          }}
                          className={cn(
                            "text-6xl h-24 w-24 flex items-center justify-center rounded-full transition-all duration-300 pressable shrink-0",
                            selectedAvatar === avatar 
                              ? "bg-white/30 ring-4 ring-white scale-110 shadow-[0_0_20px_rgba(255,255,255,0.4)]" 
                              : "bg-black/10 hover:bg-white/10"
                          )}
                        >
                          {avatar}
                        </button>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </div>

                <Button
                  disabled={name.trim().length < 2 || !selectedAvatar}
                  onClick={handleJoinNow}
                  className={cn(
                    "w-full h-20 text-3xl font-headline font-bold rounded-full transition-all shadow-2xl overflow-hidden relative",
                    name.trim().length >= 2 && selectedAvatar 
                      ? "bg-white text-[#7C3AED] hover:scale-105 active:scale-95" 
                      : "bg-white/20 text-white/40"
                  )}
                >
                  <span className="flex items-center gap-3">
                    JOIN THE MAGIC! <Zap className="h-8 w-8 fill-current" />
                  </span>
                  
                  {name.trim().length >= 2 && selectedAvatar && (
                    <motion.div
                      className="absolute inset-0 bg-white/20"
                      animate={{ opacity: [0, 0.4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </Button>
              </Card>

              <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-white/60 font-bold uppercase tracking-widest text-sm pt-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-6 w-6 text-green-400" />
                  100% Child-Safe
                </div>
                <div className="hidden md:block w-2 h-2 rounded-full bg-white/20" />
                <div className="flex items-center gap-2">
                  <Heart className="h-6 w-6 text-pink-400" />
                  Made for Families
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="portal"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 5, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="fixed inset-0 z-[100] bg-white flex items-center justify-center"
            >
              <Sparkles className="h-20 w-20 text-accent animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 py-16 border-t border-white/10 bg-black/20 backdrop-blur-md">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white/40 font-bold tracking-widest text-xs uppercase">© 2025 WonderTales AI • THE ADVENTURE NEVER ENDS</p>
        </div>
      </footer>
    </div>
  );
}
