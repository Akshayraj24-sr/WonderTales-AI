
"use client"

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Wand2, 
  Map, 
  Stars, 
  Zap, 
  Edit3, 
  ChevronRight, 
  Dices, 
  Lightbulb, 
  Users, 
  BookType,
  Ghost
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { StoryInput } from '@/ai/flows/ai-story-generation-flow';

const schema = z.object({
  characterName: z.string().min(1, "What's our hero called?"),
  characterType: z.string().min(1, "What kind of hero are they?"),
  customCharacterType: z.string().optional(),
  setting: z.string().min(1, "Where does the adventure happen?"),
  customSetting: z.string().optional(),
  magicalObject: z.string().min(1, "What magical item do they have?"),
  customMagicalObject: z.string().optional(),
  numberOfCharacters: z.string().min(1, "Who is joining?"),
  storyStyle: z.string().min(1, "What's the vibe?"),
  customStoryStyle: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface StoryFormProps {
  onSubmit: (data: StoryInput) => void;
  isLoading: boolean;
}

const CHARACTER_TYPES = [
  'Wizard', 'Dinosaur', 'Princess', 'Robot', 'Dragon', 'Explorer', 
  'Space Pilot', 'Talking Cat', 'Pirate', 'Fairy', 'Panda Ninja', 
  'Tiny Superhero', 'Galactic Knight', 'Polka-dot Elephant', 'Other...'
];

const SETTINGS = [
  'Magical Forest', 'Outer Space', 'Deep Ocean', 'Candy Land', 
  'Giant Garden', 'Cloud Kingdom', 'Ice Castle', 'Underwater City', 
  'Chocolate Volcano', 'Floating Island', 'Library of Secrets', 'Neon City', 'Other...'
];

const MAGICAL_OBJECTS = [
  'Magic Wand', 'Golden Map', 'Jetpack', 'Talking Mirror', 
  'Super Compass', 'Invisibility Cloak', 'Crystal Ball', 
  'Flying Carpet', 'Moonlight Lantern', 'Infinite Pocket', 
  'Singing Sword', 'Bubble Boots', 'Other...'
];

const STORY_STYLES = [
  'Modern Adventure', 
  'Old Moral Story', 
  'Whimsical Fantasy', 
  'Funny & Silly', 
  'Mystery & Clues', 
  'Educational Quest', 
  'Other...'
];

const CHARACTER_COUNTS = [
  'Just one brave hero', 
  'A tiny sidekick companion', 
  'A best friend for the journey', 
  'A small band of explorers', 
  'A whole village of curious folks'
];

const RANDOM_NAMES = [
  'Barnaby the Brave', 'Luna the Lightkeeper', 'Sparky McSnort', 
  'Professor Paws', 'Commander Comet', 'Pip the Powerful', 
  'Queen Quartz', 'Dino Dan', 'Zoe the Zoomer'
];

export function StoryForm({ onSubmit: propOnSubmit, isLoading }: StoryFormProps) {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      characterType: 'Wizard',
      setting: 'Magical Forest',
      magicalObject: 'Magic Wand',
      numberOfCharacters: 'Just one brave hero',
      storyStyle: 'Modern Adventure'
    }
  });

  const charType = watch('characterType');
  const settingType = watch('setting');
  const objectType = watch('magicalObject');
  const styleType = watch('storyStyle');

  const onFinalSubmit = (data: FormValues) => {
    const finalData: StoryInput = {
      characterName: data.characterName,
      characterType: data.characterType === 'Other...' ? data.customCharacterType || 'Hero' : data.characterType,
      setting: data.setting === 'Other...' ? data.customSetting || 'A magical place' : data.setting,
      magicalObject: data.magicalObject === 'Other...' ? data.customMagicalObject || 'A mysterious item' : data.magicalObject,
      numberOfCharacters: data.numberOfCharacters,
      storyStyle: data.storyStyle === 'Other...' ? data.customStoryStyle || 'A unique story' : data.storyStyle,
    };
    propOnSubmit(finalData);
  };

  const handleMagicSuggestion = () => {
    const name = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const type = CHARACTER_TYPES.filter(t => t !== 'Other...')[Math.floor(Math.random() * (CHARACTER_TYPES.length - 1))];
    const set = SETTINGS.filter(s => s !== 'Other...')[Math.floor(Math.random() * (SETTINGS.length - 1))];
    const obj = MAGICAL_OBJECTS.filter(o => o !== 'Other...')[Math.floor(Math.random() * (MAGICAL_OBJECTS.length - 1))];
    const count = CHARACTER_COUNTS[Math.floor(Math.random() * CHARACTER_COUNTS.length)];
    const style = STORY_STYLES.filter(s => s !== 'Other...')[Math.floor(Math.random() * (STORY_STYLES.length - 1))];

    reset({
      characterName: name,
      characterType: type,
      setting: set,
      magicalObject: obj,
      numberOfCharacters: count,
      storyStyle: style
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="w-full max-w-4xl mx-auto shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] border-none bg-white/95 backdrop-blur-2xl overflow-hidden rounded-[3.5rem] relative">
        <CardHeader className="text-center bg-gradient-to-b from-primary/15 to-transparent pb-6 pt-12 relative">
          <div className="flex justify-center mb-6">
            <motion.div 
              className="relative"
              animate={{ 
                y: [0, -12, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
              <div className="relative p-6 bg-white rounded-[2.5rem] shadow-2xl border border-primary/10">
                <Sparkles className="h-12 w-12 text-primary" />
              </div>
            </motion.div>
          </div>
          <CardTitle className="text-5xl font-headline font-bold text-accent tracking-tight">Craft Your Tale</CardTitle>
          <CardDescription className="text-xl text-muted-foreground font-medium mt-3 max-w-md mx-auto">
            Answer these magical questions to begin your journey.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-8 md:p-14 pt-4 space-y-8">
          <div className="flex justify-end items-center gap-3 mb-6">
            <span className="text-sm font-bold text-muted-foreground italic">Stuck? Spark an idea!</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    type="button"
                    variant="ghost" 
                    onClick={handleMagicSuggestion}
                    className="h-14 px-6 rounded-2xl bg-primary/10 hover:bg-primary/20 hover:scale-105 transition-all text-primary font-bold gap-3 shadow-inner border border-primary/20"
                  >
                    <Wand2 className="h-6 w-6" />
                    <span>Magic Suggestion</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="rounded-xl font-bold bg-accent text-white border-none">
                  <p>Surprise me!</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <form onSubmit={handleSubmit(onFinalSubmit)} className="space-y-12">
            {/* Redesigned Character Name Section */}
            <div className="relative p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-primary/5 via-white to-accent/5 border border-primary/10 shadow-sm overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
              <div className="relative space-y-6">
                <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-accent">
                  <div className="bg-white p-3 rounded-2xl shadow-md">
                    <Edit3 className="h-6 w-6 text-primary" />
                  </div>
                  What shall our brave hero or heroine be called?
                </Label>
                <div className="relative">
                  <Input 
                    {...register('characterName')}
                    placeholder="Enter a name like 'Luna the Lightkeeper' or 'Barnaby'..." 
                    className="text-2xl h-20 rounded-[2rem] bg-white/80 border-2 border-primary/20 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all px-10 shadow-lg placeholder:text-slate-300 font-medium"
                  />
                  <motion.div 
                    className="absolute right-6 top-1/2 -translate-y-1/2"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Ghost className="h-6 w-6 text-primary/30" />
                  </motion.div>
                </div>
                {errors.characterName && <p className="text-destructive text-sm font-bold ml-4">{errors.characterName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {/* Character Type */}
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-blue-500">
                  <div className="bg-blue-100 p-2 rounded-xl">
                    <Stars className="h-5 w-5 text-blue-500" />
                  </div>
                  What kind of hero are they?
                </Label>
                <div className="space-y-3">
                  <Select value={charType} onValueChange={(v) => setValue('characterType', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-[2rem] p-2">
                      {CHARACTER_TYPES.map(type => (
                        <SelectItem key={type} value={type} className="text-lg py-3 rounded-xl">{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {charType === 'Other...' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        className="overflow-hidden"
                      >
                        <Input 
                          {...register('customCharacterType')}
                          placeholder="What hero can you imagine?"
                          className="text-lg h-14 rounded-2xl bg-white border-primary/30 px-6 focus:ring-primary"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Setting */}
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-green-500">
                  <div className="bg-green-100 p-2 rounded-xl">
                    <Map className="h-5 w-5 text-green-500" />
                  </div>
                  Where will the magic happen?
                </Label>
                <div className="space-y-3">
                  <Select value={settingType} onValueChange={(v) => setValue('setting', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                      <SelectValue placeholder="Select setting" />
                    </SelectTrigger>
                    <SelectContent className="rounded-[2rem] p-2">
                      {SETTINGS.map(s => (
                        <SelectItem key={s} value={s} className="text-lg py-3 rounded-xl">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {settingType === 'Other...' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        className="overflow-hidden"
                      >
                        <Input 
                          {...register('customSetting')}
                          placeholder="Describe a new world..."
                          className="text-lg h-14 rounded-2xl bg-white border-primary/30 px-6 focus:ring-primary"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Magical Object */}
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-orange-500">
                  <div className="bg-orange-100 p-2 rounded-xl">
                    <Wand2 className="h-5 w-5 text-orange-500" />
                  </div>
                  A special object they carry?
                </Label>
                <div className="space-y-3">
                  <Select value={objectType} onValueChange={(v) => setValue('magicalObject', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                      <SelectValue placeholder="Select object" />
                    </SelectTrigger>
                    <SelectContent className="rounded-[2rem] p-2">
                      {MAGICAL_OBJECTS.map(o => (
                        <SelectItem key={o} value={o} className="text-lg py-3 rounded-xl">{o}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {objectType === 'Other...' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        className="overflow-hidden"
                      >
                        <Input 
                          {...register('customMagicalObject')}
                          placeholder="What item has magic power?"
                          className="text-lg h-14 rounded-2xl bg-white border-primary/30 px-6 focus:ring-primary"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Number of Characters */}
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-pink-500">
                  <div className="bg-pink-100 p-2 rounded-xl">
                    <Users className="h-5 w-5 text-pink-500" />
                  </div>
                  Who else is joining the quest?
                </Label>
                <Select value={watch('numberOfCharacters')} onValueChange={(v) => setValue('numberOfCharacters', v)}>
                  <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                    <SelectValue placeholder="Choose companions" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[2rem] p-2">
                    {CHARACTER_COUNTS.map(count => (
                      <SelectItem key={count} value={count} className="text-lg py-3 rounded-xl">{count}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Story Style */}
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-indigo-500">
                  <div className="bg-indigo-100 p-2 rounded-xl">
                    <BookType className="h-5 w-5 text-indigo-500" />
                  </div>
                  What kind of tale is this?
                </Label>
                <div className="space-y-3">
                  <Select value={styleType} onValueChange={(v) => setValue('storyStyle', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                      <SelectValue placeholder="Select style" />
                    </SelectTrigger>
                    <SelectContent className="rounded-[2rem] p-2">
                      {STORY_STYLES.map(style => (
                        <SelectItem key={style} value={style} className="text-lg py-3 rounded-xl">{style}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {styleType === 'Other...' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        className="overflow-hidden"
                      >
                        <Input 
                          {...register('customStoryStyle')}
                          placeholder="What's the vibe?"
                          className="text-lg h-14 rounded-2xl bg-white border-primary/30 px-6 focus:ring-primary"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="pt-8 space-y-4">
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-24 text-3xl font-headline font-bold rounded-[2.5rem] shadow-[0_20px_40px_-10px_rgba(167,139,250,0.4)] hover:shadow-[0_25px_50px_-12px_rgba(167,139,250,0.5)] transition-all duration-500 bg-accent hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98] group overflow-hidden relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                {isLoading ? (
                  <span className="flex items-center gap-4">
                    <Sparkles className="animate-spin h-9 w-9" /> Writing magic...
                  </span>
                ) : (
                  <span className="flex items-center gap-4">
                    <Zap className="h-9 w-9" /> Create My Tale! <ChevronRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" />
                  </span>
                )}
              </Button>
              
              <p className="text-center text-muted-foreground font-semibold mt-8 flex items-center justify-center gap-2">
                <Lightbulb className="h-4 w-4 text-primary animate-pulse" /> Each story is uniquely spun for your hero!
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
