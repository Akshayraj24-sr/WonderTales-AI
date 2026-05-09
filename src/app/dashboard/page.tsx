"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  BookOpen, 
  Trophy, 
  Activity, 
  Settings, 
  LogOut, 
  PlusCircle,
  Sparkles,
  ChevronRight,
  Heart,
  UserCircle,
  Menu,
  Ghost,
  Star,
  Cat,
  Zap,
  History,
  Medal,
  Library,
  Flame,
  Search,
  BookMarked,
  X,
  Moon,
  Sun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { StoryForm } from '@/components/StoryForm';
import { StoryBook } from '@/components/StoryBook';
import { ProfileSettings } from '@/components/ProfileSettings';
import { AppPreferences } from '@/components/AppPreferences';
import { generateAIStory, type StoryInput, type StoryOutput } from '@/ai/flows/ai-story-generation-flow';
import { collection, query, orderBy, limit, doc, where, Timestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { getStreakData, type StreakData } from '@/lib/streak';
import { getXPData, getLevelInfo } from '@/lib/xp';
import { XpLevelCard } from '@/components/XpLevelCard';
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

const MILESTONES = {
  3: { name: 'Story Starter', emoji: '🌱' },
  7: { name: 'On Fire', emoji: '🔥' },
  14: { name: 'Story Hero', emoji: '🦸' },
  30: { name: 'Legend', emoji: '👑' },
};

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  
  const [view, setView] = useState<'hub' | 'creator' | 'reader' | 'profile' | 'preferences' | 'history' | 'achievements' | 'library'>('hub');
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);
  const [currentStoryId, setCurrentStoryId] = useState<string | undefined>(undefined);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [xpData, setXpData] = useState({ totalXP: 0 });
  const [milestonePopup, setMilestonePopup] = useState<{ name: string; emoji: string; count: number } | null>(null);
  const [bedtimeMode, setBedtimeMode] = useState(false);

  useEffect(() => {
    const savedBedtime = localStorage.getItem('wondertales_bedtime') === 'true';
    setBedtimeMode(savedBedtime);
  }, []);

  useEffect(() => {
    if (bedtimeMode) {
      document.body.classList.add('bedtime-mode');
    } else {
      document.body.classList.remove('bedtime-mode');
    }
    localStorage.setItem('wondertales_bedtime', bedtimeMode.toString());
  }, [bedtimeMode]);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profileData } = useDoc(userDocRef);

  useEffect(() => {
    setStreakData(getStreakData());
    setXpData(getXPData());
  }, [view]);

  // Check for newly reached milestones
  useEffect(() => {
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
  }, [view]);

  // Recent stories for the hub (Latest 6)
  const latestStoriesQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'users', user.uid, 'childProfiles', 'default', 'stories'),
      orderBy('updatedAt', 'desc'),
      limit(6)
    );
  }, [user, db]);
  const { data: recentStories } = useCollection(latestStoriesQuery);

  // History query (Last 7 days)
  const historyStoriesQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return query(
      collection(db, 'users', user.uid, 'childProfiles', 'default', 'stories'),
      where('updatedAt', '>=', Timestamp.fromDate(sevenDaysAgo)),
      orderBy('updatedAt', 'desc')
    );
  }, [user, db]);
  const { data: historyStories } = useCollection(historyStoriesQuery);

  // Full Library query (All saved stories)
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
      setCurrentStoryId(undefined); // New story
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

  if (isUserLoading || !user) return null;

  const userLevel = getLevelInfo(xpData.totalXP);

  const NavItems = () => (
    <>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('hub'); setIsNavOpen(false); }}><Activity className="h-5 w-5" /> Dashboard</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('creator'); setIsNavOpen(false); }}><PlusCircle className="h-5 w-5" /> Create Story</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('library'); setIsNavOpen(false); }}><Library className="h-5 w-5" /> The Great Library</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('history'); setIsNavOpen(false); }}><History className="h-5 w-5" /> History (7d)</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('achievements'); setIsNavOpen(false); }}><Medal className="h-5 w-5" /> Achievements</Button>
    </>
  );

  const StarsBackground = () => (
    <div className="fixed inset-0 pointer-events-none z-0">
      {Array.from({ length: 50 }).map((_, i) => (
        <div 
          key={i}
          className="star"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 3}px`,
            height: `${Math.random() * 3}px`,
            '--duration': `${2 + Math.random() * 2}s`,
            '--delay': `${Math.random() * 5}s`
          } as any}
        />
      ))}
      <div className="shooting-star" style={{ top: '20%', right: '10%' }} />
      <div className="shooting-star" style={{ top: '60%', right: '30%', animationDelay: '4s' }} />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {bedtimeMode && <StarsBackground />}
      
      {/* Milestone Popup */}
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
              <p className="text-muted-foreground mb-8">You've reached a {milestonePopup.count} day streak! You're becoming a true storyteller.</p>
              <Button 
                onClick={() => setMilestonePopup(null)}
                className="w-full rounded-full h-14 text-lg font-bold bg-accent hover:bg-accent/90"
              >
                Keep going!
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {!bedtimeMode && (
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute top-[15%] left-[5%] text-primary"><Ghost className="h-16 w-16" /></motion.div>
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-[20%] right-[10%] text-accent"><Star className="h-12 w-12" /></motion.div>
        </div>
      )}

      <header className="h-20 bg-white/80 bedtime-mode:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 bedtime-mode:border-slate-800 px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="rounded-r-[2.5rem] border-none shadow-2xl bedtime-mode:bg-slate-900">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-2xl font-headline font-bold text-accent">
                  <Sparkles className="h-8 w-8 text-primary" /> WonderTales
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-2 mt-8">
                <NavItems />
              </nav>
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
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full hover:bg-primary/10"
            onClick={() => setBedtimeMode(!bedtimeMode)}
          >
            {bedtimeMode ? <Sun className="h-6 w-6 text-yellow-400" /> : <Moon className="h-6 w-6 text-slate-500" />}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 p-0 rounded-full ring-2 ring-primary/20 hover:ring-primary/40 transition-all">
                <Avatar><AvatarImage src={profileData?.avatarUrl} /><AvatarFallback>{user.displayName?.[0]}</AvatarFallback></Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-4 shadow-2xl border-none bedtime-mode:bg-slate-800">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="font-bold text-lg">{profileData?.username || user.displayName}</span>
                  <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem className="rounded-xl h-10 px-4" onClick={() => setView('profile')}>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl h-10 px-4" onClick={() => setView('preferences')}>App Preferences</DropdownMenuItem>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive rounded-xl h-10 px-4 focus:bg-destructive/10">
                <LogOut className="h-4 w-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-10 z-10">
        <AnimatePresence mode="wait">
          {view === 'hub' && (
            <motion.div key="hub" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10">
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    Welcome Back, {user.displayName?.split(' ')[0]}! {userLevel.emoji}
                  </h1>
                  <p className="text-muted-foreground font-medium">Which world will you explore today?</p>
                </div>
                <Button size="lg" className="rounded-full bg-accent hover:bg-accent/90 shadow-lg px-8 h-14 text-lg font-bold gap-2 transition-transform hover:scale-105" onClick={() => setView('creator')}>
                  <Plus className="h-6 w-6" /> Create New Tale
                </Button>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden bg-gradient-to-br from-white to-orange-50/30 bedtime-mode:from-slate-800 bedtime-mode:to-slate-900">
                  <CardContent className="p-8 flex items-center gap-8 h-full">
                    <div className="bg-orange-100 bedtime-mode:bg-orange-900/30 p-6 rounded-[2.5rem] relative group">
                      <Flame className={cn("h-16 w-16 text-orange-500", streakData?.currentStreak && streakData.currentStreak > 0 ? "animate-pulse" : "opacity-40")} />
                      {streakData?.currentStreak && streakData.currentStreak > 0 && (
                        <div className="absolute -top-2 -right-2 bg-accent text-white h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 ring-white bedtime-mode:ring-slate-900">
                          {streakData.currentStreak}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      {streakData?.currentStreak && streakData.currentStreak > 0 ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-[40px] font-bold leading-none">{streakData.currentStreak}</span>
                          <span className="text-xl font-bold text-muted-foreground">day streak!</span>
                        </div>
                      ) : (
                        <h3 className="text-2xl font-headline font-bold text-slate-700 bedtime-mode:text-slate-300">Start your streak today! 🌟</h3>
                      )}
                      <p className="text-sm text-slate-400 font-bold mt-1 uppercase tracking-widest">Best: {streakData?.longestStreak || 0} days</p>
                    </div>
                  </CardContent>
                </Card>

                <XpLevelCard />
              </div>

              <section className="relative overflow-hidden rounded-[3rem] bg-gradient-to-r from-primary to-accent p-10 text-white shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-sm">
                    <Flame className="h-16 w-16 text-yellow-400 animate-pulse" />
                  </div>
                  <div className="text-center md:text-left space-y-2">
                    <h3 className="text-3xl font-headline font-bold">Recommended for You!</h3>
                    <p className="text-xl font-medium opacity-90">Discover the epic story of the Ramayana in 4 magical parts.</p>
                    <div className="pt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                      <Button variant="secondary" className="rounded-full font-bold px-8 h-12" onClick={() => setView('creator')}>
                        Read Now
                      </Button>
                      <Button variant="ghost" className="rounded-full font-bold text-white hover:bg-white/10" onClick={() => setView('library')}>
                        See More Like This
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
              </section>

              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <Activity className="h-6 w-6 text-primary" /> Your Recent Adventures
                  </h2>
                  <Button variant="link" className="font-bold text-primary" onClick={() => setView('library')}>
                    View Library <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentStories?.length ? recentStories.map((story: any) => (
                    <Card key={story.id} className="glass rounded-[2rem] overflow-hidden hover:shadow-xl transition-all border-none group">
                      <div className={cn("h-32 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform", story.isAncient ? "bg-orange-100 bedtime-mode:bg-orange-900/20" : "bg-primary/10")}>
                        {story.isAncient ? <History className="h-12 w-12 text-orange-400" /> : '✨'}
                      </div>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-xl font-bold truncate">{story.title}</h3>
                          {story.isAncient && <span className="bg-orange-100 bedtime-mode:bg-orange-900/30 text-orange-600 bedtime-mode:text-orange-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Ancient Epic</span>}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{story.summary}</p>
                        <Button variant="secondary" className="w-full rounded-xl font-bold hover:bg-primary/20" onClick={() => handleContinueStory(story)}>
                          Continue Reading
                        </Button>
                      </CardContent>
                    </Card>
                  )) : (
                    <div className="col-span-1 md:col-span-3 py-20 glass rounded-[2.5rem] flex flex-col items-center text-center">
                      <Sparkles className="h-12 w-12 text-slate-300 mb-4" />
                      <h3 className="text-xl font-bold">No stories yet</h3>
                      <p className="text-muted-foreground mb-6">Create your first tale or explore an ancient legend!</p>
                      <Button onClick={() => setView('creator')} className="rounded-full px-8">Get Started</Button>
                    </div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

          {view === 'library' && (
            <motion.div key="library" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-6xl mx-auto space-y-10">
              <header className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    <Library className="h-8 w-8 text-primary" /> The Great Library
                  </h1>
                  <p className="text-muted-foreground font-medium">All your magical memories, saved forever.</p>
                </div>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {allStories?.length ? allStories.map((story: any) => (
                  <Card key={story.id} className="glass rounded-[2rem] overflow-hidden border-none hover:shadow-2xl transition-all cursor-pointer group" onClick={() => handleContinueStory(story)}>
                    <div className="h-40 bg-slate-50 bedtime-mode:bg-slate-800 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform">
                      {story.chapters?.[0]?.emoji_illustration || '📜'}
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <BookMarked className="h-3 w-3 text-primary" />
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{story.isAncient ? 'Legend' : 'Adventure'}</span>
                      </div>
                      <h3 className="font-bold text-lg mb-1 truncate group-hover:text-primary transition-colors">{story.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{story.summary}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-medium">{new Date(story.createdAt).toLocaleDateString()}</span>
                        <ChevronRight className="h-4 w-4 text-primary" />
                      </div>
                    </CardContent>
                  </Card>
                )) : (
                  <div className="col-span-1 md:col-span-4 py-20 text-center glass rounded-[2.5rem]">
                    <Library className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold">Your library is empty</h3>
                    <p className="text-muted-foreground mb-6">Start writing and saving stories to fill your shelves!</p>
                    <Button onClick={() => setView('creator')} className="rounded-full px-8">Create Your First Tale</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="max-w-6xl mx-auto space-y-8">
              <header>
                <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                  <History className="h-8 w-8 text-primary" /> Recent History
                </h1>
                <p className="text-muted-foreground font-medium">Magical tales from the last 7 days.</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {historyStories?.length ? historyStories.map((story: any) => (
                  <Card key={story.id} className="glass rounded-[2rem] overflow-hidden border-none hover:shadow-xl transition-all">
                    <div className="h-24 bg-slate-100 bedtime-mode:bg-slate-800 flex items-center justify-center text-4xl">
                      {story.chapters?.[0]?.emoji_illustration || '📜'}
                    </div>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-1 truncate">{story.title}</h3>
                      <p className="text-xs text-muted-foreground mb-4">
                        {new Date(story.updatedAt).toLocaleDateString()}
                      </p>
                      <Button variant="outline" className="w-full rounded-xl" onClick={() => handleContinueStory(story)}>
                        Re-read Tale
                      </Button>
                    </CardContent>
                  </Card>
                )) : (
                  <div className="col-span-3 py-10 text-center text-muted-foreground">
                    No history found in the last 7 days.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'achievements' && (
            <motion.div key="achievements" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto">
              <header className="mb-10 text-center">
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h1 className="text-4xl font-headline font-bold">Magical Achievements</h1>
                <p className="text-muted-foreground">Unlock badges as you tell and read stories!</p>
              </header>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { name: 'First Tale', icon: '✨', unlocked: true },
                  { name: 'Ancient Reader', icon: '📜', unlocked: false },
                  { name: 'Night Owl', icon: '🦉', unlocked: true },
                  { name: 'Story Master', icon: '👑', unlocked: false },
                  { name: 'Animal Friend', icon: '🐾', unlocked: false },
                  { name: 'Polyglot', icon: '🌍', unlocked: false }
                ].map((ach, i) => (
                  <Card key={i} className={cn("rounded-3xl border-none p-6 text-center transition-all", ach.unlocked ? "glass bg-yellow-50/50 bedtime-mode:bg-yellow-900/10" : "bg-slate-100 bedtime-mode:bg-slate-800 opacity-50")}>
                    <div className="text-4xl mb-3">{ach.icon}</div>
                    <h3 className="font-bold">{ach.name}</h3>
                    <p className="text-xs mt-1">{ach.unlocked ? 'Unlocked!' : 'Locked'}</p>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'creator' && (
            <motion.div key="creator" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <Button variant="ghost" className="font-bold gap-2 mb-6" onClick={() => setView('hub')}>
                <ChevronRight className="h-4 w-4 rotate-180" /> Back to Hub
              </Button>
              <StoryForm onSubmit={handleGenerateStory} isLoading={isLoadingStory} />
            </motion.div>
          )}

          {view === 'reader' && currentStory && (
            <motion.div key="reader" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <StoryBook 
                story={currentStory} 
                input={currentInput!} 
                onReset={() => setView('hub')}
                existingStoryId={currentStoryId}
                bedtimeMode={bedtimeMode}
              />
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ProfileSettings onBack={() => setView('hub')} />
            </motion.div>
          )}

          {view === 'preferences' && (
            <motion.div key="preferences" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AppPreferences onBack={() => setView('hub')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
