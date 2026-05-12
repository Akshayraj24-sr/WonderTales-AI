"use client"

import React, { useEffect, useState } from 'react';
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
  Users,
  Map,
  Baby
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { StoryInput } from '@/ai/flows/ai-story-generation-flow';
import { CHARACTER_TYPES, STORY_STYLES, FAVORITE_ANIMALS, TRADITIONAL_THEMES, LANGUAGES, CHARACTER_COUNTS, SETTINGS } from '@/lib/constants';
import { getUniverseContext } from '@/lib/universe';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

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
  setting: z.string().min(1, "Where does it happen?"),
  ageGroup: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

// Mapping onboarding moods to story styles
const MOOD_MAP: Record<string, string> = {
  Funny: 'Wacky Cartoon',
  Adventure: 'Royal Kingdom (King/Queen)',
  Heartwarming: 'Classic Moral Story',
  Spooky: 'Wacky Cartoon', // Closest default
};

const AGE_LABELS: Record<string, { emoji: string; label: string; range: string }> = {
  '3-5': { emoji: '🐣', label: 'Tiny Tales', range: '3–5' },
  '6-8': { emoji: '🌱', label: 'Explorer', range: '6–8' },
  '9-12': { emoji: '🚀', label: 'Epic Adventurer', range: '9–12' },
};

interface StoryFormProps {
  onSubmit: (data: StoryInput) => void;
  isLoading: boolean;
  prefill?: Partial<StoryInput> | null;
}

export function StoryForm({ onSubmit: propOnSubmit, isLoading, prefill }: StoryFormProps) {
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [currentAge, setCurrentAge] = useState<string>('6-8');

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      characterType: 'Wizard',
      storyStyle: 'Sleeping/Bedtime',
      language: 'English',
      traditionalTheme: 'None',
      favoriteAnimal: 'A Fluffy Puppy',
      characterCount: 'Just the Hero',
      setting: 'Default',
      ageGroup: '6-8'
    }
  });

  useEffect(() => {
    const savedOnboarding = localStorage.getItem('wondertales_onboarding');
    const savedAge = localStorage.getItem('ageGroup');
    if (savedOnboarding) {
      const data = JSON.parse(savedOnboarding);
      setOnboardingData(data);
      
      const age = savedAge || data.ageGroup || '6-8';
      setCurrentAge(age);
      setValue('ageGroup', age);

      if (!prefill) {
        if (data.name) setValue('characterName', data.name);
        if (data.favoriteMoods?.length > 0) {
          const preferredStyle = MOOD_MAP[data.favoriteMoods[0]];
          if (preferredStyle) setValue('storyStyle', preferredStyle);
        }
      }
    } else if (savedAge) {
      setCurrentAge(savedAge);
      setValue('ageGroup', savedAge);
    }
  }, [setValue, prefill]);

  // Apply prefill data if provided
  useEffect(() => {
    if (prefill) {
      if (prefill.storyStyle) setValue('storyStyle', prefill.storyStyle);
      if (prefill.characterType) setValue('characterType', prefill.characterType);
      if ((prefill as any).setting) setValue('setting', (prefill as any).setting);
      if (onboardingData?.name) setValue('characterName', onboardingData.name);
    }
  }, [prefill, setValue, onboardingData]);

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
      setValue('setting', 'Default');
    }
  }, [isAncientMode, setValue]);

  const onFinalSubmit = (data: FormValues) => {
    haptic.tap();
    SoundEngine.play('tap');
    const finalData: StoryInput = {
      characterName: data.characterName || '',
      characterType: data.characterType === 'Other...' ? data.customCharacterType || 'Adventurer' : data.characterType,
      storyStyle: data.storyStyle === 'Other...' ? data.customStoryStyle || 'A unique story' : data.storyStyle,
      language: data.language,
      traditionalTheme: data.traditionalTheme === 'None' ? '' : data.traditionalTheme || '',
      favoriteAnimal: data.favoriteAnimal === 'Other...' ? data.customFavoriteAnimal || 'A secret friend' : data.favoriteAnimal,
      characterCount: data.characterCount || '',
      setting: data.setting,
      ageGroup: currentAge,
      universeContext: getUniverseContext() // Inject memories
    };
    propOnSubmit(finalData);
  };

  const handleMagicSuggestion = () => {
    haptic.tap();
    SoundEngine.play('tap');
    reset({
      characterName: onboardingData?.name || 'Sparkle Spark',
      characterType: CHARACTER_TYPES[Math.floor(Math.random() * (CHARACTER_TYPES.length - 1))],
      storyStyle: STORY_STYLES[Math.floor(Math.random() * (STORY_STYLES.length - 1))],
      language: watch('language'),
      traditionalTheme: 'None',
      favoriteAnimal: FAVORITE_ANIMALS[Math.floor(Math.random() * (FAVORITE_ANIMALS.length - 1))],
      characterCount: CHARACTER_COUNTS[0],
      setting: SETTINGS[Math.floor(Math.random() * SETTINGS.length)],
      ageGroup: currentAge
    });
  };

  const ageInfo = AGE_LABELS[currentAge] || AGE_LABELS['6-8'];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}>
      <Card className="w-full max-w-4xl mx-auto shadow-2xl border-none bg-card backdrop-blur-2xl rounded-[3.5rem] overflow-hidden">
        <CardHeader className="text-center bg-primary/10 pb-6 pt-12">
          <CardTitle className="text-5xl font-headline font-bold text-accent">Craft Your Tale</CardTitle>
          <CardDescription className="text-xl font-medium mt-2">Just a few sparks to start an adventure!</CardDescription>
        </CardHeader>
        
        <CardContent className="p-8 md:p-14 space-y-10">
          <div className="flex justify-between items-center">
            <Badge variant="outline" className="h-10 px-4 rounded-full border-primary/30 text-primary font-bold gap-2">
              <Baby className="h-4 w-4" /> Writing for: {ageInfo.emoji} {ageInfo.label} (Ages {ageInfo.range})
            </Badge>
            <Button type="button" variant="ghost" onClick={handleMagicSuggestion} className="h-12 rounded-full bg-primary/10 text-primary font-bold gap-2 pressable"><Wand2 className="h-5 w-5" /> Surprise Me!</Button>
          </div>

          <form onSubmit={handleSubmit(onFinalSubmit)} className="space-y-10">
            <div className="p-8 rounded-[2.5rem] bg-orange-500/5 bedtime-mode:bg-orange-950/20 border border-orange-100 bedtime-mode:border-orange-900/30 card-hover">
              <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-orange-600 mb-4"><History className="h-7 w-7" />Explore an Ancient Legend?</Label>
              <Select value={selectedTheme} onValueChange={(v) => { haptic.tap(); SoundEngine.play('tap'); setValue('traditionalTheme', v); }}>
                <SelectTrigger className="text-lg h-16 rounded-3xl bg-background border-orange-200 bedtime-mode:border-orange-900/50 px-7 focus:ring-2 focus:ring-primary/20"><SelectValue placeholder="Select a legend..." /></SelectTrigger>
                <SelectContent>{TRADITIONAL_THEMES.map(theme => <SelectItem key={theme} value={theme} className="text-lg py-3">{theme}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="space-y-10">
              <div className="p-8 rounded-[2.5rem] bg-muted/50 border border-border card-hover">
                <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-accent mb-4"><Heart className="h-6 w-6 text-primary" />Who is the hero?</Label>
                <Input {...register('characterName')} placeholder="Name your brave friend (optional)..." className="text-2xl h-16 rounded-2xl bg-background/50 border-primary/20 px-8 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" />
              </div>

              {!isAncientMode && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label className="text-xl font-bold flex items-center gap-3"><Map className="h-5 w-5 text-green-500" />Choose a Setting</Label>
                    <Select value={watch('setting')} onValueChange={(v) => { haptic.tap(); SoundEngine.play('tap'); setValue('setting', v); }}>
                      <SelectTrigger className="h-14 rounded-2xl bg-background focus:ring-2 focus:ring-primary/20"><SelectValue placeholder="Where to go?" /></SelectTrigger>
                      <SelectContent>{SETTINGS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-xl font-bold flex items-center gap-3"><Stars className="h-5 w-5 text-blue-500" />What type of hero?</Label>
                    <Select value={charType} onValueChange={(v) => { haptic.tap(); SoundEngine.play('tap'); setValue('characterType', v); }}>
                      <SelectTrigger className="h-14 rounded-2xl bg-background focus:ring-2 focus:ring-primary/20"><SelectValue placeholder="Hero type" /></SelectTrigger>
                      <SelectContent>{CHARACTER_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-xl font-bold flex items-center gap-3"><Languages className="h-5 w-5 text-indigo-500" />Language</Label>
                  <Select value={watch('language')} onValueChange={(v) => { haptic.tap(); SoundEngine.play('tap'); setValue('language', v); }}>
                    <SelectTrigger className="h-14 rounded-2xl bg-background focus:ring-2 focus:ring-primary/20"><SelectValue placeholder="Language" /></SelectTrigger>
                    <SelectContent>{LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>

                {!isAncientMode && (
                  <div className="space-y-4">
                    <Label className="text-xl font-bold flex items-center gap-3"><Dog className="h-5 w-5 text-purple-500" />Companion</Label>
                    <Select value={favAnimal} onValueChange={(v) => { haptic.tap(); SoundEngine.play('tap'); setValue('favoriteAnimal', v); }}>
                      <SelectTrigger className="h-14 rounded-2xl bg-background focus:ring-2 focus:ring-primary/20"><SelectValue placeholder="Companion" /></SelectTrigger>
                      <SelectContent>{FAVORITE_ANIMALS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full h-20 text-3xl font-headline font-bold rounded-[2rem] shadow-xl bg-accent hover:bg-accent/90 pressable">
              {isLoading ? <span className="flex items-center gap-4"><Sparkles className="animate-spin h-8 w-8" /> Writing magic...</span> : <span className="flex items-center gap-2"><Zap className="h-8 w-8" /> Create My Tale <ChevronRight className="h-7 w-7" /></span>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
