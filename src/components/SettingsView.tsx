"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  Type, 
  User, 
  Sparkles, 
  Save, 
  ShieldCheck, 
  Settings 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SettingsData {
  childName: string;
  childEmoji: string;
  soundEnabled: boolean;
  textSize: 'small' | 'medium' | 'large';
}

export function SettingsView() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<SettingsData>({
    childName: 'Brave Friend',
    childEmoji: '🌟',
    soundEnabled: true,
    textSize: 'medium',
  });

  useEffect(() => {
    const saved = localStorage.getItem('wondertales_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse settings');
      }
    }
  }, []);

  const saveSettings = (newSettings: SettingsData) => {
    setSettings(newSettings);
    localStorage.setItem('wondertales_settings', JSON.stringify(newSettings));
    window.dispatchEvent(new Event('settings-update'));
  };

  const handleSaveClick = () => {
    saveSettings(settings);
    toast({
      title: "Settings Saved! ✨",
      description: "Your magical world is now customized.",
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <header className="text-center">
        <div className="bg-primary/10 w-20 h-20 rounded-[2.5rem] flex items-center justify-center mx-auto mb-4">
          <Settings className="h-10 w-10 text-accent" />
        </div>
        <h1 className="text-4xl font-headline font-bold text-accent">Magical Settings</h1>
        <p className="text-muted-foreground font-medium">Make WonderTales yours!</p>
      </header>

      <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden">
        <CardHeader className="bg-primary/5 pb-8 pt-10">
          <CardTitle className="text-2xl flex items-center gap-2">
            <User className="h-6 w-6 text-primary" /> Hero Profile
          </CardTitle>
          <CardDescription>Update your little storyteller's details</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-1 space-y-2">
              <Label className="font-bold">Emoji</Label>
              <Input 
                value={settings.childEmoji}
                onChange={(e) => setSettings({ ...settings, childEmoji: e.target.value })}
                className="h-14 rounded-2xl text-2xl text-center px-0"
              />
            </div>
            <div className="col-span-3 space-y-2">
              <Label className="font-bold">Child's Name</Label>
              <Input 
                value={settings.childName}
                onChange={(e) => setSettings({ ...settings, childName: e.target.value })}
                placeholder="Enter hero name..."
                className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden">
        <CardHeader className="bg-primary/5 pb-8 pt-10">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Type className="h-6 w-6 text-primary" /> Story Reading
          </CardTitle>
          <CardDescription>Adjust how stories look and sound</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div className="space-y-4">
            <Label className="font-bold text-lg">Story Text Size</Label>
            <RadioGroup 
              value={settings.textSize} 
              onValueChange={(v: any) => setSettings({ ...settings, textSize: v })}
              className="flex gap-4"
            >
              {['small', 'medium', 'large'].map((size) => (
                <div key={size} className="flex-1">
                  <RadioGroupItem value={size} id={size} className="peer sr-only" />
                  <Label
                    htmlFor={size}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all",
                      settings.textSize === size 
                        ? "bg-primary/10 border-primary text-primary" 
                        : "bg-white/50 border-slate-100 text-slate-400 hover:bg-slate-50"
                    )}
                  >
                    <span className={cn(
                      "font-bold capitalize",
                      size === 'small' ? 'text-sm' : size === 'medium' ? 'text-base' : 'text-lg'
                    )}>
                      {size}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem]">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm text-primary">
                {settings.soundEnabled ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
              </div>
              <div>
                <h4 className="font-bold text-lg">App Sounds</h4>
                <p className="text-xs text-muted-foreground font-medium">Magical pings and level-up sounds.</p>
              </div>
            </div>
            <Switch 
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => setSettings({ ...settings, soundEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Button 
        onClick={handleSaveClick}
        className="w-full h-16 rounded-[2rem] text-xl font-bold bg-accent hover:bg-accent/90 shadow-xl pressable"
      >
        <Save className="h-6 w-6 mr-2" /> Save All Settings
      </Button>

      <div className="text-center pt-8">
        <div className="flex items-center justify-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
          <ShieldCheck className="h-4 w-4" /> Child-Safe Content Guaranteed
        </div>
        <p className="text-[10px] text-slate-300 font-bold mt-2">WonderTales v1.0 ✨</p>
      </div>
    </div>
  );
}
