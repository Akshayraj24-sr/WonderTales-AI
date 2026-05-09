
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
  Library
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

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  
  const [view, setView] = useState<'hub' | 'creator' | 'reader' | 'profile' | 'preferences' | 'history' | 'achievements'>('hub');
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);
  const [currentStoryId, setCurrentStoryId] = useState<string | undefined>(undefined);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profileData } = useDoc(userDocRef);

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

  const NavItems = () => (
    <>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('hub'); setIsNavOpen(false); }}><Activity className="h-5 w-5" /> Dashboard</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('creator'); setIsNavOpen(false); }}><PlusCircle className="h-5 w-5" /> Create Story</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('history'); setIsNavOpen(false); }}><History className="h-5 w-5" /> History (7d)</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl" onClick={() => { setView('achievements'); setIsNavOpen(false); }}><Medal className="h-5 w-5" /> Achievements</Button>
      <Button variant="ghost" className="justify-start gap-3 h-12 rounded-xl"><Library className="h-5 w-5" /> Library</Button>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute top-[15%] left-[5%] text-primary"><Ghost className="h-16 w-16" /></motion.div>
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-[20%] right-[10%] text-accent"><Star className="h-12 w-12" /></motion.div>
      </div>

      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="rounded-r-[2.5rem] border-none shadow-2xl">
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
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 w-10 p-0 rounded-full ring-2 ring-primary/20 hover:ring-primary/40 transition-all">
              <Avatar><AvatarImage src={profileData?.avatarUrl} /><AvatarFallback>{user.displayName?.[0]}</AvatarFallback></Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-4 shadow-2xl border-none">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-bold text-lg">{profileData?.username || user.displayName}</span>
                <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem className="rounded-xl h-10 px-4" onClick={() => setView('profile')}>Profile</DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl h-10 px-4" onClick={() => setView('preferences')}>Preferences</DropdownMenuItem>
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive rounded-xl h-10 px-4 focus:bg-destructive/10">
              <LogOut className="h-4 w-4 mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="flex-1 p-6 md:p-10 z-10">
        <AnimatePresence mode="wait">
          {view === 'hub' && (
            <motion.div key="hub" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10">
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-headline font-bold">Welcome Back, {user.displayName?.split(' ')[0]}!</h1>
                  <p className="text-muted-foreground font-medium">Ready for another chapter?</p>
                </div>
                <Button size="lg" className="rounded-full bg-accent hover:bg-accent/90 shadow-lg px-8 h-14 text-lg font-bold gap-2 transition-transform hover:scale-105" onClick={() => setView('creator')}>
                  <Plus className="h-6 w-6" /> Create New Tale
                </Button>
              </header>

              <section className="space-y-6">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                  <Activity className="h-6 w-6 text-primary" /> Latest Adventures
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentStories?.length ? recentStories.map((story: any) => (
                    <Card key={story.id} className="glass rounded-[2rem] overflow-hidden hover:shadow-xl transition-all border-none group">
                      <div className={cn("h-32 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform", story.isAncient ? "bg-orange-100" : "bg-primary/10")}>
                        {story.isAncient ? <History className="h-12 w-12 text-orange-400" /> : '✨'}
                      </div>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-xl font-bold truncate">{story.title}</h3>
                          {story.isAncient && <span className="bg-orange-100 text-orange-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Ancient Epic</span>}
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

          {view === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="max-w-6xl mx-auto space-y-8">
              <header>
                <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                  <History className="h-8 w-8 text-primary" /> Story History
                </h1>
                <p className="text-muted-foreground font-medium">Magical tales from the last 7 days.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {historyStories?.length ? historyStories.map((story: any) => (
                  <Card key={story.id} className="glass rounded-[2rem] overflow-hidden border-none hover:shadow-xl transition-all">
                    <div className="h-24 bg-slate-100 flex items-center justify-center text-4xl">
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
                  <Card key={i} className={cn("rounded-3xl border-none p-6 text-center transition-all", ach.unlocked ? "glass bg-yellow-50/50" : "bg-slate-100 opacity-50")}>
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
