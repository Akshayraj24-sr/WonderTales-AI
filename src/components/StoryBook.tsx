"use client"

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Save, CheckCircle2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSpeech } from '@/hooks/use-speech';
import { saveFavoriteStory } from '@/lib/storage';
import { cn } from '@/lib/utils';
import type { StoryOutput, StoryInput } from '@/ai/flows/ai-story-generation-flow';

interface StoryBookProps {
  story: StoryOutput;
  input: StoryInput;
  onReset: () => void;
}

export function StoryBook({ story, input, onReset }: StoryBookProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [saved, setSaved] = useState(false);
  const { speak, stop, speaking, supported } = useSpeech();

  const chapter = story[currentPage];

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

  const handleSave = () => {
    saveFavoriteStory(input, story);
    setSaved(true);
  };

  useEffect(() => {
    // Reset saved status for new stories if handled elsewhere, 
    // but here we just show feedback.
  }, [story]);

  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-4 space-y-8 animate-in fade-in zoom-in duration-700">
      <div className="flex justify-between items-center mb-4">
        <Button variant="ghost" onClick={onReset} className="text-accent font-bold gap-2">
          <Home className="h-5 w-5" /> Start Over
        </Button>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleSave} 
            disabled={saved}
            className={cn("font-bold gap-2 border-primary/50", saved && "text-green-600 border-green-200")}
          >
            {saved ? <CheckCircle2 className="h-5 w-5" /> : <Save className="h-5 w-5" />}
            {saved ? 'Saved!' : 'Save Story'}
          </Button>
          {supported && (
            <Button 
              variant="secondary" 
              onClick={() => speaking ? stop() : speak(chapter.story_text)}
              className="font-bold gap-2 bg-primary/20"
            >
              {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              {speaking ? 'Stop' : 'Read Aloud'}
            </Button>
          )}
        </div>
      </div>

      <div className="relative perspective-1000">
        <Card className={cn(
          "storybook-page min-h-[500px] shadow-2xl rounded-[3rem] p-12 flex flex-col items-center text-center transition-all duration-300 border-4 border-white",
          isFlipping && "scale-95 opacity-50"
        )}>
          <div className="text-8xl mb-8 animate-float">
            {chapter.emoji_illustration}
          </div>
          <h2 className="text-4xl font-bold text-accent mb-8 leading-tight">
            {chapter.chapter_title}
          </h2>
          <p className="text-2xl md:text-3xl leading-relaxed font-medium text-foreground/80 max-w-2xl">
            {chapter.story_text}
          </p>
          
          <div className="mt-auto pt-12 text-muted-foreground font-bold italic">
            Chapter {currentPage + 1} of 5
          </div>
        </Card>

        {/* Navigation Buttons */}
        <div className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-8">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={handlePrev} 
            disabled={currentPage === 0 || isFlipping}
            className="h-16 w-16 rounded-full shadow-lg bg-white hover:bg-primary/20"
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-8">
          <Button 
            variant="secondary" 
            size="icon" 
            onClick={handleNext} 
            disabled={currentPage === story.length - 1 || isFlipping}
            className="h-16 w-16 rounded-full shadow-lg bg-white hover:bg-primary/20"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        {story.map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "h-3 rounded-full transition-all duration-300",
              currentPage === i ? "w-12 bg-accent" : "w-3 bg-primary/30"
            )}
          />
        ))}
      </div>
    </div>
  );
}
