"use client"

import React, { useState } from 'react';
import { 
  Settings, 
  Moon, 
  GraduationCap, 
  Volume2, 
  Music, 
  ShieldCheck, 
  ChevronLeft,
  Loader2,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface AppPreferencesProps {
  onBack: () => void;
}

export function AppPreferences({ onBack }: AppPreferencesProps) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const handleToggle = (field: string, value: boolean) => {
    if (!userDocRef) return;
    setIsSaving(true);
    updateDocumentNonBlocking(userDocRef, {
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleSelectChange = (field: string, value: string) => {
    if (!userDocRef) return;
    setIsSaving(true);
    updateDocumentNonBlocking(userDocRef, {
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
    setTimeout(() => setIsSaving(false), 500);
  };

  if (isProfileLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <Button variant="ghost" onClick={onBack} className="font-bold gap-2 mb-4">
        <ChevronLeft className="h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="glass rounded-[2.5rem] overflow-hidden border-none shadow-xl">
        <CardHeader className="bg-primary/10 pb-8 pt-10 text-center">
          <div className="bg-white/80 w-16 h-16 rounded-2xl flex items-center justify-center shadow-md mb-4 mx-auto">
            <Settings className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-bold text-accent">App Preferences</CardTitle>
          <CardDescription className="text-lg font-medium">Customize your storytelling experience</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          {/* Mode Toggles */}
          <div className="space-y-6">
            <div className="flex items-center justify-between glass p-6 rounded-[2rem]">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-2xl text-blue-600">
                  <Moon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Bedtime Mode</h4>
                  <p className="text-sm text-muted-foreground">Calmer UI and gentle narration for sleep.</p>
                </div>
              </div>
              <Switch 
                checked={profileData?.bedtimeModeEnabled}
                onCheckedChange={(checked) => handleToggle('bedtimeModeEnabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between glass p-6 rounded-[2rem]">
              <div className="flex items-center gap-4">
                <div className="bg-orange-100 p-3 rounded-2xl text-orange-600">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Educational Mode</h4>
                  <p className="text-sm text-muted-foreground">Focus stories on learning and morals.</p>
                </div>
              </div>
              <Switch 
                checked={profileData?.educationalModeEnabled}
                onCheckedChange={(checked) => handleToggle('educationalModeEnabled', checked)}
              />
            </div>
          </div>

          {/* Selection Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-primary" /> Narration Voice
              </Label>
              <Select 
                defaultValue={profileData?.preferredNarrationVoice || 'child-friendly-female'}
                onValueChange={(v) => handleSelectChange('preferredNarrationVoice', v)}
              >
                <SelectTrigger className="text-lg h-12 rounded-xl">
                  <SelectValue placeholder="Select voice" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="child-friendly-female">Sweet Female Voice</SelectItem>
                  <SelectItem value="standard-male">Grandpa Storyteller</SelectItem>
                  <SelectItem value="playful-robot">Playful Robot</SelectItem>
                  <SelectItem value="mystical-wizard">Mystical Wizard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Music className="h-5 w-5 text-primary" /> Music Mood
              </Label>
              <Select 
                defaultValue={profileData?.preferredBackgroundMusicMood || 'adventurous'}
                onValueChange={(v) => handleSelectChange('preferredBackgroundMusicMood', v)}
              >
                <SelectTrigger className="text-lg h-12 rounded-xl">
                  <SelectValue placeholder="Select mood" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="calm">Calm & Soothing</SelectItem>
                  <SelectItem value="adventurous">Adventurous & Epic</SelectItem>
                  <SelectItem value="whimsical">Whimsical & Fun</SelectItem>
                  <SelectItem value="mysterious">Mysterious & Magical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* App Info Section */}
          <div className="pt-8 border-t border-slate-100">
            <h4 className="font-bold text-accent mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" /> Safety & Magic
            </h4>
            <div className="bg-slate-50 rounded-[2rem] p-6 text-sm text-slate-600 space-y-4">
              <p className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-primary" /> 
                WonderTales AI uses child-safe filtering to ensure all adventures are age-appropriate.
              </p>
              <p className="flex items-center gap-3">
                <GraduationCap className="h-4 w-4 text-primary" /> 
                Stories are designed to promote emotional intelligence and creative thinking.
              </p>
              <div className="pt-2 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Version 1.2.0 "Magic Dust"</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
