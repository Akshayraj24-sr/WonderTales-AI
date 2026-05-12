"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Flame, 
  Star, 
  BookOpen, 
  Sparkles, 
  Lock,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { getStreakData } from '@/lib/streak';
import { getXPData } from '@/lib/xp';
import { cn } from '@/lib/utils';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  emoji?: string;
  isUnlocked: boolean;
  progress?: number;
  category: 'streak' | 'level' | 'stories' | 'moods';
}

export function BadgesView({ allStories = [] }: { allStories?: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const streakData = useMemo(() => getStreakData(), [mounted]);
  const xpData = useMemo(() => getXPData(), [mounted]);
  
  const badges: Badge[] = useMemo(() => {
    if (!mounted) return [];
    
    const storyCount = allStories.length;
    const uniqueMoods = new Set(allStories.map(s => s.input?.storyStyle).filter(Boolean));

    const badgeList: Badge[] = [
      // Streak Badges
      {
        id: 'streak-3',
        name: 'Story Sprout',
        description: 'Reach a 3-day story streak',
        icon: <Flame className="h-10 w-10" />,
        emoji: '🌱',
        isUnlocked: streakData.longestStreak >= 3,
        category: 'streak'
      },
      {
        id: 'streak-7',
        name: 'Magic Flame',
        description: 'Reach a 7-day story streak',
        icon: <Flame className="h-10 w-10" />,
        emoji: '🔥',
        isUnlocked: streakData.longestStreak >= 7,
        category: 'streak'
      },
      {
        id: 'streak-14',
        name: 'Tale Titan',
        description: 'Reach a 14-day story streak',
        icon: <Flame className="h-10 w-10" />,
        emoji: '🦸',
        isUnlocked: streakData.longestStreak >= 14,
        category: 'streak'
      },
      {
        id: 'streak-30',
        name: 'Eternal Storyteller',
        description: 'Reach a 30-day story streak',
        icon: <Flame className="h-10 w-10" />,
        emoji: '👑',
        isUnlocked: streakData.longestStreak >= 30,
        category: 'streak'
      },
      // Level Badges
      {
        id: 'level-weaver',
        name: 'Dream Weaver',
        description: 'Reach the Dream Weaver level',
        icon: <Sparkles className="h-10 w-10" />,
        emoji: '🌙',
        isUnlocked: xpData.totalXP >= 600,
        category: 'level'
      },
      {
        id: 'level-legend',
        name: 'Legendary Hero',
        description: 'Reach the Legend Storyteller level',
        icon: <Trophy className="h-10 w-10" />,
        emoji: '👑',
        isUnlocked: xpData.totalXP >= 1800,
        category: 'level'
      },
      // Story Count Badges
      {
        id: 'story-1',
        name: 'First Spark',
        description: 'Generate your very first story',
        icon: <BookOpen className="h-10 w-10" />,
        emoji: '✨',
        isUnlocked: storyCount >= 1,
        category: 'stories'
      },
      {
        id: 'story-10',
        name: 'Library Builder',
        description: 'Create 10 magical adventures',
        icon: <BookOpen className="h-10 w-10" />,
        emoji: '📚',
        isUnlocked: storyCount >= 10,
        category: 'stories'
      },
      // Mood Master
      {
        id: 'mood-master',
        name: 'Mood Master',
        description: 'Try all 4 story moods',
        icon: <Zap className="h-10 w-10" />,
        emoji: '🎭',
        isUnlocked: uniqueMoods.size >= 4,
        category: 'moods'
      }
    ];

    return badgeList;
  }, [mounted, streakData, xpData, allStories]);

  const handleBadgeClick = (badge: Badge) => {
    if (badge.isUnlocked) {
      haptic.success();
      SoundEngine.play('badge');
    } else {
      haptic.tap();
      SoundEngine.play('error');
    }
  };

  if (!mounted) return (
    <div className="flex items-center justify-center py-20">
      <Sparkles className="h-12 w-12 animate-pulse text-primary/40" />
    </div>
  );

  const categories = [
    { id: 'streak', name: 'Streak Badges', icon: <Flame className="h-5 w-5 text-orange-500" /> },
    { id: 'level', name: 'Level Badges', icon: <Star className="h-5 w-5 text-yellow-500" /> },
    { id: 'stories', name: 'Creation Badges', icon: <BookOpen className="h-5 w-5 text-blue-500" /> },
    { id: 'moods', name: 'Style Mastery', icon: <Zap className="h-5 w-5 text-purple-500" /> },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24">
      <header className="text-center space-y-4">
        <div className="bg-yellow-100 bedtime-mode:bg-yellow-900/30 w-24 h-24 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-lg animate-float">
          <Trophy className="h-12 w-12 text-yellow-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Your Trophy Room</h1>
        <p className="text-xl text-muted-foreground font-medium">Keep reading to unlock all the magic! ✨</p>
      </header>

      {categories.map((cat) => (
        <section key={cat.id} className="space-y-6">
          <div className="flex items-center gap-3 px-4">
            <div className="p-2 bg-muted/20 rounded-xl">{cat.icon}</div>
            <h2 className="text-2xl font-headline font-bold text-foreground">{cat.name}</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 px-2">
            {badges.filter(b => b.category === cat.id).map((badge) => (
              <motion.div
                key={badge.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleBadgeClick(badge)}
              >
                <Card className={cn(
                  "relative rounded-[2.5rem] border-none shadow-xl transition-all duration-500 overflow-hidden h-full group pressable",
                  badge.isUnlocked 
                    ? "bg-card border-2 border-primary/20 shadow-primary/5" 
                    : "bg-muted/10 opacity-60 grayscale border border-border/50"
                )}>
                  <CardContent className="p-8 flex flex-col items-center text-center gap-4">
                    <div className={cn(
                      "w-24 h-24 rounded-full flex items-center justify-center text-5xl transition-all duration-500 shadow-inner",
                      badge.isUnlocked 
                        ? "bg-primary/10 scale-110 rotate-0 group-hover:rotate-12" 
                        : "bg-muted/20"
                    )}>
                      {badge.isUnlocked ? (
                        <span>{badge.emoji}</span>
                      ) : (
                        <Lock className="h-10 w-10 text-muted-foreground/50" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-bold text-lg leading-tight text-foreground">{badge.name}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{badge.description}</p>
                    </div>

                    {badge.isUnlocked && (
                      <div className="absolute top-4 right-4 text-green-500">
                        <CheckCircle2 className="h-6 w-6 fill-green-50/20 animate-in zoom-in duration-300" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      ))}

      <section className="pt-8 px-2">
        <Card className="glass rounded-[3rem] border-none shadow-2xl overflow-hidden">
          <CardContent className="p-10 flex flex-col md:flex-row items-center justify-around gap-8 text-center">
            <div className="space-y-2">
              <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Total Stories</p>
              <h4 className="text-4xl font-headline font-bold text-accent">{allStories.length}</h4>
            </div>
            <div className="w-px h-12 bg-border/20 hidden md:block" />
            <div className="space-y-2">
              <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Longest Streak</p>
              <h4 className="text-4xl font-headline font-bold text-orange-400">{streakData.longestStreak} days</h4>
            </div>
            <div className="w-px h-12 bg-border/20 hidden md:block" />
            <div className="space-y-2">
              <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Total XP Earned</p>
              <h4 className="text-4xl font-headline font-bold text-primary">{xpData.totalXP}</h4>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
