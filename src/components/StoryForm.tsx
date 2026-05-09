"use client"

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Wand2, 
  Stars, 
  Zap, 
  Edit3, 
  ChevronRight, 
  Lightbulb, 
  BookType,
  Ghost,
  Languages,
  Moon,
  Laugh,
  Crown,
  BookOpen,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { StoryInput } from '@/ai/flows/ai-story-generation-flow';

const schema = z.object({
  characterName: z.string().optional(),
  characterType: z.string().min(1, "What kind of explorer are they?"),
  customCharacterType: z.string().optional(),
  storyStyle: z.string().min(1, "What's the vibe?"),
  customStoryStyle: z.string().optional(),
  language: z.string().min(1, "Select a language"),
  traditionalTheme: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface StoryFormProps {
  onSubmit: (data: StoryInput) => void;
  isLoading: boolean;
}

const CHARACTER_TYPES = [
  'Wizard', 'Dinosaur', 'Adventurer', 'Robot', 'Dragon', 'Explorer', 
  'Space Pilot', 'Talking Cat', 'Pirate', 'Fairy', 'Panda Ninja', 
  'Tiny Superhero', 'Galactic Knight', 'Polka-dot Elephant', 'Other...'
];

const STORY_STYLES = [
  'Sleeping/Bedtime', 
  'Wacky Cartoon', 
  'Royal Kingdom (King/Queen)', 
  'Classic Moral Story', 
  'Modern Adventure', 
  'Other...'
];

const TRADITIONAL_THEMES = [
  'None',
  'Ramayana',
  'Mahabharata',
  'Krishna Tales',
  'Kurukshetra Battle',
  'Panchatantra Stories'
];

const LANGUAGES = [
  'English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Spanish', 'French'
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
      characterType: 'Adventurer',
      storyStyle: 'Sleeping/Bedtime',
      language: 'English',
      traditionalTheme: 'None'
    }
  });

  const charType = watch('characterType');
  const styleType = watch('storyStyle');
  const selectedLanguage = watch('language');
  const selectedTheme = watch('traditionalTheme');

  const onFinalSubmit = (data: FormValues) => {
    const finalData: StoryInput = {
      characterName: data.characterName || undefined,
      characterType: data.characterType === 'Other...' ? data.customCharacterType || 'Adventurer' : data.characterType,
      storyStyle: data.storyStyle === 'Other...' ? data.customStoryStyle || 'A unique story' : data.storyStyle,
      language: data.language,
      traditionalTheme: data.traditionalTheme === 'None' ? undefined : data.traditionalTheme,
    };
    propOnSubmit(finalData);
  };

  const handleMagicSuggestion = () => {
    const name = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const type = CHARACTER_TYPES.filter(t => t !== 'Other...')[Math.floor(Math.random() * (CHARACTER_TYPES.length - 1))];
    const style = STORY_STYLES.filter(s => s !== 'Other...')[Math.floor(Math.random() * (STORY_STYLES.length - 1))];

    reset({
      characterName: name,
      characterType: type,
      storyStyle: style,
      language: selectedLanguage,
      traditionalTheme: 'None'
    });
  };

  const getStyleIcon = (style: string) => {
    switch (style) {
      case 'Sleeping/Bedtime': return <Moon className="h-5 w-5 text-indigo-500" />;
      case 'Wacky Cartoon': return <Laugh className="h-5 w-5 text-yellow-500" />;
      case 'Royal Kingdom (King/Queen)': return <Crown className="h-5 w-5 text-orange-500" />;
      case 'Classic Moral Story': return <BookOpen className="h-5 w-5 text-green-500" />;
      default: return <BookType className="h-5 w-5 text-indigo-500" />;
    }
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
            Just a few details to spark a magical adventure!
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-8 md:p-14 pt-4 space-y-8">
          <div className="flex justify-end items-center gap-3 mb-6">
            <span className="text-sm font-bold text-muted-foreground italic">Need an idea?</span>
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
                    <span>Surprise Me!</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="rounded-xl font-bold bg-accent text-white border-none">
                  <p>Let magic decide!</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <form onSubmit={handleSubmit(onFinalSubmit)} className="space-y-12">
            <div className="relative p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-br from-primary/5 via-white to-accent/5 border border-primary/10 shadow-sm overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
              <div className="relative space-y-6">
                <Label className="text-2xl font-headline font-bold flex items-center gap-4 text-accent">
                  <div className="bg-white p-3 rounded-2xl shadow-md">
                    <Edit3 className="h-6 w-6 text-primary" />
                  </div>
                  What shall our brave friend be called?
                  <span className="text-xs font-medium text-slate-400 font-body block md:inline md:ml-2">(Optional)</span>
                </Label>
                <div className="relative">
                  <Input 
                    {...register('characterName')}
                    placeholder="Enter a name or leave blank for a surprise..." 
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
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-blue-500">
                  <div className="bg-blue-100 p-2 rounded-xl">
                    <Stars className="h-5 w-5 text-blue-500" />
                  </div>
                  Who is the explorer of the story?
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

              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-indigo-500">
                  <div className="bg-indigo-100 p-2 rounded-xl">
                    {getStyleIcon(styleType)}
                  </div>
                  What's the mood of the story?
                </Label>
                <div className="space-y-3">
                  <Select value={styleType} onValueChange={(v) => setValue('storyStyle', v)}>
                    <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                      <SelectValue placeholder="Select mood" />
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
                          placeholder="Tell us about the mood..."
                          className="text-lg h-14 rounded-2xl bg-white border-primary/30 px-6 focus:ring-primary"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-primary">
                  <div className="bg-primary/10 p-2 rounded-xl">
                    <Languages className="h-5 w-5 text-primary" />
                  </div>
                  Choose Language
                </Label>
                <Select value={selectedLanguage} onValueChange={(v) => setValue('language', v)}>
                  <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[2rem] p-2">
                    {LANGUAGES.map(lang => (
                      <SelectItem key={lang} value={lang} className="text-lg py-3 rounded-xl">{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 group">
                <Label className="text-xl font-bold flex items-center gap-3 text-slate-700 ml-1 transition-colors group-hover:text-orange-500">
                  <div className="bg-orange-100 p-2 rounded-xl">
                    <History className="h-5 w-5 text-orange-500" />
                  </div>
                  Ancient Epics & Legends (Optional)
                </Label>
                <Select value={selectedTheme} onValueChange={(v) => setValue('traditionalTheme', v)}>
                  <SelectTrigger className="text-lg h-16 rounded-3xl bg-slate-50 border-slate-200 px-7 shadow-sm hover:bg-white">
                    <SelectValue placeholder="Choose a traditional theme" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[2rem] p-2">
                    {TRADITIONAL_THEMES.map(theme => (
                      <SelectItem key={theme} value={theme} className="text-lg py-3 rounded-xl">{theme}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Lightbulb className="h-4 w-4 text-primary animate-pulse" /> Each story is uniquely spun for your brave friend!
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
