"use client"

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, Star, Check, User, Heart, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

const BASES = [
  { id: 'wizard', emoji: '🧙‍♂️', label: 'Wizard' },
  { id: 'princess', emoji: '👸', label: 'Princess' },
  { id: 'hero', emoji: '🦸', label: 'Hero' },
  { id: 'fairy', emoji: '🧚', label: 'Fairy' },
  { id: 'dragon', emoji: '🐉', label: 'Dragon' },
  { id: 'fox', emoji: '🦊', label: 'Fox' },
  { id: 'robot', emoji: '🤖', label: 'Robot' },
  { id: 'unicorn', emoji: '🦄', label: 'Unicorn' },
];

const ACCESSORIES = [
  { id: 'sparkles', emoji: '✨', label: 'Magic Sparkles' },
  { id: 'wand', emoji: '🪄', label: 'Magic Wand' },
  { id: 'crown', emoji: '👑', label: 'Royal Crown' },
  { id: 'heart', emoji: '💖', label: 'Love Heart' },
  { id: 'shield', emoji: '🛡️', label: 'Power Shield' },
  { id: 'pet', emoji: '🐾', label: 'Tiny Pet' },
  { id: 'wings', emoji: '🦋', label: 'Spirit Wings' },
];

interface AvatarBuilderProps {
  onComplete: (avatarString: string) => void;
  initialAvatar?: string;
}

export function AvatarBuilder({ onComplete, initialAvatar }: AvatarBuilderProps) {
  // Extract parts from existing avatar if possible (e.g., "🧙‍♂️✨")
  const [selectedBase, setSelectedBase] = useState(BASES[0]);
  const [selectedAccessory, setSelectedAccessories] = useState<string[]>([]);

  const toggleAccessory = (accEmoji: string) => {
    haptic.tap();
    SoundEngine.play('tap');
    setSelectedAccessories(prev => 
      prev.includes(accEmoji) ? prev.filter(a => a !== accEmoji) : [accEmoji] // Only one accessory for now to keep it clean
    );
  };

  const handleFinish = () => {
    haptic.success();
    SoundEngine.play('success');
    const finalAvatar = `${selectedBase.emoji}${selectedAccessory.join('')}`;
    onComplete(finalAvatar);
  };

  const currentPreview = `${selectedBase.emoji}${selectedAccessory.join('')}`;

  return (
    <div className="w-full space-y-8">
      <div className="relative flex flex-col items-center justify-center py-10">
        <motion.div 
          key={currentPreview}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="text-[120px] leading-none relative z-10 drop-shadow-2xl">
            {currentPreview}
          </div>
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute -top-4 -right-4 text-4xl"
          >
            ✨
          </motion.div>
        </motion.div>
        <p className="mt-6 text-xl font-headline font-bold text-accent">Your Magical Avatar</p>
      </div>

      <div className="space-y-6">
        <div>
          <Label className="text-lg font-bold flex items-center gap-2 mb-4">
            <User className="h-5 w-5 text-primary" /> Choose Your Character
          </Label>
          <ScrollArea className="w-full whitespace-nowrap pb-4">
            <div className="flex gap-4 px-2">
              {BASES.map((base) => (
                <button
                  key={base.id}
                  onClick={() => {
                    setSelectedBase(base);
                    haptic.tap();
                    SoundEngine.play('tap');
                  }}
                  className={cn(
                    "text-6xl h-24 w-24 flex flex-col items-center justify-center rounded-3xl transition-all duration-300 pressable shrink-0",
                    selectedBase.id === base.id 
                      ? "bg-primary/20 ring-4 ring-primary scale-110 shadow-lg" 
                      : "bg-muted/30 hover:bg-primary/10"
                  )}
                >
                  <span>{base.emoji}</span>
                  <span className="text-[10px] font-bold mt-1 text-muted-foreground">{base.label}</span>
                </button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <div>
          <Label className="text-lg font-bold flex items-center gap-2 mb-4">
            <Gift className="h-5 w-5 text-primary" /> Add Magical Power
          </Label>
          <div className="grid grid-cols-4 gap-4 px-2">
            {ACCESSORIES.map((acc) => {
              const isSelected = selectedAccessory.includes(acc.emoji);
              return (
                <button
                  key={acc.id}
                  onClick={() => toggleAccessory(acc.emoji)}
                  className={cn(
                    "text-4xl h-20 flex flex-col items-center justify-center rounded-2xl transition-all pressable",
                    isSelected 
                      ? "bg-accent/20 ring-2 ring-accent scale-105" 
                      : "bg-muted/20 hover:bg-accent/5"
                  )}
                >
                  <span>{acc.emoji}</span>
                  <span className="text-[8px] font-bold mt-1 text-muted-foreground">{acc.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Button
        onClick={handleFinish}
        className="w-full h-16 rounded-[2rem] text-xl font-bold bg-accent hover:bg-accent/90 shadow-xl pressable"
      >
        <Sparkles className="h-6 w-6 mr-2" /> Use This Hero Identity
      </Button>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode, className?: string }) {
  return <p className={cn("text-muted-foreground", className)}>{children}</p>;
}
