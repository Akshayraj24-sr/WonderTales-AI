
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  Save, 
  CheckCircle2, 
  Home,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/use-speech';
import { saveFavoriteStory } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { continueStory, type StoryOutput, type StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { useToast } from '@/hooks/use-toast';

interface StoryBookProps {
  story: StoryOutput;
  input: StoryInput;
  onReset: () => void;
}

export function StoryBook({ story: initialStory, input, onReset }: StoryBookProps) {
  const [story, setStory] = useState<StoryOutput>(initialStory);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const { speak, stop, speaking, supported } = useSpeech();
  const { toast } = useToast();

  const chapter = story[currentPage];
  const isLastKnownPage = currentPage === story.length - 1;
  const isFinalChapter = chapter.chapter_number === 5;

  const handleNext = () => {
    if (currentPage < story.length - 1) {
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

  const handleChoiceSelect = async (choiceText: string) => {
    setIsContinuing(true);
    try {
      const updatedStory = await continueStory({
        previousChapters: story,
        selectedChoice: choiceText,
        originalInput: input
      });
      setStory(updatedStory);
      setCurrentPage(updatedStory.length - 1);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! The magic flickered.",
        description: "Could not continue the story. Let's try again!",
      });
    } finally {
      setIsContinuing(false);
    }
  };

  const handleSave = () => {
    // In a real app, we'd save to Firestore here.
    saveFavoriteStory(input, story as any);
    setSaved(true);
    toast({
      title: "Story Saved!",
      description: "You can find this story in your magical library.",
    });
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
            onClick={handleSave} 
            disabled={saved}
            className={cn("font-bold gap-2 rounded-full border-primary/30", saved && "text-green-600 bg-green-50")}
          >
            {saved ? <CheckCircle2 className="h-5 w-5" /> : <Save className="h-5 w-5" />}
            {saved ? 'Saved!' : 'Save Tale'}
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
              {/* Illustration Side */}
              <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-slate-50 rounded-[2.5rem] p-8 relative overflow-hidden group">
                <div className="text-[10rem] mb-4 animate-float group-hover:scale-110 transition-transform">
                  {chapter.emoji_illustration}
                </div>
                {/* Visual placeholder for AI Image */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent pointer-events-none" />
                <div className="mt-4 text-center">
                  <span className="text-xs font-bold text-primary uppercase tracking-widest">Chapter {chapter.chapter_number}</span>
                  <h2 className="text-2xl font-headline font-bold text-accent mt-1">{chapter.chapter_title}</h2>
                </div>
              </div>

              {/* Text Side */}
              <div className="w-full md:w-1/2 flex flex-col justify-between py-4">
                <div className="space-y-8">
                  <p className="text-2xl md:text-3xl leading-relaxed font-body font-medium text-slate-800">
                    {chapter.story_text}
                  </p>
                  
                  {/* Interactive Choices */}
                  {isLastKnownPage && !isFinalChapter && (
                    <div className="space-y-4 pt-8 border-t border-slate-100">
                      <p className="text-lg font-bold text-primary flex items-center gap-2">
                        <Sparkles className="h-5 w-5" /> What should {input.characterName} do next?
                      </p>
                      <div className="grid gap-3">
                        {chapter.choices.map((choice) => (
                          <Button 
                            key={choice.id}
                            variant="outline"
                            disabled={isContinuing}
                            onClick={() => handleChoiceSelect(choice.text)}
                            className="h-auto py-4 px-6 rounded-2xl text-left justify-start text-lg font-bold border-2 hover:border-accent hover:bg-accent/5 transition-all"
                          >
                            {isContinuing ? <RefreshCw className="h-5 w-5 animate-spin mr-2" /> : "✨"} {choice.text}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isFinalChapter && isLastKnownPage && (
                    <div className="p-8 bg-green-50 rounded-[2rem] text-center border-2 border-green-100">
                      <Sparkles className="h-8 w-8 text-green-500 mx-auto mb-4" />
                      <h3 className="text-2xl font-headline font-bold text-green-800 mb-2">The End</h3>
                      <p className="text-green-700 font-medium">You completed this magical adventure! Why not start another one?</p>
                      <Button onClick={onReset} className="mt-6 rounded-full bg-green-600 hover:bg-green-700 font-bold px-8">Return to Dashboard</Button>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex justify-between items-center text-muted-foreground font-bold italic">
                  <span>Progress</span>
                  <div className="flex gap-2">
                    {[...Array(5)].map((_, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "h-2 w-8 rounded-full transition-all duration-300",
                          i < chapter.chapter_number ? "bg-accent" : "bg-slate-200"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-12">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={handlePrev} 
            disabled={currentPage === 0 || isFlipping || isContinuing}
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
            disabled={isLastKnownPage || isFlipping || isContinuing}
            className="h-16 w-16 rounded-full shadow-2xl bg-white hover:bg-primary/20 border-4 border-white"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        </div>
      </div>
    </div>
  );
}
