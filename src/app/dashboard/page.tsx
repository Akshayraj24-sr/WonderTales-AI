"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  BookOpen, 
  Activity, 
  LogOut, 
  PlusCircle,
  Sparkles,
  ChevronRight,
  Menu,
  Star,
  Library,
  Flame,
  History,
  Medal,
  Moon,
  Sun,
  Trophy,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { StoryForm } from '@/components/StoryForm';
import { StoryBook } from '@/components/StoryBook';
import { ProfileSettings } from '@/components/ProfileSettings';
import { AppPreferences } from '@/components/AppPreferences';
import { generateAIStory, type StoryInput, type StoryOutput } from '@/ai/flows/ai-story-generation-flow';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { getStreakData, type StreakData } from '@/lib/streak';
import { getXPData, getLevelInfo } from '@/lib/xp';
import { XpLevelCard } from '@/components/XpLevelCard';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const SETTING_THEMES: Record<string, { gradient: string; emojis: string[] }> = {
  Space: { gradient: "from-[#0D0D2B] to-[#4A0080]", emojis: ["🚀", "🪐", "⭐", "🛸", "☄️", "👽", "🛰️"] },
  Forest: { gradient: "from-[#0A3D0A] to-[#228B22]", emojis: ["🌲", "🍄", "🦉", "🦌", "🌿", "🐿️", "🦊"] },
  Ocean: { gradient: "from-[#003366] to-[#0099CC]", emojis: ["🐬", "🐙", "🐚", "🐠", "🌊", "🐋", "🦈"] },
  Castle: { gradient: "from-[#3D0000] to-[#B8860B]", emojis: ["🏰", "⚔️", "👑", "🛡️", "🐉", "🧙", "💎"] },
  City: { gradient: "from-[#1A1A2E] to-[#16213E]", emojis: ["🏙️", "🚕", "🏢", "🚉", "🗼", "🌇", "🍕"] },
  Default: { gradient: "from-[#7C3AED] to-[#A855F7]", emojis: ["✨", "🌈", "🍭", "🎈", "🎭", "🪄", "🌟"] }
};

const MILESTONES = {
  3: { name: 'Story Starter', emoji: '🌱' },
  7: { name: 'On Fire', emoji: '🔥' },
  14: { name: 'Story Hero', emoji: '🦸' },
  30: { name: 'Legend', emoji: '👑' },
};

function StoryCoverCard({ story, onClick }: { story: any; onClick: () => void }) {
  const setting = story.input?.setting || 'Default';
  const theme = SETTING_THEMES[setting] || SETTING_THEMES.Default;
  
  const emojiPositions = useMemo(() => {
    return theme.emojis.slice(0, 5).map((emoji, i) => {
      const seed = story.id.charCodeAt(i % story.id.length);
      return {
        emoji,
        left: `${(seed * 7) % 80 + 10}%`,
        top: `${(seed * 13) % 60 + 10}%`,
        delay: `${(seed % 5)}s`,
        duration: `${3 + (seed % 3)}s`
      };
    });
  }, [story.id, theme.emojis]);

  return (
    <Card 
      className={cn(
        "relative w-[140px] h-[190px] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-none group flex-shrink-0 pressable card-hover",
        "bg-gradient-to-br",
        theme.gradient
      )}
      onClick={onClick}
    >
      <div className="absolute top-1 right-1 z-20">
        <Sparkles className="h-4 w-4 text-yellow-300 opacity-60 group-hover:opacity-100" />
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {emojiPositions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl"
            style={{ left: pos.left, top: pos.top }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: parseFloat(pos.duration), repeat: Infinity, delay: parseFloat(pos.delay) }}
          >
            {pos.emoji}
          </motion.div>
        ))}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-3 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        <p className="text-[10px] text-white/70 font-bold truncate mb-0.5">
          {story.input?.characterName || 'Brave Friend'}
        </p>
        <h4 className="text-xs font-bold text-white leading-tight line-clamp-2">
          {story.title}
        </h4>
        {story.rating && (
          <div className="flex gap-0.5 mt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn("h-2 w-2", i < story.rating ? "text-yellow-400 fill-yellow-400" : "text-white/20")} />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function NavItems({ setView, setIsNavOpen }: { setView: (v: any) => void, setIsNavOpen: (o: boolean) => void }) {
  const items = [
    { id: 'hub', label: 'Dashboard', icon: Activity },
    { id: 'creator', label: 'Create Story', icon: PlusCircle },
    { id: 'library', label: 'The Great Library', icon: Library },
    { id: 'history', label: 'History (7d)', icon: History },
    { id: 'achievements', label: 'Achievements', icon: Medal },
  ] as const;

  return (
    <div className="flex flex-col gap-2 mt-8">
      {items.map((item) => (
        <Button 
          key={item.id}
          variant="ghost" 
          className="justify-start gap-3 h-12 rounded-xl text-lg font-bold pressable" 
          onClick={() => { setView(item.id); setIsNavOpen(false); }}
        >
          <item.icon className="h-5 w-5" /> {item.label}
        </Button>
      ))}
    </div>
  );
}

function StarsBackground() {
  const [stars, setStars] = useState<{ left: string; top: string; size: string; duration: string; delay: string }[]>([]);

  useEffect(() => {
    const newStars = Array.from({ length: 50 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 3}px`,
      duration: `${2 + Math.random() * 2}s`,
      delay: `${Math.random() * 5}s`
    }));
    setStars(newStars);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {stars.map((star, i) => (
        <div 
          key={i}
          className="star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            '--duration': star.duration,
            '--delay': star.delay
          } as any}
        />
      ))}
      <div className="shooting-star" style={{ top: '20%', right: '10%' }} />
      <div className="shooting-star" style={{ top: '60%', right: '30%', animationDelay: '4s' }} />
    </div>
  );
}

type DashboardView = 'hub' | 'creator' | 'reader' | 'profile' | 'preferences' | 'history' | 'achievements' | 'library';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  
  const [view, setView] = useState<DashboardView>('hub');
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);
  const [currentStoryId, setCurrentStoryId] = useState<string | undefined>(undefined);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [xpData, setXpData] = useState({ totalXP: 0 });
  const [milestonePopup, setMilestonePopup] = useState<{ name: string; emoji: string; count: number } | null>(null);
  const [bedtimeMode, setBedtimeMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedBedtime = localStorage.getItem('wondertales_bedtime') === 'true';
    setBedtimeMode(savedBedtime);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (bedtimeMode) {
      document.body.classList.add('bedtime-mode');
    } else {
      document.body.classList.remove('bedtime-mode');
    }
    localStorage.setItem('wondertales_bedtime', bedtimeMode.toString());
  }, [bedtimeMode, mounted]);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profileData } = useDoc(userDocRef);

  useEffect(() => {
    if (mounted) {
      setStreakData(getStreakData());
      setXpData(getXPData());
    }
  }, [view, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const handleStorageChange = () => {
      const data = getStreakData();
      setStreakData(data);
      setXpData(getXPData());
      const m = MILESTONES[data.currentStreak as keyof typeof MILESTONES];
      if (m) {
        setMilestonePopup({ ...m, count: data.currentStreak });
        if (typeof window !== 'undefined' && (window as any).confetti) {
          (window as any).confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    if (view === 'hub') handleStorageChange();
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [view, mounted]);

  const latestStoriesQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'users', user.uid, 'childProfiles', 'default', 'stories'),
      orderBy('updatedAt', 'desc'),
      limit(10)
    );
  }, [user, db]);
  const { data: recentStories } = useCollection(latestStoriesQuery);

  const allStoriesQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'users', user.uid, 'childProfiles', 'default', 'stories'),
      orderBy('createdAt', 'desc')
    );
  }, [user, db]);
  const { data: allStories } = useCollection(allStoriesQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = () => {
    signOut(auth);
  };

  const handleGenerateStory = async (input: StoryInput) => {
    setIsLoadingStory(true);
    try {
      const story = await generateAIStory(input);
      setCurrentStory(story);
      setCurrentInput(input);
      setCurrentStoryId(undefined);
      setView('reader');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingStory(false);
    }
  };

  const handleContinueStory = (story: any) => {
    setCurrentStory({
      title: story.title,
      summary: story.summary,
      chapters: story.chapters
    });
    setCurrentInput(story.input);
    setCurrentStoryId(story.id);
    setView('reader');
  };

  if (isUserLoading || !user || !mounted) return null;

  const userLevel = getLevelInfo(xpData.totalXP);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      {bedtimeMode && <StarsBackground />}
      
      <AnimatePresence>
        {milestonePopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white bedtime-mode:bg-slate-900 rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-primary" />
              <div className="text-7xl mb-6">{milestonePopup.emoji}</div>
              <h2 className="text-3xl font-headline font-bold text-accent mb-2">New Milestone!</h2>
              <p className="text-xl font-bold text-primary mb-4">{milestonePopup.name}</p>
              <p className="text-muted-foreground mb-8">You've reached a {milestonePopup.count} day streak!</p>
              <Button onClick={() => setMilestonePopup(null)} className="w-full rounded-full h-14 text-lg font-bold bg-accent hover:bg-accent/90 pressable">Keep going!</Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="h-20 bg-white/80 bedtime-mode:bg-slate-900/80 backdrop-blur-md border-b px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 pressable">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="rounded-r-[2.5rem] border-none shadow-2xl bedtime-mode:bg-slate-900">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-2xl font-headline font-bold text-accent">
                  <Sparkles className="h-8 w-8 text-primary" /> WonderTales
                </SheetTitle>
              </SheetHeader>
              <NavItems setView={setView} setIsNavOpen={setIsNavOpen} />
            </SheetContent>
          </Sheet>
          <span className="text-2xl font-headline font-bold text-accent hidden md:inline">WonderTales</span>
          {bedtimeMode && (
            <div className="bg-lavender-100 text-[#9B72CF] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border border-[#9B72CF]/20">
              <Moon className="h-3 w-3" /> Bedtime Mode
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full pressable" onClick={() => setBedtimeMode(!bedtimeMode)}>
            {bedtimeMode ? <Sun className="h-6 w-6 text-yellow-400" /> : <Moon className="h-6 w-6 text-slate-500" />}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 p-0 rounded-full ring-2 ring-primary/20 pressable">
                <Avatar>
                  <AvatarImage src={profileData?.avatarUrl} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {(profileData?.username || user.displayName || user.email)?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-4 shadow-2xl border-none bedtime-mode:bg-slate-800">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="font-bold text-lg">{profileData?.username || user.displayName || 'Hero'}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem className="rounded-xl h-10 pressable" onClick={() => setView('profile')}>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl h-10 pressable" onClick={() => setView('preferences')}>App Preferences</DropdownMenuItem>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive rounded-xl h-10 focus:bg-destructive/10 pressable">
                <LogOut className="h-4 w-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-10 z-10">
        <AnimatePresence mode="wait">
          {isLoadingStory ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-4xl mx-auto space-y-8 py-20">
              <div className="text-center space-y-4 mb-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <h2 className="text-3xl font-headline font-bold text-accent">Dreaming up your adventure...</h2>
              </div>
              <div className="space-y-4">
                <div className="skeleton-line" />
                <div className="skeleton-line w-[90%]" />
                <div className="skeleton-line w-[95%]" />
                <div className="skeleton-line w-[85%]" />
                <div className="skeleton-line w-[92%]" />
              </div>
            </motion.div>
          ) : view === 'hub' && (
            <motion.div key="hub" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="max-w-6xl mx-auto space-y-12">
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    Welcome, {profileData?.username?.split(' ')[0] || user.displayName?.split(' ')[0] || 'Hero'}! {userLevel.emoji}
                  </h1>
                  <p className="text-muted-foreground font-medium text-lg">Your magical world awaits...</p>
                </div>
                <Button size="lg" className="rounded-full bg-accent hover:bg-accent/90 shadow-lg px-8 h-14 text-lg font-bold gap-2 pressable" onClick={() => setView('creator')}>
                  <Plus className="h-6 w-6" /> Create New Tale
                </Button>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden bg-gradient-to-br from-white to-orange-50/30 bedtime-mode:from-slate-800 card-hover">
                  <CardContent className="p-8 flex items-center gap-8 h-full">
                    <div className="bg-orange-100 bedtime-mode:bg-orange-900/30 p-6 rounded-[2.5rem]">
                      <Flame className={cn("h-16 w-16 text-orange-500", streakData?.currentStreak && streakData.currentStreak > 0 ? "animate-pulse" : "opacity-40")} />
                    </div>
                    <div>
                      {streakData?.currentStreak && streakData.currentStreak > 0 ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-[40px] font-bold leading-none">{streakData.currentStreak}</span>
                          <span className="text-xl font-bold text-muted-foreground">day streak!</span>
                        </div>
                      ) : (
                        <h3 className="text-2xl font-headline font-bold">Start your streak today! 🌟</h3>
                      )}
                      <p className="text-sm text-slate-400 font-bold mt-1 uppercase tracking-widest">Best: {streakData?.longestStreak || 0} days</p>
                    </div>
                  </CardContent>
                </Card>
                <XpLevelCard />
              </div>

              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <Library className="h-6 w-6 text-primary" /> Your Recent Adventures
                  </h2>
                  <Button variant="link" className="font-bold text-primary pressable" onClick={() => setView('library')}>
                    Full Library <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                
                <ScrollArea className="w-full whitespace-nowrap pb-4">
                  <div className="flex gap-6">
                    {recentStories?.length ? recentStories.map((story: any) => (
                      <StoryCoverCard 
                        key={story.id} 
                        story={story} 
                        onClick={() => handleContinueStory(story)} 
                      />
                    )) : (
                      <div className="h-[190px] w-full glass rounded-[2rem] flex flex-col items-center justify-center text-center p-8 border-dashed border-2">
                        <Sparkles className="h-8 w-8 text-slate-300 mb-2" />
                        <p className="font-bold text-muted-foreground">No stories yet!</p>
                      </div>
                    )}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </section>

              <section className="relative overflow-hidden rounded-[3rem] bg-gradient-to-r from-primary to-accent p-10 text-white shadow-2xl card-hover pressable">
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                  <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-sm">
                    <History className="h-16 w-16 text-yellow-400" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-headline font-bold">Explore a Legend</h3>
                    <p className="text-xl font-medium opacity-90">Experience the epic tale of the Ramayana in 4 magical parts.</p>
                    <div className="pt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                      <Button variant="secondary" className="rounded-full font-bold px-8 h-12 pressable" onClick={() => setView('creator')}>Read Legend</Button>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {view === 'library' && (
            <motion.div key="library" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="max-w-6xl mx-auto space-y-10">
              <header className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    <Library className="h-8 w-8 text-primary" /> The Great Library
                  </h1>
                  <p className="text-muted-foreground font-medium text-lg">All your magical memories, saved forever.</p>
                </div>
                <Button variant="ghost" className="font-bold gap-2 pressable" onClick={() => setView('hub')}>
                  <ChevronRight className="h-4 w-4 rotate-180" /> Back
                </Button>
              </header>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {allStories?.length ? allStories.map((story: any) => (
                  <StoryCoverCard 
                    key={story.id} 
                    story={story} 
                    onClick={() => handleContinueStory(story)} 
                  />
                )) : (
                  <div className="col-span-full py-20 text-center glass rounded-[2.5rem]">
                    <Library className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold">Your library is empty</h3>
                    <Button onClick={() => setView('creator')} className="mt-4 rounded-full px-8 pressable">Create First Tale</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="max-w-6xl mx-auto space-y-8">
              <header className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    <History className="h-8 w-8 text-primary" /> Recent History
                  </h1>
                  <p className="text-muted-foreground font-medium">Stories from the last 7 days.</p>
                </div>
                <Button variant="ghost" className="pressable" onClick={() => setView('hub')}>Back</Button>
              </header>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6">
                {recentStories?.map((story: any) => (
                  <StoryCoverCard key={story.id} story={story} onClick={() => handleContinueStory(story)} />
                ))}
              </div>
            </motion.div>
          )}

          {view === 'creator' && (
            <motion.div key="creator" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <Button variant="ghost" className="font-bold gap-2 mb-6 pressable" onClick={() => setView('hub')}>
                <ChevronRight className="h-4 w-4 rotate-180" /> Back to Hub
              </Button>
              <StoryForm onSubmit={handleGenerateStory} isLoading={isLoadingStory} />
            </motion.div>
          )}

          {view === 'reader' && currentStory && (
            <motion.div key="reader" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <StoryBook 
                story={currentStory} 
                input={currentInput!} 
                onReset={() => setView('hub')}
                existingStoryId={currentStoryId}
                bedtimeMode={bedtimeMode}
              />
            </motion.div>
          )}

          {view === 'profile' && <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}><ProfileSettings onBack={() => setView('hub')} /></motion.div>}
          {view === 'preferences' && <motion.div key="preferences" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}><AppPreferences onBack={() => setView('hub')} /></motion.div>}
          
          {view === 'achievements' && (
            <motion.div key="achievements" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="max-w-4xl mx-auto space-y-8">
              <header className="text-center">
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h1 className="text-4xl font-headline font-bold">Magical Achievements</h1>
              </header>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { name: 'First Tale', icon: '✨', unlocked: true },
                  { name: 'Ancient Reader', icon: '📜', unlocked: false },
                  { name: 'Night Owl', icon: '🦉', unlocked: bedtimeMode },
                  { name: 'Story Master', icon: '👑', unlocked: xpData.totalXP >= 1000 },
                  { name: 'Flame Walker', icon: '🔥', unlocked: (streakData?.currentStreak || 0) >= 7 }
                ].map((ach, i) => (
                  <Card key={i} className={cn("rounded-3xl border-none p-6 text-center transition-all card-hover", ach.unlocked ? "glass bg-yellow-50/50" : "bg-slate-100 opacity-50")}>
                    <div className="text-4xl mb-3">{ach.icon}</div>
                    <h3 className="font-bold text-lg">{ach.name}</h3>
                    <p className="text-xs mt-1 font-bold text-muted-foreground uppercase">{ach.unlocked ? 'Unlocked!' : 'Keep Reading'}</p>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}