
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  Save, 
  Home,
  Sparkles,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/use-speech';
import { cn } from '@/lib/utils';
import { type StoryOutput, type StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { updateStreak } from '@/lib/streak';

interface StoryBookProps {
  story: StoryOutput;
  input: StoryInput;
  onReset: () => void;
  existingStoryId?: string;
}

export function StoryBook({ story, input, onReset, existingStoryId }: StoryBookProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { speak, stop, speaking, supported } = useSpeech();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();

  const isAncient = !!input.traditionalTheme && input.traditionalTheme !== 'None' && input.traditionalTheme !== '';
  const chapter = story.chapters[currentPage];
  const isLastPage = currentPage === story.chapters.length - 1;

  // Auto-save progress to Firestore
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

  // Handle streak update when reaching the last page
  useEffect(() => {
    if (isLastPage) {
      const { newStreak } = updateStreak();
      // Dispatch storage event manually for same-window detection in Dashboard
      window.dispatchEvent(new Event('storage'));
    }
  }, [isLastPage]);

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
      
      // Sanitizing input: Firestore does not allow 'undefined' values.
      // We filter out any keys that have undefined values.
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

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 space-y-8">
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
              onClick={() => speaking ? stop() : speak(chapter.story_text)}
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
            <Card className="storybook-page min-h-[600px] shadow-2xl rounded-[3.5rem] p-8 md:p-16 flex flex-col md:flex-row gap-10 border-8 border-white">
              <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-slate-50 rounded-[2.5rem] p-8 relative overflow-hidden group">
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
                  <p className="text-2xl md:text-3xl leading-relaxed font-body font-medium text-slate-800">
                    {chapter.story_text}
                  </p>
                  
                  {isLastPage && (
                    <div className="p-8 bg-primary/10 rounded-[2rem] text-center border-2 border-primary/20">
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
                      <Button onClick={onReset} className="mt-6 rounded-full bg-accent hover:bg-accent/90 font-bold px-8">Return to Hub</Button>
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
                          i <= currentPage ? "bg-accent" : "bg-slate-200"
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
            className="h-16 w-16 rounded-full shadow-2xl bg-white hover:bg-primary/20 border-4 border-white"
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
            className="h-16 w-16 rounded-full shadow-2xl bg-white hover:bg-primary/20 border-4 border-white"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        </div>
      </div>
    </div>
  );
}
