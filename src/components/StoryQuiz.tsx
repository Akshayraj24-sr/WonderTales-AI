"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CheckCircle2, XCircle, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { generateStoryQuiz, type StoryQuizOutput } from '@/ai/flows/ai-story-quiz-flow';
import { cn } from '@/lib/utils';
import { addXP } from '@/lib/xp';
import { haptic } from '@/lib/haptics';
import { SoundEngine } from '@/lib/sound-engine';

interface StoryQuizProps {
  fullStoryText: string;
  onComplete: (score: number, totalXpEarned: number) => void;
}

export function StoryQuiz({ fullStoryText, onComplete }: StoryQuizProps) {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<StoryQuizOutput | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'results'>('intro');

  useEffect(() => {
    async function loadQuiz() {
      try {
        const quizData = await generateStoryQuiz({ fullStoryText });
        setQuestions(quizData);
        setLoading(false);
      } catch (error) {
        console.error("Failed to load quiz", error);
      }
    }
    loadQuiz();
  }, [fullStoryText]);

  const handleIntroFinish = () => {
    haptic.tap();
    SoundEngine.play('tap');
    setPhase('quiz');
  };

  const handleAnswer = (index: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(index);
    haptic.tap();
    
    if (index === questions![currentIdx].correct_index) {
      setScore(prev => prev + 1);
      SoundEngine.play('tap');
    } else {
      SoundEngine.play('error');
    }
  };

  const handleNext = () => {
    haptic.tap();
    SoundEngine.play('tap');
    if (currentIdx < questions!.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedIdx(null);
    } else {
      setPhase('results');
    }
  };

  const handleFinish = () => {
    haptic.tap();
    let xp = 5;
    if (score === 3) xp = 30;
    else if (score === 2) xp = 20;
    else if (score === 1) xp = 10;

    SoundEngine.play('xp');
    addXP(xp);
    window.dispatchEvent(new Event('xp-update'));
    onComplete(score, xp);
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-xl font-headline font-bold text-accent">Preparing your story challenge...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto py-4">
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center space-y-6 py-12"
          >
            <div className="bg-primary/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
              <Brain className="h-12 w-12 text-primary" />
            </div>
            <h2 className="text-4xl font-headline font-bold text-accent">Story Quiz Time! 🧠</h2>
            <p className="text-xl text-muted-foreground font-medium">Ready to show what you remember?</p>
            <Button onClick={handleIntroFinish} className="rounded-full h-14 px-10 text-xl font-bold bg-accent hover:bg-accent/90 shadow-lg">
              Start Quiz <ChevronRight className="ml-2 h-6 w-6" />
            </Button>
          </motion.div>
        )}

        {phase === 'quiz' && questions && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-center gap-2 mb-4">
              {questions.map((_, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "h-3 w-3 rounded-full transition-all duration-300",
                    i === currentIdx ? "bg-primary w-8" : i < currentIdx ? "bg-primary/40" : "bg-slate-200"
                  )} 
                />
              ))}
            </div>

            <Card className="p-8 rounded-[2.5rem] border-none shadow-xl bg-white/80 backdrop-blur-sm">
              <h3 className="text-2xl font-headline font-bold text-slate-800 mb-8">
                {questions[currentIdx].question}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {questions[currentIdx].options.map((option, i) => {
                  const letters = ['A', 'B', 'C', 'D'];
                  const isCorrect = i === questions[currentIdx].correct_index;
                  const isSelected = i === selectedIdx;
                  
                  let buttonClass = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700";
                  if (selectedIdx !== null) {
                    if (isCorrect) buttonClass = "bg-green-100 border-green-500 text-green-700 ring-2 ring-green-500";
                    else if (isSelected) buttonClass = "bg-red-100 border-red-500 text-red-700 ring-2 ring-red-500";
                    else buttonClass = "opacity-50 border-slate-100";
                  }

                  return (
                    <button
                      key={i}
                      disabled={selectedIdx !== null}
                      onClick={() => handleAnswer(i)}
                      className={cn(
                        "relative flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left text-lg font-bold group",
                        buttonClass
                      )}
                    >
                      <span className={cn(
                        "flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-sm",
                        selectedIdx !== null && isCorrect ? "bg-green-500 text-white" : "bg-primary/20 text-primary"
                      )}>
                        {selectedIdx !== null && isCorrect ? <CheckCircle2 className="h-6 w-6" /> : letters[i]}
                      </span>
                      {option}
                      {selectedIdx !== null && isSelected && !isCorrect && (
                        <XCircle className="absolute right-4 h-6 w-6 text-red-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {selectedIdx !== null && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 pt-6 border-t border-slate-100"
                  >
                    <p className="text-lg text-primary font-bold flex items-center gap-2 mb-4">
                      <Sparkles className="h-5 w-5" /> Did you know?
                    </p>
                    <p className="text-slate-600 font-medium bg-primary/5 p-4 rounded-xl italic">
                      {questions[currentIdx].fun_fact}
                    </p>
                    <div className="mt-6 flex justify-end">
                      <Button onClick={handleNext} className="rounded-full font-bold px-8 h-12 bg-accent">
                        {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question'} <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}

        {phase === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8 py-8"
          >
            <div className="space-y-2">
              <h2 className="text-5xl font-headline font-bold text-accent">
                {score === 3 ? "Perfect Score! 🌟" : score === 2 ? "Great job! 🎉" : score === 1 ? "Good try! 📖" : "Keep reading! 💪"}
              </h2>
              <p className="text-2xl font-bold text-muted-foreground">You got {score} out of 3 correct!</p>
            </div>

            <div className="flex justify-center gap-4 text-6xl">
              {Array.from({ length: 3 }).map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.2 }}
                >
                  {i < score ? "⭐" : "⚪"}
                </motion.span>
              ))}
            </div>

            <div className="p-6 bg-yellow-50 rounded-[2rem] border-2 border-yellow-200 inline-block">
              <p className="text-xl font-bold text-yellow-700 flex items-center gap-2">
                <Sparkles className="h-6 w-6" /> +{score === 3 ? 30 : score === 2 ? 20 : score === 1 ? 10 : 5} XP Earned!
              </p>
            </div>

            <Button onClick={handleFinish} className="w-full max-w-sm h-16 rounded-full text-xl font-bold bg-accent">
              Continue to Story End
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

