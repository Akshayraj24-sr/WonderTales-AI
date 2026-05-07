"use client"

import React, { useState } from 'react';
import { Sparkles, Stars } from 'lucide-react';
import { StoryForm } from '@/components/StoryForm';
import { StoryBook } from '@/components/StoryBook';
import { FavoriteStories } from '@/components/FavoriteStories';
import { generateAIStory, type StoryInput, type StoryOutput } from '@/ai/flows/ai-story-generation-flow';
import type { SavedStory } from '@/lib/storage';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);

  const handleGenerate = async (input: StoryInput) => {
    setIsLoading(true);
    try {
      const story = await generateAIStory(input);
      setCurrentStory(story);
      setCurrentInput(input);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Failed to generate story:', error);
      // In a real app we'd show a toast here
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFavorite = (saved: SavedStory) => {
    setCurrentStory(saved.chapters);
    setCurrentInput(saved.input);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setCurrentStory(null);
    setCurrentInput(null);
  };

  return (
    <div className="min-h-screen rainbow-bg">
      {/* Decorative Header */}
      <header className="pt-12 pb-8 px-4 text-center">
        <div className="flex justify-center items-center gap-2 mb-2">
          <Stars className="h-8 w-8 text-primary animate-pulse" />
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-accent">
            WonderTales <span className="text-primary-foreground italic">AI</span>
          </h1>
          <Sparkles className="h-8 w-8 text-primary animate-pulse" />
        </div>
        <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-xl mx-auto">
          Where every child's imagination becomes a magical digital storybook.
        </p>
      </header>

      <main className="container mx-auto px-4 pb-20">
        {!currentStory ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <StoryForm onSubmit={handleGenerate} isLoading={isLoading} />
            <FavoriteStories onSelect={handleSelectFavorite} />
          </div>
        ) : (
          <StoryBook 
            story={currentStory} 
            input={currentInput!} 
            onReset={handleReset} 
          />
        )}
      </main>

      {/* Floating Sparkles in the Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-10 text-4xl animate-float opacity-30">✨</div>
        <div className="absolute top-3/4 right-10 text-4xl animate-float opacity-30" style={{ animationDelay: '1s' }}>🌟</div>
        <div className="absolute bottom-1/4 left-1/4 text-4xl animate-float opacity-30" style={{ animationDelay: '2s' }}>💫</div>
        <div className="absolute top-1/2 right-1/4 text-4xl animate-float opacity-30" style={{ animationDelay: '1.5s' }}>🧚</div>
      </div>
    </div>
  );
}
