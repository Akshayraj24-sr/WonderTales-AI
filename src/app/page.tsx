"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Stars, Zap, ChevronRight, Wand2, ShieldCheck, Heart, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';
import { MagicalBanner } from '@/components/MagicalBanner';
import { AvatarBuilder } from '@/components/AvatarBuilder';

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

  const handleAvatarComplete = (avatarString: string) => {
    setSelectedAvatar(avatarString);
    if (name.trim().length >= 2) {
      handleJoinNow(avatarString);
    }
  };

  const handleJoinNow = (avatar: string) => {
    if (name.trim().length < 2 || !avatar) return;
    
    haptic.success();
    SoundEngine.play('success');
    setIsJoining(true);

    const onboardingData = {
      name,
      avatar: avatar,
    };
    localStorage.setItem('wondertales_onboarding', JSON.stringify(onboardingData));

    setTimeout(() => {
      router.push('/signup');
    }, 800);
  };

  if (isUserLoading || !mounted) return null;

  return (
    <div className="h-screen w-full relative overflow-hidden bg-[#0D0D1A] text-white flex flex-col">
      <MagicalBanner />

      <div className="flex-1 overflow-y-auto relative z-10 flex flex-col">
        <nav className="relative z-50 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto w-full shrink-0">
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

        <main className="relative z-10 flex flex-col items-center justify-center p-4 pt-10 pb-20 text-center flex-1">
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

                <Card className="glass border-none rounded-[3rem] p-8 md:p-12 shadow-2xl space-y-8">
                  <div className="space-y-6">
                    <p className="text-xl font-bold text-white/90">What is your hero name? 📖</p>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Type your name..."
                      className="h-16 text-2xl font-headline rounded-2xl border-white/20 bg-white/10 text-white placeholder:text-white/40 text-center focus:ring-4 focus:ring-white/20 transition-all"
                    />
                  </div>

                  <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10">
                    <p className="text-xl font-bold text-white/90 mb-6 flex items-center justify-center gap-2">
                      <User className="h-6 w-6" /> Build Your Magical Avatar
                    </p>
                    <AvatarBuilder onComplete={handleAvatarComplete} initialAvatar={selectedAvatar || undefined} />
                  </div>

                  <div className="flex items-center justify-center gap-2 text-white/40 text-sm italic">
                    <Sparkles className="h-4 w-4" /> Pick a character and magical powers!
                  </div>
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

        <footer className="relative z-10 py-12 border-t border-white/10 bg-black/20 backdrop-blur-md shrink-0">
          <div className="container mx-auto px-4 text-center">
            <p className="text-white/40 font-bold tracking-widest text-xs uppercase">© 2025 WonderTales AI • THE ADVENTURE NEVER ENDS</p>
          </div>
        </footer>
      </div>
    </div>
  );
}