"use client"

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Wand2, Rocket, Map, Stars } from 'lucide-react';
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

export function StoryForm({ onSubmit, isLoading }: StoryFormProps) {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<StoryInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      characterType: 'Wizard',
      setting: 'Magical Forest',
      magicalObject: 'Magic Wand'
    }
  });

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl border-primary/20 bg-white/80 backdrop-blur-sm overflow-hidden">
      <CardHeader className="text-center bg-primary/10 pb-8">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-white rounded-full shadow-md animate-bounce">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
        </div>
        <CardTitle className="text-3xl font-bold text-accent">Create Your Adventure!</CardTitle>
        <CardDescription className="text-lg text-muted-foreground font-medium">
          Tell us about your story and our AI will bring it to life.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-8 space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" /> Character Name
              </Label>
              <Input 
                {...register('characterName')}
                placeholder="e.g. Barnaby" 
                className="text-lg h-12 rounded-xl focus:ring-primary"
              />
              {errors.characterName && <p className="text-destructive text-sm font-bold">{errors.characterName.message}</p>}
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Stars className="h-5 w-5 text-primary" /> Character Type
              </Label>
              <Select onValueChange={(v) => setValue('characterType', v)} defaultValue="Wizard">
                <SelectTrigger className="text-lg h-12 rounded-xl">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {['Wizard', 'Dinosaur', 'Princess', 'Robot', 'Dragon', 'Explorer', 'Space Pilot', 'Talking Cat'].map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" /> Where are we going?
              </Label>
              <Select onValueChange={(v) => setValue('setting', v)} defaultValue="Magical Forest">
                <SelectTrigger className="text-lg h-12 rounded-xl">
                  <SelectValue placeholder="Select setting" />
                </SelectTrigger>
                <SelectContent>
                  {['Magical Forest', 'Outer Space', 'Deep Ocean', 'Candy Land', 'Giant Garden', 'Cloud Kingdom', 'Ice Castle'].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-primary" /> Magical Object
              </Label>
              <Select onValueChange={(v) => setValue('magicalObject', v)} defaultValue="Magic Wand">
                <SelectTrigger className="text-lg h-12 rounded-xl">
                  <SelectValue placeholder="Select object" />
                </SelectTrigger>
                <SelectContent>
                  {['Magic Wand', 'Golden Map', 'Jetpack', 'Talking Mirror', 'Super Compass', 'Invisibility Cloak', 'Crystal Ball'].map(o => (
                    <SelectItem key={o} value={o}>{o}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-16 text-xl font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 bg-accent hover:bg-accent/90"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="animate-spin h-6 w-6" /> Writing your magic story...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="h-6 w-6" /> Create My Story!
              </span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
