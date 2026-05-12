"use client"

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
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
  Moon,
  Star,
  Heart,
  Brain,
  Clock,
  ArrowLeft,
  ArrowRight,
  Share2,
  BookOpen,
  Copy,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/use-speech';
import { cn } from '@/lib/utils';
import { type StoryOutput, type StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { extractStoryMemory } from '@/ai/flows/ai-extract-memory-flow';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { updateStreak, getStreakData } from '@/lib/streak';
import { addXP, isNewMood, updateUsedMood, getLevelInfo, getXPData } from '@/lib/xp';
import { saveStoryMemory } from '@/lib/universe';
import { SoundEngine } from '@/lib/sound-engine';
import { StoryQuiz } from './StoryQuiz';
import { haptic } from '@/lib/haptics';
import { generateShareImage, generateStoryPdf, copyStoryToClipboard } from '@/lib/export-utils';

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
  const [rating, setRating] = useState<number>(0);
  const [quizPhase, setQuizPhase] = useState(false);
  const [textSize, setTextSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [showHints, setShowHints] = useState(true);
  const xpGrantedRef = useRef(false);
  const memoryExtractedRef = useRef(false);

  const { speak, stop, speaking, supported } = useSpeech();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();

  // Get user details for export
  const xpStats = getXPData();
  const userLevel = getLevelInfo(xpStats.totalXP);
  const onboardingData = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('wondertales_onboarding') || '{}') : {};
  const displayName = onboardingData.name || 'Hero';
  const displayAvatar = onboardingData.avatar || '🌟';

  useEffect(() => {
    const saved = localStorage.getItem('wondertales_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.textSize) setTextSize(parsed.textSize);
      } catch (e) {}
    }

    const hintTimer = setTimeout(() => setShowHints(false), 3000);

    // Show easter egg notification if present
    if (story.referencedUniverseCharacter) {
      setTimeout(() => {
        toast({
          title: "✨ Easter egg!",
          description: `${story.referencedUniverseCharacter} appears in this story!`,
        });
      }, 2000);
    }

    return () => clearTimeout(hintTimer);
  }, []);

  const isAncient = !!input.traditionalTheme && input.traditionalTheme !== 'None' && input.traditionalTheme !== '';
  const chapter = story.chapters[currentPage];
  const isLastPage = currentPage === story.chapters.length - 1;

  useEffect(() => {
    if (isLastPage && !xpGrantedRef.current) {
      xpGrantedRef.current = true;
      haptic.completion();
      SoundEngine.play('success');
      
      const { newStreak, milestoneReached } = updateStreak();
      const currentMood = input.storyStyle || 'None';
      const moodIsNew = isNewMood(currentMood);
      
      let baseXP = 50;
      let streakBonus = newStreak > 0 ? 20 : 0;
      let moodBonus = moodIsNew ? 15 : 0;
      
      if (newStreak > 0) SoundEngine.play('streak');
      
      // Dispatch milestone event if hit
      if (milestoneReached) {
        window.dispatchEvent(new CustomEvent('milestone-reached', { detail: { newStreak } }));
      }
      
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
          SoundEngine.play('xp');
          setTimeout(() => {
            setXpToasts(prev => prev.filter(x => x.id !== t.id));
          }, 2500);
        }, i * 400);
      });

      if (leveledUp) {
        setTimeout(() => {
          haptic.success();
          SoundEngine.play('levelUp');
          setShowLevelUp({ emoji: newLevel.emoji, name: newLevel.name });
          if (typeof window !== 'undefined' && (window as any).confetti) {
            (window as any).confetti({
              particleCount: 200,
              spread: 100,
              origin: { y: 0.6 }
            });
          }
        }, 1500);
      }

      // Story Universe Memory Extraction
      if (!memoryExtractedRef.current) {
        memoryExtractedRef.current = true;
        const fullText = story.chapters.map(c => c.story_text).join(' ');
        extractStoryMemory({ fullStoryText: fullText }).then(memory => {
          saveStoryMemory(memory);
        }).catch(err => console.error("Memory extraction failed", err));
      }
    }
  }, [isLastPage, input.storyStyle]);

  const createSparkles = (x: number, y: number) => {
    for (let i = 0; i < 3; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'sparkle-particle text-lg';
      sparkle.innerText = '⭐';
      sparkle.style.left = `${x + (Math.random() - 0.5) * 40}px`;
      sparkle.style.top = `${y}px`;
      document.body.appendChild(sparkle);
      
      setTimeout(() => sparkle.remove(), 600);
    }
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (currentPage < story.chapters.length - 1) {
      if (e) createSparkles(e.clientX, e.clientY);
      haptic.tap();
      SoundEngine.play('pageFlip');
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(p => p + 1);
        setIsFlipping(false);
        stop();
      }, 300);
    }
  };

  const handlePrev = (e?: React.MouseEvent) => {
    if (currentPage > 0) {
      if (e) createSparkles(e.clientX, e.clientY);
      haptic.tap();
      SoundEngine.play('pageFlip');
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(p => p - 1);
        setIsFlipping(false);
        stop();
      }, 300);
    }
  };

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 50;
    const velocity = Math.abs(info.velocity.x);
    
    if (info.offset.x < -threshold && velocity > 0.3) {
      handleNext();
    } else if (info.offset.x > threshold && velocity > 0.3) {
      handlePrev();
    }
  };

  const handleManualSave = async (userRating?: number) => {
    if (!user || !db) return;
    setIsSaving(true);
    haptic.tap();
    SoundEngine.play('tap');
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
        isCompleted: true,
        isAncient,
        rating: userRating || rating || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        generatedByUserId: user.uid,
        childId: 'default'
      }, { merge: true });

      toast({
        title: "Tale Saved! ❤️",
        description: "Your adventure is safe in the Great Library.",
      });
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Could not save.",
        description: e.message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinish = () => {
    haptic.tap();
    SoundEngine.play('tap');
    if (bedtimeMode) {
      setShowBedtimeFinish(true);
    } else {
      onReset();
    }
  };

  const handleSpeak = () => {
    haptic.tap();
    SoundEngine.play('tap');
    if (speaking) {
      stop();
    } else {
      speak(chapter.story_text, { 
        lang: input.language,
        characterType: input.characterType,
        rate: bedtimeMode ? 0.75 : undefined, 
        pitch: bedtimeMode ? 0.9 : undefined 
      });
    }
  };

  const handleStartQuiz = () => {
    haptic.tap();
    SoundEngine.play('tap');
    setQuizPhase(true);
  };

  const handleQuizComplete = (score: number, xp: number) => {
    setQuizPhase(false);
    SoundEngine.play('success');
    toast({
      title: score === 3 ? "Perfect Quiz Score!" : "Quiz Complete!",
      description: `You earned +${xp} XP bonus!`,
    });
    setXpToasts(prev => [...prev, { id: `quiz-${Date.now()}`, text: `+${xp} Quiz Bonus 🧠` }]);
    if (score === 3) {
      haptic.success();
      SoundEngine.play('badge');
      if (typeof window !== 'undefined' && (window as any).confetti) {
        (window as any).confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }
  };

  const handleShareImage = () => {
    haptic.tap();
    SoundEngine.play('tap');
    generateShareImage(story, input, displayName, displayAvatar, userLevel);
    toast({ title: "Story card saved! Share it with family 💜" });
  };

  const handleDownloadPdf = () => {
    haptic.tap();
    SoundEngine.play('tap');
    generateStoryPdf(story, displayName, displayAvatar, userLevel);
    toast({ title: "Magical PDF created! 📚" });
  };

  const handleCopyText = () => {
    haptic.tap();
    SoundEngine.play('tap');
    copyStoryToClipboard(story).then((success) => {
      if (success) toast({ title: "Story copied to clipboard! 📋" });
    });
  };

  const fullStoryText = story.chapters.map(c => c.story_text).join(' ');

  const textClass = cn(
    "leading-relaxed font-body font-medium text-foreground",
    textSize === 'small' ? 'text-lg md:text-xl' : textSize === 'medium' ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'
  );

  const getReadingTime = () => {
    const age = input.ageGroup || '6-8';
    if (age === '3-5') return '~1 min';
    if (age === '6-8') return '~2 min';
    return '~4 min';
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-4 space-y-8 relative">
      <AnimatePresence>
        {showBedtimeFinish && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[300] bg-[#0D0D1A] flex flex-col items-center justify-center p-8 text-center">
            <Moon className="h-24 w-24 text-[#9B72CF] mb-8 animate-pulse" />
            <h2 className="text-5xl font-headline font-bold text-[#E8E8F0] mb-4">Sweet dreams! 😴</h2>
            <p className="text-xl text-[#9B72CF] mb-12 max-w-md">Lower your screen brightness for the best bedtime experience 🌟</p>
            <Button onClick={onReset} variant="outline" className="rounded-full border-[#9B72CF] text-[#9B72CF] hover:bg-[#9B72CF]/10 px-12 h-14 text-lg font-bold pressable">Return to Hub</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-[100] pointer-events-none">
        <AnimatePresence>
          {xpToasts.map(toast => (
            <motion.div key={toast.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="bg-white/90 bedtime-mode:bg-slate-800/90 backdrop-blur-md px-6 py-3 rounded-full shadow-lg border border-primary/20 text-lg font-bold text-accent">
              {toast.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showLevelUp && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl overflow-hidden">
              <h2 className="text-3xl font-headline font-bold text-accent mb-4">Level Up! 🎉</h2>
              <div className="text-[80px] mb-6 leading-none">{showLevelUp.emoji}</div>
              <p className="text-2xl font-bold text-primary mb-8">{showLevelUp.name}</p>
              <Button onClick={() => { haptic.tap(); SoundEngine.play('tap'); setShowLevelUp(null); }} className="w-full rounded-full h-14 text-lg font-bold bg-accent pressable">Keep Reading!</Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => handleManualSave()} disabled={isSaving} className="font-bold gap-2 rounded-full pressable">
          <Save className="h-5 w-5" /> {isSaving ? 'Saving...' : 'Save Tale'}
        </Button>
        {supported && (
          <Button variant="secondary" onClick={handleSpeak} className="font-bold gap-2 rounded-full pressable">
            {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            {speaking ? 'Stop' : 'Read Aloud'}
          </Button>
        )}
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          {quizPhase ? (
            <motion.div key="quiz" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <StoryQuiz fullStoryText={fullStoryText} onComplete={handleQuizComplete} />
            </motion.div>
          ) : (
            <motion.div 
              key={currentPage} 
              initial={{ opacity: 0, x: isFlipping ? 50 : 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: isFlipping ? -50 : -20 }} 
              transition={{ duration: 0.4 }} 
              className="w-full"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
            >
              <Card className="storybook-page min-h-[550px] shadow-2xl rounded-[3.5rem] p-8 md:p-14 flex flex-col lg:flex-row gap-10 border-8 border-white bedtime-mode:border-slate-800 select-none">
                <div className="w-full lg:w-1/2 flex flex-col items-center justify-center bg-slate-50 bedtime-mode:bg-slate-800/50 rounded-[2.5rem] p-8 h-fit lg:h-auto pointer-events-none">
                  <div className="text-[8rem] lg:text-[10rem] mb-4 animate-float">{chapter.emoji_illustration}</div>
                  <div className="mt-4 text-center">
                    <span className="text-xs font-bold text-primary uppercase tracking-widest">Chapter {chapter.chapter_number}</span>
                    <h2 className="text-2xl font-headline font-bold text-accent mt-1">{chapter.chapter_title}</h2>
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-muted-foreground mt-2">
                      <Clock className="h-3 w-3" /> Reading time: {getReadingTime()}
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-1/2 flex flex-col justify-between py-4">
                  <div className="space-y-8">
                    <p className={textClass}>
                      {chapter.story_text}
                    </p>
                    
                    {isLastPage && (
                      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="p-8 bg-primary/10 bedtime-mode:bg-slate-800 rounded-[2rem] text-center border-2 border-primary/20 space-y-6">
                        <div className="space-y-2">
                          <Sparkles className="h-8 w-8 text-yellow-500 mx-auto" />
                          <h3 className="text-3xl font-headline font-bold text-accent">The End 🌟</h3>
                          <p className="text-muted-foreground font-medium">Ready for a challenge?</p>
                        </div>

                        <div className="flex flex-col gap-3">
                          <Button onClick={handleStartQuiz} className="w-full rounded-full bg-accent font-bold h-14 text-lg gap-2 shadow-lg pressable">
                            <Brain className="h-6 w-6" /> Take Story Quiz!
                          </Button>
                          
                          <div className="pt-4 border-t border-primary/10 space-y-4">
                            <p className="text-sm font-bold text-muted-foreground uppercase">Rate this adventure</p>
                            <div className="flex justify-center gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() => {
                                    setRating(star);
                                    handleManualSave(star);
                                  }}
                                  className="transition-transform active:scale-90 hover:scale-110 pressable"
                                >
                                  <Star className={cn("h-8 w-8 transition-colors", star <= rating ? "text-yellow-400 fill-yellow-400" : "text-slate-300")} />
                                </button>
                              ))}
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2">
                              <Button onClick={handleShareImage} variant="outline" className="rounded-full font-bold h-12 gap-2 pressable text-sm">
                                <Share2 className="h-4 w-4" /> Share Story
                              </Button>
                              <Button onClick={handleDownloadPdf} variant="outline" className="rounded-full font-bold h-12 gap-2 pressable text-sm">
                                <BookOpen className="h-4 w-4" /> Save PDF
                              </Button>
                            </div>
                            <Button onClick={handleCopyText} variant="ghost" className="w-full text-[10px] font-bold text-muted-foreground gap-1 pressable uppercase">
                              <Copy className="h-3 w-3" /> Copy Story Text
                            </Button>

                            <Button variant="ghost" onClick={handleFinish} className="font-bold underline text-muted-foreground pressable">Return to Dashboard</Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {!isLastPage && (
                    <div className="mt-8 flex justify-between items-center text-muted-foreground font-bold italic">
                      <span>Adventure Progress</span>
                      <div className="flex gap-2">
                        {story.chapters.map((_, i) => (
                          <div key={i} className={cn("h-2 w-6 rounded-full", i <= currentPage ? "bg-accent" : "bg-primary/20")} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {!quizPhase && (
          <>
            <AnimatePresence>
              {showHints && (
                <>
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0 }}
                    className="fixed left-4 top-1/2 -translate-y-1/2 z-50 text-accent/40 flex flex-col items-center gap-2"
                  >
                    <ArrowLeft className="h-10 w-10 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Swipe</span>
                  </motion.div>
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0 }}
                    className="fixed right-4 top-1/2 -translate-y-1/2 z-50 text-accent/40 flex flex-col items-center gap-2"
                  >
                    <ArrowRight className="h-10 w-10 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Swipe</span>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <div className="absolute top-1/2 -translate-y-1/2 -left-4 lg:-left-12 hidden md:block">
              <Button variant="secondary" size="icon" onClick={(e) => handlePrev(e)} disabled={currentPage === 0 || isFlipping} className="h-16 w-16 rounded-full shadow-xl bg-white bedtime-mode:bg-slate-800 border-4 border-white bedtime-mode:border-slate-800 pressable">
                <ChevronLeft className="h-8 w-8" />
              </Button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 -right-4 lg:-right-12 hidden md:block">
              <Button variant="secondary" size="icon" onClick={(e) => handleNext(e)} disabled={isLastPage || isFlipping} className="h-16 w-16 rounded-full shadow-xl bg-white bedtime-mode:bg-slate-800 border-4 border-white bedtime-mode:border-slate-800 pressable">
                <ChevronRight className="h-8 w-8" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
