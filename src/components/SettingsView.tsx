
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  Type, 
  User, 
  Sparkles, 
  Save, 
  ShieldCheck, 
  Settings,
  Palette,
  Layout,
  Check,
  Sun,
  Moon,
  Coffee,
  Baby,
  Mic2,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { SoundEngine } from '@/lib/sound-engine';
import { Badge } from '@/components/ui/badge';

interface SettingsData {
  childName: string;
  childEmoji: string;
  soundEnabled: boolean;
  textSize: 'small' | 'medium' | 'large';
  accentColor: string;
  appTheme: 'light' | 'dark' | 'warm';
  ageGroup: string;
  voicePersona: string;
}

const ACCENT_COLORS = [
  { name: 'Purple', hex: '#7C3AED', hsl: '260 100% 81%' },
  { name: 'Ocean Blue', hex: '#0891B2', hsl: '191 91% 36%' },
  { name: 'Forest Green', hex: '#059669', hsl: '160 93% 30%' },
  { name: 'Sunset Orange', hex: '#EA580C', hsl: '20 90% 48%' },
  { name: 'Rose Red', hex: '#DC2626', hsl: '0 72% 50%' },
  { name: 'Cotton Candy', hex: '#EC4899', hsl: '330 81% 60%' },
  { name: 'Golden', hex: '#D97706', hsl: '33 94% 43%' },
  { name: 'Midnight', hex: '#374151', hsl: '217 19% 27%' },
];

const THEMES = [
  { id: 'light', name: 'Light', icon: Sun, class: '' },
  { id: 'dark', name: 'Dark', icon: Moon, class: 'theme-dark' },
  { id: 'warm', name: 'Warm', icon: Coffee, class: 'theme-warm' },
];

const AGE_GROUPS = [
  { id: '3-5', emoji: '🐣', label: 'Tiny Tales', range: 'Ages 3–5' },
  { id: '6-8', emoji: '🌱', label: 'Story Explorer', range: 'Ages 6–8' },
  { id: '9-12', emoji: '🚀', label: 'Epic Adventures', range: 'Ages 9–12' },
];

const VOICE_PERSONAS = [
  { id: 'child-friendly-female', name: 'Sweet Female' },
  { id: 'standard-male', name: 'Grandpa Storyteller' },
  { id: 'playful-robot', name: 'Playful Robot' },
  { id: 'mystical-wizard', name: 'Mystical Wizard' },
];

export function SettingsView() {
  const { toast } = useToast();
  const [isBedtimeMode, setIsBedtimeMode] = useState(false);
  const [settings, setSettings] = useState<SettingsData>({
    childName: 'Brave Friend',
    childEmoji: '🌟',
    soundEnabled: true,
    textSize: 'medium',
    accentColor: '#7C3AED',
    appTheme: 'light',
    ageGroup: '6-8',
    voicePersona: 'child-friendly-female'
  });

  useEffect(() => {
    const checkBedtime = () => {
      setIsBedtimeMode(localStorage.getItem('wondertales_bedtime') === 'true');
    };

    const saved = localStorage.getItem('wondertales_settings');
    const savedAge = localStorage.getItem('ageGroup');
    
    checkBedtime();
    
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(prev => ({ 
          ...prev, 
          ...parsed,
          ageGroup: savedAge || parsed.ageGroup || '6-8',
          voicePersona: parsed.voicePersona || 'child-friendly-female'
        }));
        applyThemeAndColor(parsed.appTheme || 'light', parsed.accentColor || '#7C3AED');
      } catch (e) {
        console.error('Failed to parse settings');
      }
    }

    window.addEventListener('storage', checkBedtime);
    return () => window.removeEventListener('storage', checkBedtime);
  }, []);

  const applyThemeAndColor = (theme: string, hex: string) => {
    const root = document.documentElement;
    
    // Only apply theme classes if NOT in bedtime mode
    if (localStorage.getItem('wondertales_bedtime') !== 'true') {
      root.classList.remove('theme-dark', 'theme-warm');
      if (theme === 'dark') root.classList.add('theme-dark');
      if (theme === 'warm') root.classList.add('theme-warm');
    }

    const color = ACCENT_COLORS.find(c => c.hex === hex) || ACCENT_COLORS[0];
    root.style.setProperty('--primary', color.hsl);
    root.style.setProperty('--accent', color.hsl);
    root.style.setProperty('--ring', color.hsl);
  };

  const saveSettings = (newSettings: SettingsData) => {
    setSettings(newSettings);
    localStorage.setItem('wondertales_settings', JSON.stringify(newSettings));
    localStorage.setItem('ageGroup', newSettings.ageGroup);
    applyThemeAndColor(newSettings.appTheme, newSettings.accentColor);
    window.dispatchEvent(new Event('settings-update'));
  };

  const handleSaveClick = () => {
    SoundEngine.play('tap');
    saveSettings(settings);
    toast({
      title: "Settings Saved! ✨",
      description: "Your magical world is now customized.",
    });
  };

  const handleColorChange = (hex: string) => {
    if (isBedtimeMode) return;
    SoundEngine.play('tap');
    const updated = { ...settings, accentColor: hex };
    setSettings(updated);
    applyThemeAndColor(updated.appTheme, hex);
  };

  const handleThemeChange = (themeId: 'light' | 'dark' | 'warm') => {
    if (isBedtimeMode) return;
    SoundEngine.play('tap');
    const updated = { ...settings, appTheme: themeId };
    setSettings(updated);
    applyThemeAndColor(themeId, updated.accentColor);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <header className="text-center">
        <div className="bg-primary/10 w-20 h-20 rounded-[2.5rem] flex items-center justify-center mx-auto mb-4">
          <Settings className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-4xl font-headline font-bold text-primary">Magical Settings</h1>
        <p className="text-muted-foreground font-medium">Make WonderTales yours!</p>
      </header>

      <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden relative">
        <CardHeader className="bg-primary/5 pb-8 pt-10">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Palette className="h-6 w-6 text-primary" /> My Theme 🎨
            </CardTitle>
            {isBedtimeMode && (
              <Badge variant="outline" className="bg-lavender-100 text-[#9B72CF] border-[#9B72CF]/20 font-bold gap-1.5 py-1 px-3">
                <Lock className="h-3 w-3" /> Theme Locked
              </Badge>
            )}
          </div>
          <CardDescription className="text-muted-foreground">
            {isBedtimeMode 
              ? "Themes are disabled to keep your screen cozy for sleep." 
              : "Customize the colors of your world"}
          </CardDescription>
        </CardHeader>
        <CardContent className={cn("p-8 space-y-8 transition-opacity duration-300", isBedtimeMode && "opacity-40 grayscale pointer-events-none")}>
          <div className="space-y-4">
            <Label className="font-bold text-lg">Accent Colour</Label>
            <div className="flex flex-wrap gap-3">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.hex}
                  disabled={isBedtimeMode}
                  onClick={() => handleColorChange(color.hex)}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all pressable border-4 border-transparent",
                    settings.accentColor === color.hex && "ring-4 ring-primary/20 scale-110"
                  )}
                  style={{ backgroundColor: color.hex }}
                >
                  {settings.accentColor === color.hex && <Check className="h-4 w-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <Label className="font-bold text-lg">Background Theme</Label>
            <div className="grid grid-cols-3 gap-4">
              {THEMES.map((theme) => {
                const Icon = theme.icon;
                const isSelected = settings.appTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    disabled={isBedtimeMode}
                    onClick={() => handleThemeChange(theme.id as any)}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all pressable",
                      isSelected 
                        ? "bg-primary/10 border-primary text-primary" 
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <Icon className="h-6 w-6 mb-2" />
                    <span className="font-bold text-sm">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden">
        <CardHeader className="bg-primary/5 pb-8 pt-10">
          <CardTitle className="text-2xl flex items-center gap-2">
            <User className="h-6 w-6 text-primary" /> Hero Profile
          </CardTitle>
          <CardDescription className="text-muted-foreground">Update your little storyteller's details</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-1 space-y-2">
              <Label className="font-bold">Emoji</Label>
              <Input 
                value={settings.childEmoji}
                onChange={(e) => setSettings({ ...settings, childEmoji: e.target.value })}
                className="h-14 rounded-2xl text-2xl text-center px-0 bg-muted/20 border-border"
              />
            </div>
            <div className="col-span-3 space-y-2">
              <Label className="font-bold">Child's Name</Label>
              <Input 
                value={settings.childName}
                onChange={(e) => setSettings({ ...settings, childName: e.target.value })}
                placeholder="Enter hero name..."
                className="h-14 rounded-2xl bg-muted/20 border-border text-lg px-6"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <Label className="font-bold text-lg flex items-center gap-2">
              <Baby className="h-5 w-5 text-primary" /> Age Group
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {AGE_GROUPS.map((age) => {
                const isSelected = settings.ageGroup === age.id;
                return (
                  <button
                    key={age.id}
                    onClick={() => setSettings({ ...settings, ageGroup: age.id })}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all pressable",
                      isSelected 
                        ? "bg-primary/10 border-primary text-primary" 
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <span className="text-3xl mb-1">{age.emoji}</span>
                    <span className="font-bold text-xs">{age.label}</span>
                    <span className="text-[10px] opacity-60 font-bold mt-0.5">{age.range}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden">
        <CardHeader className="bg-primary/5 pb-8 pt-10">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Type className="h-6 w-6 text-primary" /> Story Reading
          </CardTitle>
          <CardDescription className="text-muted-foreground">Adjust how stories look and sound</CardDescription>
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
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/50"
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

          <div className="space-y-4 pt-4">
            <Label className="font-bold text-lg flex items-center gap-2">
              <Mic2 className="h-5 w-5 text-primary" /> Narration Voice
            </Label>
            <Select 
              value={settings.voicePersona}
              onValueChange={(v) => setSettings({ ...settings, voicePersona: v })}
            >
              <SelectTrigger className="h-14 rounded-2xl bg-muted/20 border-border text-lg px-6">
                <SelectValue placeholder="Pick a voice persona" />
              </SelectTrigger>
              <SelectContent>
                {VOICE_PERSONAS.map(v => (
                  <SelectItem key={v.id} value={v.id} className="text-lg py-3">
                    {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-6 bg-muted/20 rounded-[2rem]">
            <div className="flex items-center gap-4">
              <div className="bg-background p-3 rounded-2xl shadow-sm text-primary border border-border">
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
        className="w-full h-16 rounded-[2rem] text-xl font-bold bg-primary text-primary-foreground hover:opacity-90 shadow-xl pressable"
      >
        <Save className="h-6 w-6 mr-2" /> Save All Settings
      </Button>

      <div className="text-center pt-8">
        <div className="flex items-center justify-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-widest">
          <ShieldCheck className="h-4 w-4" /> Child-Safe Content Guaranteed
        </div>
        <p className="text-[10px] text-muted-foreground opacity-50 font-bold mt-2">WonderTales v1.0 ✨</p>
      </div>
    </div>
  );
}
