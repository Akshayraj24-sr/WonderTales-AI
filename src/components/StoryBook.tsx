"use client"

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  Save, 
  Home,
  Sparkles,
  Calendar,
  X,
  Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/use-speech';
import { cn } from '@/lib/utils';
import { type StoryOutput, type StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { updateStreak, getStreakData } from '@/lib/streak';
import { addXP, isNewMood, updateUsedMood, getLevelInfo } from '@/lib/xp';
import { playLevelUpSound } from '@/lib/audio-utils';

interface StoryBookProps {
  story: StoryOutput;
  input: StoryInput;
  onReset: () => void;
  existingStoryId?: string;
  bedtimeMode?: boolean;
}

export function StoryBook({ story, input, onReset, existingStoryId, bedtimeMode }: StoryBookProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [xpToasts, setXpToasts] = useState<{ id: string; text: string }[]>([]);
  const [showLevelUp, setShowLevelUp] = useState<{ emoji: string; name: string } | null>(null);
  const [showBedtimeFinish, setShowBedtimeFinish] = useState(false);
  const xpGrantedRef = useRef(false);

  const { speak, stop, speaking, supported } = useSpeech();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();

  const isAncient = !!input.traditionalTheme && input.traditionalTheme !== 'None' && input.traditionalTheme !== '';
  const chapter = story.chapters[currentPage];
  const isLastPage = currentPage === story.chapters.length - 1;

  // Auto-save progress
  useEffect(() => {
    if (!user || !db || !existingStoryId) return;

    const saveProgress = async () => {
      const storyRef = doc(db, 'users', user.uid, 'childProfiles', 'default', 'stories', existingStoryId);
      await setDoc(storyRef, {
        lastReadChapter: currentPage + 1,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    };

    saveProgress();
  }, [currentPage, user, db, existingStoryId]);

  useEffect(() => {
    if (isLastPage && !xpGrantedRef.current) {
      xpGrantedRef.current = true;
      const { newStreak } = updateStreak();
      const currentMood = input.storyStyle || 'None';
      const moodIsNew = isNewMood(currentMood);
      
      let baseXP = 50;
      let streakBonus = newStreak > 0 ? 20 : 0;
      let moodBonus = moodIsNew ? 15 : 0;
      
      updateUsedMood(currentMood);
      const { leveledUp, newLevel } = addXP(baseXP + streakBonus + moodBonus);
      
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('xp-update'));

      const toasts = [{ id: 'base', text: `+${baseXP} XP ✨` }];
      if (streakBonus) toasts.push({ id: 'streak', text: `+${streakBonus} Streak Bonus 🔥` });
      if (moodBonus) toasts.push({ id: 'mood', text: `+${moodBonus} New Mood Bonus 🌟` });

      toasts.forEach((t, i) => {
        setTimeout(() => {
          setXpToasts(prev => [...prev, t]);
          setTimeout(() => {
            setXpToasts(prev => prev.filter(x => x.id !== t.id));
          }, 2500);
        }, i * 400);
      });

      if (leveledUp) {
        setTimeout(() => {
          setShowLevelUp({ emoji: newLevel.emoji, name: newLevel.name });
          playLevelUpSound();
          if (typeof window !== 'undefined' && (window as any).confetti) {
            (window as any).confetti({
              particleCount: 200,
              spread: 100,
              origin: { y: 0.6 }
            });
          }
        }, 1500);
      }
    }
  }, [isLastPage, input.storyStyle]);

  const handleNext = () => {
    if (currentPage < story.chapters.length - 1) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(p => p + 1);
        setIsFlipping(false);
        stop();
      }, 300);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(p => p - 1);
        setIsFlipping(false);
        stop();
      }, 300);
    }
  };

  const handleManualSave = async () => {
    if (!user || !db) return;
    setIsSaving(true);
    try {
      const storyId = existingStoryId || crypto.randomUUID();
      const storyRef = doc(db, 'users', user.uid, 'childProfiles', 'default', 'stories', storyId);
      
      const sanitizedInput = Object.fromEntries(
        Object.entries(input).filter(([_, value]) => value !== undefined)
      );

      await setDoc(storyRef, {
        id: storyId,
        title: story.title,
        summary: story.summary,
        input: sanitizedInput,
        chapters: story.chapters,
        isCompleted: isLastPage,
        isAncient,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        generatedByUserId: user.uid,
        childId: 'default'
      });

      toast({
        title: "Tale Saved!",
        description: isAncient ? "The first part of your epic is safe in the library." : "Your magical adventure is saved.",
      });
    } catch (e: any) {
      console.error('Save error:', e);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: e.message || "Could not save your tale.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinish = () => {
    if (bedtimeMode) {
      setShowBedtimeFinish(true);
    } else {
      onReset();
    }
  };

  const handleSpeak = () => {
    if (speaking) {
      stop();
    } else {
      speak(chapter.story_text, bedtimeMode ? { rate: 0.75, pitch: 0.9 } : undefined);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 space-y-8 relative">
      {/* Bedtime Finish Overlay */}
      <AnimatePresence>
        {showBedtimeFinish && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[300] bg-[#0D0D1A] flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Moon className="h-24 w-24 text-[#9B72CF] mb-8 animate-pulse mx-auto" />
              <h2 className="text-5xl font-headline font-bold text-[#E8E8F0] mb-4">Sweet dreams! 😴</h2>
              <p className="text-xl text-[#9B72CF] mb-12 max-w-md">
                Lower your screen brightness for the best bedtime experience 🌟
              </p>
              <Button 
                onClick={onReset}
                variant="outline"
                className="rounded-full border-[#9B72CF] text-[#9B72CF] hover:bg-[#9B72CF]/10 px-12 h-14 text-lg font-bold"
              >
                Return to Hub
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-[100] pointer-events-none">
        <AnimatePresence>
          {xpToasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="bg-white/90 bedtime-mode:bg-slate-800/90 backdrop-blur-md px-6 py-3 rounded-full shadow-lg border border-primary/20 text-lg font-bold text-accent"
            >
              {toast.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showLevelUp && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white bedtime-mode:bg-slate-900 rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-400 via-primary to-purple-400" />
              <h2 className="text-3xl font-headline font-bold text-accent mb-4">Level Up! 🎉</h2>
              <div className="text-[80px] mb-6 leading-none">{showLevelUp.emoji}</div>
              <p className="text-2xl font-bold text-primary mb-8">{showLevelUp.name}</p>
              <Button 
                onClick={() => setShowLevelUp(null)}
                className="w-full rounded-full h-14 text-lg font-bold bg-accent hover:bg-accent/90"
              >
                Keep Reading!
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onReset} className="text-accent font-bold gap-2 rounded-full hover:bg-accent/10">
          <Home className="h-5 w-5" /> Hub
        </Button>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleManualSave} 
            disabled={isSaving}
            className="font-bold gap-2 rounded-full border-primary/30"
          >
            <Save className="h-5 w-5" />
            {isSaving ? 'Saving...' : 'Save Progress'}
          </Button>
          {supported && (
            <Button 
              variant="secondary" 
              onClick={handleSpeak}
              className="font-bold gap-2 rounded-full bg-primary/20 text-accent hover:bg-primary/30"
            >
              {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              {speaking ? 'Stop' : 'Read Aloud'}
            </Button>
          )}
        </div>
      </div>

      <div className="relative perspective-1000">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0, rotateY: -90 }}
            transition={{ duration: 0.6 }}
            className="w-full"
          >
            <Card className="storybook-page min-h-[600px] shadow-2xl rounded-[3.5rem] p-8 md:p-16 flex flex-col md:flex-row gap-10 border-8 border-white bedtime-mode:border-slate-800">
              <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-slate-50 bedtime-mode:bg-slate-800/50 rounded-[2.5rem] p-8 relative overflow-hidden group">
                <div className="text-[10rem] mb-4 animate-float group-hover:scale-110 transition-transform">
                  {chapter.emoji_illustration}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent pointer-events-none" />
                <div className="mt-4 text-center">
                  <span className="text-xs font-bold text-primary uppercase tracking-widest">
                    Chapter {chapter.chapter_number}
                  </span>
                  <h2 className="text-2xl font-headline font-bold text-accent mt-1">{chapter.chapter_title}</h2>
                </div>
              </div>

              <div className="w-full md:w-1/2 flex flex-col justify-between py-4">
                <div className="space-y-8">
                  <p className="text-2xl md:text-3xl leading-relaxed font-body font-medium text-slate-800 bedtime-mode:text-slate-200">
                    {chapter.story_text}
                  </p>
                  
                  {isLastPage && (
                    <div className="p-8 bg-primary/10 bedtime-mode:bg-slate-800 rounded-[2rem] text-center border-2 border-primary/20">
                      {isAncient ? (
                        <>
                          <Calendar className="h-8 w-8 text-primary mx-auto mb-4" />
                          <h3 className="text-2xl font-headline font-bold text-accent mb-2">Episode Complete</h3>
                          <p className="text-muted-foreground font-medium">
                            You've finished today's installment of the {input.traditionalTheme}! 
                            Come back tomorrow to continue this epic legend.
                          </p>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-8 w-8 text-yellow-500 mx-auto mb-4" />
                          <h3 className="text-2xl font-headline font-bold text-accent mb-2">The End</h3>
                          <p className="text-muted-foreground font-medium">You completed this magical adventure!</p>
                        </>
                      )}
                      <Button onClick={handleFinish} className="mt-6 rounded-full bg-accent hover:bg-accent/90 font-bold px-8">Return to Hub</Button>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex justify-between items-center text-muted-foreground font-bold italic">
                  <span>{isAncient ? 'Daily Part' : 'Story Progress'}</span>
                  <div className="flex gap-2">
                    {story.chapters.map((_, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "h-2 w-8 rounded-full transition-all duration-300",
                          i <= currentPage ? "bg-accent" : "bg-slate-200 bedtime-mode:bg-slate-700"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-12">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={handlePrev} 
            disabled={currentPage === 0 || isFlipping}
            className="h-16 w-16 rounded-full shadow-2xl bg-white bedtime-mode:bg-slate-800 hover:bg-primary/20 border-4 border-white bedtime-mode:border-slate-800"
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-12">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={handleNext} 
            disabled={isLastPage || isFlipping}
            className="h-16 w-16 rounded-full shadow-2xl bg-white bedtime-mode:bg-slate-800 hover:bg-primary/20 border-4 border-white bedtime-mode:border-slate-800"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        </div>
      </div>
    </div>
  );
}
