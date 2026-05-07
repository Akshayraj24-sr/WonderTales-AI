
"use client"

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Wand2, Rocket, Map, Stars, Ghost, Zap, FlaskConical, Anchor, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { StoryInput } from '@/ai/flows/ai-story-generation-flow';

const schema = z.object({
  characterName: z.string().min(1, "What's our hero called?"),
  characterType: z.string().min(1, "What kind of hero are they?"),
  setting: z.string().min(1, "Where does the adventure happen?"),
  magicalObject: z.string().min(1, "What magical item do they have?"),
});

interface StoryFormProps {
  onSubmit: (data: StoryInput) => void;
  isLoading: boolean;
}

const CHARACTER_TYPES = [
  'Wizard', 'Dinosaur', 'Princess', 'Robot', 'Dragon', 'Explorer', 
  'Space Pilot', 'Talking Cat', 'Pirate', 'Fairy', 'Astronaut', 'Superhero'
];

const SETTINGS = [
  'Magical Forest', 'Outer Space', 'Deep Ocean', 'Candy Land', 
  'Giant Garden', 'Cloud Kingdom', 'Ice Castle', 'Ancient Pyramid', 
  'Jungle Temple', 'Underwater City', 'Dino Valley'
];

const MAGICAL_OBJECTS = [
  'Magic Wand', 'Golden Map', 'Jetpack', 'Talking Mirror', 
  'Super Compass', 'Invisibility Cloak', 'Crystal Ball', 
  'Flying Carpet', 'Time Machine', 'Rainbow Key', 'Growing Seed'
];

export function StoryForm({ onSubmit, isLoading }: StoryFormProps) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<StoryInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      characterType: 'Wizard',
      setting: 'Magical Forest',
      magicalObject: 'Magic Wand'
    }
  });

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-2xl border-none bg-white/90 backdrop-blur-xl overflow-hidden rounded-[3rem]">
      <CardHeader className="text-center bg-gradient-to-b from-primary/20 to-transparent pb-10 pt-12">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
            <div className="relative p-5 bg-white rounded-3xl shadow-xl animate-float">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>
          </div>
        </div>
        <CardTitle className="text-4xl font-headline font-bold text-accent">Create Your Adventure!</CardTitle>
        <CardDescription className="text-xl text-muted-foreground font-medium mt-2">
          Tell us about your story and our AI will bring it to life.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-8 md:p-12 space-y-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            {/* Character Name */}
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2 text-slate-700">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                Character Name
              </Label>
              <Input 
                {...register('characterName')}
                placeholder="e.g. Barnaby the Brave" 
                className="text-lg h-14 rounded-2xl bg-slate-50 border-slate-200 focus:border-primary focus:ring-primary transition-all px-6"
              />
              {errors.characterName && <p className="text-destructive text-sm font-bold ml-2">{errors.characterName.message}</p>}
            </div>

            {/* Character Type */}
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2 text-slate-700">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Stars className="h-5 w-5 text-blue-500" />
                </div>
                Character Type
              </Label>
              <Select onValueChange={(v) => setValue('characterType', v)} defaultValue="Wizard">
                <SelectTrigger className="text-lg h-14 rounded-2xl bg-slate-50 border-slate-200 px-6">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {CHARACTER_TYPES.map(type => (
                    <SelectItem key={type} value={type} className="text-lg py-3">{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Setting */}
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2 text-slate-700">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Map className="h-5 w-5 text-green-500" />
                </div>
                Where are we going?
              </Label>
              <Select onValueChange={(v) => setValue('setting', v)} defaultValue="Magical Forest">
                <SelectTrigger className="text-lg h-14 rounded-2xl bg-slate-50 border-slate-200 px-6">
                  <SelectValue placeholder="Select setting" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {SETTINGS.map(s => (
                    <SelectItem key={s} value={s} className="text-lg py-3">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Magical Object */}
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2 text-slate-700">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Wand2 className="h-5 w-5 text-orange-500" />
                </div>
                Magical Object
              </Label>
              <Select onValueChange={(v) => setValue('magicalObject', v)} defaultValue="Magic Wand">
                <SelectTrigger className="text-lg h-14 rounded-2xl bg-slate-50 border-slate-200 px-6">
                  <SelectValue placeholder="Select object" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {MAGICAL_OBJECTS.map(o => (
                    <SelectItem key={o} value={o} className="text-lg py-3">{o}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-20 text-2xl font-headline font-bold rounded-[2rem] shadow-2xl hover:shadow-primary/20 transition-all duration-300 bg-accent hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="flex items-center gap-3">
                  <Sparkles className="animate-spin h-8 w-8" /> Writing your magic story...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <Zap className="h-8 w-8" /> Create My Story!
                </span>
              )}
            </Button>
            <p className="text-center text-muted-foreground font-medium mt-6">
              Each adventure is uniquely generated just for you! ✨
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
