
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
  Zap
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
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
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
  
  const [view, setView] = useState<'hub' | 'creator' | 'reader' | 'profile' | 'preferences'>('hub');
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);

  // Get user profile data
  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);
  const { data: profileData } = useDoc(userDocRef);

  // Get child profiles
  const childProfilesQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return collection(db, 'users', user.uid, 'childProfiles');
  }, [user, db]);
  const { data: childProfiles } = useCollection(childProfilesQuery as any);

  // Get recent stories
  const recentStoriesQuery = useMemoFirebase(() => {
    if (!user || !db || !childProfiles?.[0]) return null;
    return query(
      collection(db, 'users', user.uid, 'childProfiles', childProfiles[0].id, 'stories'),
      orderBy('createdAt', 'desc'),
      limit(4)
    );
  }, [user, childProfiles, db]);
  const { data: recentStories } = useCollection(recentStoriesQuery as any);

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
      setView('reader');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingStory(false);
    }
  };

  if (isUserLoading || !user) return null;

  const NavigationContent = () => (
    <nav className="flex flex-col gap-2 mt-8">
      <NavBtn 
        icon={<Activity className="h-5 w-5" />} 
        label="Dashboard" 
        active={view === 'hub'} 
        onClick={() => { setView('hub'); setIsNavOpen(false); }} 
      />
      <NavBtn 
        icon={<PlusCircle className="h-5 w-5" />} 
        label="Create Story" 
        active={view === 'creator'} 
        onClick={() => { setView('creator'); setIsNavOpen(false); }} 
      />
      <NavBtn 
        icon={<BookOpen className="h-5 w-5" />} 
        label="My Library" 
        active={false} 
        onClick={() => { setIsNavOpen(false); }} 
      />
      <NavBtn 
        icon={<Trophy className="h-5 w-5" />} 
        label="Achievements" 
        active={false} 
        onClick={() => { setIsNavOpen(false); }} 
      />
      <NavBtn 
        icon={<Settings className="h-5 w-5" />} 
        label="App Settings" 
        active={view === 'preferences'} 
        onClick={() => { setView('preferences'); setIsNavOpen(false); }} 
      />
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-hidden">
      {/* Magical Background Decorations */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <motion.div 
          animate={{ y: [0, -20, 0], x: [0, 10, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-[15%] left-[5%] text-primary"
        >
          <Ghost className="h-16 w-16" />
        </motion.div>
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute bottom-[20%] right-[10%] text-accent"
        >
          <Star className="h-12 w-12" />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 15, 0], x: [0, -15, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-[40%] right-[5%] text-pink-400"
        >
          <Cat className="h-14 w-14" />
        </motion.div>
        <motion.div 
          animate={{ scale: [0.8, 1, 0.8], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute bottom-[10%] left-[15%] text-yellow-400"
        >
          <Zap className="h-10 w-10" />
        </motion.div>
      </div>

      {/* Top Header Bar */}
      <header className="h-16 md:h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
                <Menu className="h-6 w-6 text-accent" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[350px] rounded-r-[2rem] border-none glass p-6">
              <SheetHeader className="text-left">
                <SheetTitle className="flex items-center gap-2">
                  <Sparkles className="h-8 w-8 text-primary" />
                  <span className="text-2xl font-headline font-bold text-accent">WonderTales</span>
                </SheetTitle>
              </SheetHeader>
              <NavigationContent />
            </SheetContent>
          </Sheet>
          
          <div className="hidden md:flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-headline font-bold text-accent">WonderTales</span>
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 p-0 rounded-full ring-2 ring-primary/20 hover:ring-primary/40 transition-all overflow-hidden">
                <Avatar className="h-full w-full">
                  <AvatarImage src={profileData?.avatarUrl || `https://picsum.photos/seed/${user.uid}/100/100`} />
                  <AvatarFallback>{profileData?.username?.[0] || user.displayName?.[0] || 'U'}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 rounded-[2rem] p-4 shadow-2xl border-primary/10 glass">
              <DropdownMenuLabel className="font-headline font-bold text-xl px-2 pt-2">
                {profileData?.username || user.displayName || 'Guest Storyteller'}
              </DropdownMenuLabel>
              <div className="px-2 pb-4">
                <p className="text-sm text-muted-foreground font-medium">{user.email}</p>
              </div>
              <DropdownMenuSeparator className="bg-primary/10" />
              <div className="py-2 space-y-1">
                <DropdownMenuItem 
                  onClick={() => setView('profile')}
                  className="rounded-xl h-12 cursor-pointer focus:bg-primary/10 focus:text-accent gap-3 px-3 font-bold"
                >
                  <UserCircle className="h-5 w-5" /> Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setView('preferences')}
                  className="rounded-xl h-12 cursor-pointer focus:bg-primary/10 focus:text-accent gap-3 px-3 font-bold"
                >
                  <Settings className="h-5 w-5" /> App Preferences
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator className="bg-primary/10" />
              <DropdownMenuItem 
                onClick={handleLogout}
                className="rounded-xl h-12 cursor-pointer focus:bg-destructive/10 text-destructive focus:text-destructive gap-3 px-3 mt-1 font-bold"
              >
                <LogOut className="h-5 w-5" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-10 overflow-auto relative bg-slate-50/50 z-10">
        <AnimatePresence mode="wait">
          {view === 'hub' && (
            <motion.div 
              key="hub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-6xl mx-auto space-y-10"
            >
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-headline font-bold text-foreground">
                    Welcome Back, {profileData?.username?.split(' ')[0] || user.displayName?.split(' ')[0]}!
                  </h1>
                  <p className="text-lg text-muted-foreground font-medium">Which world shall we explore today?</p>
                </div>
                <Button 
                  size="lg" 
                  className="rounded-full bg-accent hover:bg-accent/90 shadow-lg px-8 h-14 text-lg font-bold gap-2"
                  onClick={() => setView('creator')}
                >
                  <Plus className="h-6 w-6" /> Create New Tale
                </Button>
              </header>

              {/* Child Profiles Section */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <Heart className="h-6 w-6 text-pink-500" /> Child Profiles
                  </h2>
                  <Button variant="ghost" className="font-bold text-primary">Manage Profiles</Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                  {childProfiles?.map((profile: any) => (
                    <Card key={profile.id} className="glass rounded-[2rem] hover:shadow-xl transition-all cursor-pointer group">
                      <CardContent className="p-6 flex flex-col items-center">
                        <Avatar className="h-24 w-24 mb-4 ring-4 ring-white group-hover:ring-primary/40 transition-all">
                          <AvatarImage src={profile.avatarUrl || `https://picsum.photos/seed/${profile.id}/200/200`} />
                          <AvatarFallback>{profile.name[0]}</AvatarFallback>
                        </Avatar>
                        <h3 className="text-xl font-bold mb-1">{profile.name}</h3>
                        <p className="text-sm text-muted-foreground font-medium">{profile.readingLevel || 'Early Reader'}</p>
                      </CardContent>
                    </Card>
                  ))}
                  <button className="border-2 border-dashed border-slate-200 rounded-[2rem] p-6 flex flex-col items-center justify-center gap-3 hover:border-primary/40 hover:bg-primary/5 transition-all group">
                    <div className="bg-slate-100 p-3 rounded-full group-hover:bg-primary/20">
                      <Plus className="h-8 w-8 text-slate-400 group-hover:text-primary" />
                    </div>
                    <span className="font-bold text-slate-400 group-hover:text-primary">Add Profile</span>
                  </button>
                </div>
              </section>

              {/* Recent Stories & Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-blue-500" /> Recent Stories
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {recentStories?.length ? recentStories.map((story: any) => (
                      <Card key={story.id} className="glass rounded-[2rem] overflow-hidden hover:shadow-lg transition-all">
                        <div className="h-40 bg-primary/20 flex items-center justify-center text-6xl">
                          {story.coverImageUrl ? (
                             <img src={story.coverImageUrl} className="w-full h-full object-cover" alt={story.title} />
                          ) : '✨'}
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-xl font-bold mb-2">{story.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{story.summary}</p>
                          <Button variant="secondary" className="w-full rounded-xl font-bold">Continue Reading</Button>
                        </CardContent>
                      </Card>
                    )) : (
                      <div className="col-span-2 py-20 glass rounded-[2rem] flex flex-col items-center text-center px-6">
                        <BookOpen className="h-12 w-12 text-slate-300 mb-4" />
                        <h3 className="text-xl font-bold mb-2">No stories yet</h3>
                        <p className="text-muted-foreground max-w-xs mb-6">Create your first magical adventure to see it here!</p>
                        <Button onClick={() => setView('creator')} className="rounded-full px-8">Let's Create!</Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-yellow-500" /> Achievements
                  </h2>
                  <div className="space-y-4">
                    <AchievementItem icon="🌟" title="First Storyteller" desc="Generated your first story" date="Unlocked 2 days ago" />
                    <AchievementItem icon="📚" title="Bookworm" desc="Read for 1 hour total" date="In progress (80%)" />
                    <AchievementItem icon="🎨" title="Art Lover" desc="Viewed 50 illustrations" date="Locked" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'creator' && (
            <motion.div
              key="creator"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="mb-8">
                <Button variant="ghost" className="font-bold gap-2 mb-4" onClick={() => setView('hub')}>
                  <ChevronRight className="h-4 w-4 rotate-180" /> Back to Hub
                </Button>
                <h1 className="text-4xl font-headline font-bold text-foreground">Create a Magical Tale</h1>
              </div>
              <StoryForm onSubmit={handleGenerateStory} isLoading={isLoadingStory} />
            </motion.div>
          )}

          {view === 'reader' && currentStory && (
            <motion.div
              key="reader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <StoryBook 
                story={currentStory} 
                input={currentInput!} 
                onReset={() => setView('hub')} 
              />
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ProfileSettings onBack={() => setView('hub')} />
            </motion.div>
          )}

          {view === 'preferences' && (
            <motion.div
              key="preferences"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <AppPreferences onBack={() => setView('hub')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavBtn({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <Button 
      variant={active ? "secondary" : "ghost"} 
      className={`w-full justify-start gap-4 h-14 rounded-2xl text-lg font-bold transition-all ${active ? "bg-primary/20 text-accent shadow-sm" : "text-slate-500 hover:bg-slate-100"}`}
      onClick={onClick}
    >
      {icon} {label}
    </Button>
  );
}

function AchievementItem({ icon, title, desc, date }: { icon: string, title: string, desc: string, date: string }) {
  const isLocked = date === 'Locked';
  return (
    <div className={`glass p-4 rounded-2xl flex items-center gap-4 ${isLocked ? 'opacity-50 grayscale' : ''}`}>
      <div className="text-3xl">{icon}</div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-foreground truncate">{title}</h4>
        <p className="text-xs text-muted-foreground font-medium">{desc}</p>
        <p className="text-[10px] text-primary font-bold mt-1 uppercase tracking-wider">{date}</p>
      </div>
    </div>
  );
}
