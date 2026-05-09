
"use client"

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Wand2, 
  Stars, 
  Zap, 
  ChevronRight, 
  Languages,
  Moon,
  History,
  Info,
  Heart,
  Dog,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { StoryInput } from '@/ai/flows/ai-story-generation-flow';

const schema = z.object({
  characterName: z.string().optional(),
  characterType: z.string().min(1, "What kind of explorer are they?"),
  customCharacterType: z.string().optional(),
  storyStyle: z.string().min(1, "What's the vibe?"),
  customStoryStyle: z.string().optional(),
  language: z.string().min(1, "Select a language"),
  traditionalTheme: z.string().optional(),
  favoriteAnimal: z.string().min(1, "Choose a companion!"),
  customFavoriteAnimal: z.string().optional(),
  characterCount: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const CHARACTER_TYPES = [
  'Wizard', 'Explorer', 'Dinosaur', 'Space Pilot', 'Dragon', 'Talking Animal', 'Cloud Spirit', 'Other...'
];

const STORY_STYLES = [
  'Sleeping/Bedtime', 
  'Wacky Cartoon', 
  'Royal Kingdom (King/Queen)', 
  'Classic Moral Story', 
  'Other...'
];

const FAVORITE_ANIMALS = [
  'A Fluffy Puppy',
  'A Wise Owl',
  'A Friendly Dragon',
  'A Tiny Kitten',
  'A Brave Lion',
  'A Magical Unicorn',
  'Other...'
];

const TRADITIONAL_THEMES = [
  'None',
  'Ramayana',
  'Mahabharata',
  'Krishna Tales',
  'Panchatantra Stories'
];

const LANGUAGES = [
  'English', 'Hindi', 'Kannada', 'Tamil', 'Telugu'
];

const CHARACTER_COUNTS = [
  'Just the Hero',
  '2 Brave Friends',
  'A Small Journey Group (3-4)',
  'A Whole Village/Crew'
];

interface StoryFormProps {
  onSubmit: (data: StoryInput) => void;
  isLoading: boolean;
}

export function StoryForm({ onSubmit: propOnSubmit, isLoading }: StoryFormProps) {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      characterType: 'Wizard',
      storyStyle: 'Sleeping/Bedtime',
      language: 'English',
      traditionalTheme: 'None',
      favoriteAnimal: 'A Fluffy Puppy',
      characterCount: 'Just the Hero'
    }
  });

  const charType = watch('characterType');
  const styleType = watch('storyStyle');
  const selectedTheme = watch('traditionalTheme');
  const favAnimal = watch('favoriteAnimal');
  const isAncientMode = !!selectedTheme && selectedTheme !== 'None';

  useEffect(() => {
    if (isAncientMode) {
      setValue('characterType', 'Hero');
      setValue('storyStyle', 'Classic Moral Story');
      setValue('favoriteAnimal', 'A Divine Companion');
    }
  }, [isAncientMode, setValue]);

  const onFinalSubmit = (data: FormValues) => {
    // Firestore does not support 'undefined' values.
    // We explicitly set optional fields to empty strings or omit them if empty.
    const finalData: StoryInput = {
      characterName: data.characterName || '',
      characterType: data.characterType === 'Other...' ? data.customCharacterType || 'Adventurer' : data.characterType,
      storyStyle: data.storyStyle === 'Other...' ? data.customStoryStyle || 'A unique story' : data.storyStyle,
      language: data.language,
      traditionalTheme: data.traditionalTheme === 'None' ? '' : data.traditionalTheme || '',
      favoriteAnimal: data.favoriteAnimal === 'Other...' ? data.customFavoriteAnimal || 'A secret friend' : data.favoriteAnimal,
      characterCount: data.characterCount || '',
    };
    propOnSubmit(finalData);
  };

  const handleMagicSuggestion = () => {
    const randomChar = CHARACTER_TYPES[Math.floor(Math.random() * (CHARACTER_TYPES.length - 1))];
    const randomAnimal = FAVORITE_ANIMALS[Math.floor(Math.random() * (FAVORITE_ANIMALS.length - 1))];
    const randomStyle = STORY_STYLES[Math.floor(Math.random() * (STORY_STYLES.length - 1))];
    
    reset({
      characterName: 'Sparkle Spark',
      characterType: randomChar,
      storyStyle: randomStyle,
      language: watch('language'),
      traditionalTheme: 'None',
      favoriteAnimal: randomAnimal,
      characterCount: CHARACTER_COUNTS[Math.floor(Math.random() * CHARACTER_COUNTS.length)],
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full max-w-4xl mx-auto shadow-2xl border-none bg-white/95 backdrop-blur-2xl rounded-[3.5rem] overflow-hidden">
        <CardHeader className="text-center bg-primary/10 pb-6 pt-12">
          <CardTitle className="text-5xl font-headline font-bold text-accent">Craft Your Tale</CardTitle>
          <CardDescription className="text-xl font-medium mt-2">
            {isAncientMode ? 'Bringing ancient legends to life...' : 'Just a few sparks to start an adventure!'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-8 md:p-14 space-y-10">
          <div className="flex justify-end items-center gap-3">
            <Button 
              type="button"
              variant="ghost" 
              onClick={handleMagicSuggestion}
              className="h-12 rounded-full bg-primary/10 hover:bg-primary/20 text-primary font-bold gap-2"
            >
              <Wand2 className="h-5 w-5" /> Surprise Me!
            </Button>
          </div>

          <form onSubmit={handleSubmit(onFinalSubmit)} className="space-y-10">
            <div className="relative p-8 rounded-[2.5rem] bg-orange-50 border border-orange-100 shadow-sm">
              <div className="space-y-4">
                <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-orange-600">
                  <History className="h-7 w-7" />
                  Explore an Ancient Legend?
                </Label>
                <div className="space-y-2">
                  <Select value={selectedTheme} onValueChange={(v) => setValue('traditionalTheme', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-white border-orange-200 px-7">
                      <SelectValue placeholder="Select a legend..." />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      {TRADITIONAL_THEMES.map(theme => (
                        <SelectItem key={theme} value={theme} className="text-lg py-3">{theme}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isAncientMode && (
                    <p className="text-sm font-medium text-orange-600 flex items-center gap-2 px-2">
                      <Info className="h-4 w-4" /> A 4-chapter legend installment will be created for today.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div 
                key={isAncientMode ? 'ancient' : 'standard'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
              >
                <div className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 relative group transition-all hover:border-primary/30">
                  <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-accent mb-4">
                    <Heart className="h-6 w-6 text-primary" />
                    Who is the heart of this tale?
                  </Label>
                  <Input 
                    {...register('characterName')}
                    placeholder="Name your brave friend (optional)..." 
                    className="text-2xl h-16 rounded-2xl bg-white border-primary/20 focus:border-primary px-8 shadow-sm placeholder:text-slate-300"
                  />
                </div>

                {!isAncientMode && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <Label className="text-xl font-bold flex items-center gap-3">
                          <Stars className="h-5 w-5 text-blue-500" />
                          Who is joining the adventure?
                        </Label>
                        <Select value={charType} onValueChange={(v) => setValue('characterType', v)}>
                          <SelectTrigger className="h-14 rounded-2xl bg-white">
                            <SelectValue placeholder="Select hero type" />
                          </SelectTrigger>
                          <SelectContent>
                            {CHARACTER_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        {charType === 'Other...' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                            <Input {...register('customCharacterType')} placeholder="A brave unicorn? A tiny robot?" className="mt-2" />
                          </motion.div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <Label className="text-xl font-bold flex items-center gap-3">
                          <Dog className="h-5 w-5 text-purple-500" />
                          Who is their favorite animal friend?
                        </Label>
                        <Select value={favAnimal} onValueChange={(v) => setValue('favoriteAnimal', v)}>
                          <SelectTrigger className="h-14 rounded-2xl bg-white">
                            <SelectValue placeholder="Select a companion" />
                          </SelectTrigger>
                          <SelectContent>
                            {FAVORITE_ANIMALS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        {favAnimal === 'Other...' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                            <Input {...register('customFavoriteAnimal')} placeholder="A talking parrot? A giant panda?" className="mt-2" />
                          </motion.div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-xl font-bold flex items-center gap-3">
                        <Moon className="h-5 w-5 text-indigo-500" />
                        What is the story's mood?
                      </Label>
                      <Select value={styleType} onValueChange={(v) => setValue('storyStyle', v)}>
                        <SelectTrigger className="h-14 rounded-2xl bg-white">
                          <SelectValue placeholder="Select mood" />
                        </SelectTrigger>
                        <SelectContent>
                          {STORY_STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-xl font-bold flex items-center gap-3">
                        <Users className="h-5 w-5 text-orange-500" />
                        How many people are in this story?
                      </Label>
                      <Select value={watch('characterCount')} onValueChange={(v) => setValue('characterCount', v)}>
                        <SelectTrigger className="h-14 rounded-2xl bg-white">
                          <SelectValue placeholder="Select group size" />
                        </SelectTrigger>
                        <SelectContent>
                          {CHARACTER_COUNTS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                <div className="space-y-4">
                  <Label className="text-xl font-bold flex items-center gap-3">
                    <Languages className="h-5 w-5 text-green-500" />
                    Choose Your Language
                  </Label>
                  <Select value={watch('language')} onValueChange={(v) => setValue('language', v)}>
                    <SelectTrigger className="h-14 rounded-2xl bg-white">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </motion.div>
            </AnimatePresence>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-20 text-3xl font-headline font-bold rounded-[2rem] shadow-xl bg-accent hover:bg-accent/90 transition-all hover:scale-[1.01]"
            >
              {isLoading ? (
                <span className="flex items-center gap-4">
                  <Sparkles className="animate-spin h-8 w-8" /> Writing magic...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Zap className="h-8 w-8" /> Create My Tale <ChevronRight className="h-7 w-7" />
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
