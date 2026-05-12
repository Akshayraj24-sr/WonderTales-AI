"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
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
  Loader2,
  X,
  Trash2,
  RefreshCw,
  Heart,
  Share2,
  Play,
  Volume2,
  VolumeX,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc, useAuth, deleteDocumentNonBlocking } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { StoryForm } from '@/components/StoryForm';
import { StoryBook } from '@/components/StoryBook';
import { StoryUniverse } from '@/components/StoryUniverse';
import { ProfileSettings } from '@/components/ProfileSettings';
import { AppPreferences } from '@/components/AppPreferences';
import { SettingsView } from '@/components/SettingsView';
import { BottomNav } from '@/components/BottomNav';
import { Onboarding } from '@/components/Onboarding';
import { generateAIStory, type StoryInput, type StoryOutput } from '@/ai/flows/ai-story-generation-flow';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { getStreakData, type StreakData } from '@/lib/streak';
import { getXPData, getLevelInfo } from '@/lib/xp';
import { getUniverseStats, getStoryUniverse } from '@/lib/universe';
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
import { useToast } from '@/hooks/use-toast';
import { generateRecommendations, Recommendation, trackStoryCreation } from '@/lib/recommendations';
import { CHAR_EMOJI_MAP, MOOD_GRADIENTS } from '@/lib/constants';
import { haptic } from '@/lib/haptics';
import { generateShareImage } from '@/lib/export-utils';
import { SoundEngine } from '@/lib/sound-engine';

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

function StoryCoverCard({ story, onClick, onDelete, onLongPress }: { 
  story: any; 
  onClick: () => void; 
  onDelete?: (e: React.MouseEvent) => void;
  onLongPress?: (story: any) => void;
}) {
  const setting = story.input?.setting || 'Default';
  const theme = SETTING_THEMES[setting] || SETTING_THEMES.Default;
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  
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

  const handleTouchStart = () => {
    longPressTimer.current = setTimeout(() => {
      haptic.tap();
      onLongPress?.(story);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  return (
    <Card 
      className={cn(
        "relative w-[140px] h-[190px] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-none group flex-shrink-0 pressable card-hover",
        "bg-gradient-to-br",
        theme.gradient
      )}
      onClick={onClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => e.preventDefault()} // Disable native menu for long press
    >
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(e);
          }}
          className="absolute top-2 left-2 z-30 p-1.5 bg-black/20 hover:bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200"
          title="Delete Story"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      )}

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

function ActionSheet({ story, onClose, onAction }: { story: any; onClose: () => void; onAction: (action: string) => void }) {
  if (!story) return null;
  return (
    <div className="fixed inset-0 z-[1100] flex items-end justify-center px-4 pb-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ y: "100%" }} 
        animate={{ y: 0 }} 
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-full max-w-sm bg-white bedtime-mode:bg-slate-900 rounded-[2.5rem] p-6 z-10 shadow-2xl relative"
      >
        <div className="w-12 h-1.5 bg-slate-200 bedtime-mode:bg-slate-800 rounded-full mx-auto mb-6" />
        <h3 className="text-xl font-bold mb-6 text-center line-clamp-1 px-4">{story.title}</h3>
        <div className="space-y-2">
          <Button variant="ghost" className="w-full h-14 justify-start rounded-2xl text-lg px-6 gap-4 pressable" onClick={() => onAction('continue')}>
            <Play className="h-5 w-5 text-green-500" /> Continue adventure
          </Button>
          <Button variant="ghost" className="w-full h-14 justify-start rounded-2xl text-lg px-6 gap-4 pressable" onClick={() => onAction('favorite')}>
            <Heart className="h-5 w-5 text-pink-500" /> Save / Unsave
          </Button>
          <Button variant="ghost" className="w-full h-14 justify-start rounded-2xl text-lg px-6 gap-4 pressable" onClick={() => onAction('share')}>
            <Share2 className="h-5 w-5 text-blue-500" /> Share story
          </Button>
          <Button variant="ghost" className="w-full h-14 justify-start rounded-2xl text-lg px-6 gap-4 text-destructive pressable" onClick={() => onAction('delete')}>
            <Trash2 className="h-5 w-5" /> Delete story
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

type DashboardView = 'hub' | 'creator' | 'reader' | 'profile' | 'settings' | 'history' | 'achievements' | 'library' | 'universe';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [view, setView] = useState<DashboardView>('hub');
  const [currentStory, setCurrentStory] = useState<StoryOutput | null>(null);
  const [currentInput, setCurrentInput] = useState<StoryInput | null>(null);
  const [currentStoryId, setCurrentStoryId] = useState<string | undefined>(undefined);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [xpData, setXpData] = useState({ totalXP: 0 });
  const [universeStats, setUniverseStats] = useState({ worldCount: 0, heroCount: 0, latestWorld: 'The First World' });
  const [milestonePopup, setMilestonePopup] = useState<{ name: string; emoji: string; count: number } | null>(null);
  const [bedtimeMode, setBedtimeMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [prefillData, setPrefillData] = useState<Partial<StoryInput> | null>(null);
  const [activeActionStory, setActiveActionStory] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const acknowledgedMilestone = useRef<number | null>(null);

  const pullValue = useMotionValue(0);
  const pullOpacity = useTransform(pullValue, [0, 80], [0, 1]);
  const pullScale = useTransform(pullValue, [0, 80], [0.8, 1.2]);
  const pullRotation = useTransform(pullValue, [0, 100], [0, 360]);

  useEffect(() => {
    setMounted(true);
    const savedBedtime = localStorage.getItem('wondertales_bedtime') === 'true';
    setBedtimeMode(savedBedtime);
    
    setSoundEnabled(SoundEngine.enabled);
    
    const onboardingComplete = localStorage.getItem('onboardingComplete') === 'true';
    setShowOnboarding(!onboardingComplete);
    
    const savedOnboarding = localStorage.getItem('wondertales_onboarding');
    if (savedOnboarding) {
      setOnboardingData(JSON.parse(savedOnboarding));
    }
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

  const refreshData = () => {
    setStreakData(getStreakData());
    setXpData(getXPData());
    setRecommendations(generateRecommendations());
    setUniverseStats(getUniverseStats());
  };

  useEffect(() => {
    if (mounted) refreshData();
  }, [view, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const handleStorageChange = () => {
      const data = getStreakData();
      setStreakData(data);
      setXpData(getXPData());
      setRecommendations(generateRecommendations());
      setUniverseStats(getUniverseStats());
      
      const savedOnboarding = localStorage.getItem('wondertales_onboarding');
      if (savedOnboarding) {
        setOnboardingData(JSON.parse(savedOnboarding));
      }
    };

    const handleMilestone = (event: any) => {
      const { newStreak } = event.detail || {};
      if (!newStreak) return;
      
      const m = MILESTONES[newStreak as keyof typeof MILESTONES];
      if (m && acknowledgedMilestone.current !== newStreak) {
        acknowledgedMilestone.current = newStreak;
        haptic.success();
        SoundEngine.play('badge');
        setMilestonePopup({ ...m, count: newStreak });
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
    window.addEventListener('usage-update', handleStorageChange);
    window.addEventListener('milestone-reached', handleMilestone);
    window.addEventListener('universe-updated', handleStorageChange);

    if (view === 'hub') handleStorageChange();
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('usage-update', handleStorageChange);
      window.removeEventListener('milestone-reached', handleMilestone);
      window.removeEventListener('universe-updated', handleStorageChange);
    };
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
    haptic.tap();
    SoundEngine.play('tap');
    signOut(auth);
  };

  const handleGenerateStory = async (input: StoryInput) => {
    haptic.tap();
    SoundEngine.play('tap');
    setIsLoadingStory(true);
    try {
      trackStoryCreation(input.storyStyle || 'Default', (input as any).setting || 'Default', input.characterType);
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
    haptic.tap();
    SoundEngine.play('tap');
    setCurrentStory({
      title: story.title,
      summary: story.summary,
      chapters: story.chapters
    });
    setCurrentInput(story.input);
    setCurrentStoryId(story.id);
    setView('reader');
  };

  const handleDeleteStory = (storyId: string) => {
    if (!user || !db) return;
    SoundEngine.play('tap');
    const storyRef = doc(db, 'users', user.uid, 'childProfiles', 'default', 'stories', storyId);
    deleteDocumentNonBlocking(storyRef);
    toast({
      title: "Story Removed",
      description: "The story has been removed from your library.",
    });
  };

  const handleActionSheetChoice = (action: string) => {
    if (!activeActionStory) return;
    haptic.tap();
    SoundEngine.play('tap');
    switch (action) {
      case 'delete':
        handleDeleteStory(activeActionStory.id);
        break;
      case 'continue':
        handleContinueStory(activeActionStory);
        break;
      case 'favorite':
        toast({ title: "Updated Favorites", description: "Saved to your special collection!" });
        break;
      case 'share':
        if (activeActionStory) {
          const stats = getXPData();
          const level = getLevelInfo(stats.totalXP);
          const onboarding = JSON.parse(localStorage.getItem('wondertales_onboarding') || '{}');
          generateShareImage(
            activeActionStory, 
            activeActionStory.input, 
            onboarding.name || 'Hero', 
            onboarding.avatar || '🌟', 
            level
          );
          toast({ title: "Sharing Magic", description: "Image card generated! ✨" });
        }
        break;
    }
    setActiveActionStory(null);
  };

  const handleDrag = (event: any, info: any) => {
    if (view === 'hub') {
      pullValue.set(Math.max(0, info.offset.y));
    }
  };

  const handleDragEnd = (event: any, info: any) => {
    if (view === 'hub' && pullValue.get() > 80) {
      setIsRefreshing(true);
      haptic.tap();
      SoundEngine.play('streak');
      refreshData();
      setTimeout(() => setIsRefreshing(false), 1000);
    }
    pullValue.set(0);
  };

  const handleUseRecommendation = (rec: Recommendation) => {
    haptic.tap();
    SoundEngine.play('tap');
    setPrefillData({
      storyStyle: rec.mood,
      characterType: rec.characterType,
      setting: rec.setting as any
    });
    setView('creator');
  };

  const handleShuffleRecs = () => {
    haptic.tap();
    SoundEngine.play('tap');
    setRecommendations(generateRecommendations());
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    SoundEngine.setEnabled(newState);
    if (newState) SoundEngine.play('tap');
    haptic.tap();
  };

  const handleViewChange = (v: DashboardView) => {
    haptic.tap();
    SoundEngine.play('tap');
    setView(v);
  };

  if (isUserLoading || !user || !mounted) return null;

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />;
  }

  const userLevel = getLevelInfo(xpData.totalXP);
  const displayName = onboardingData?.name || profileData?.username?.split(' ')[0] || user.displayName?.split(' ')[0] || 'Hero';
  const displayAvatar = onboardingData?.avatar || profileData?.avatarUrl;

  const lastMemories = getStoryUniverse().slice(0, 3);

  return (
    <div className={cn(
      "min-h-screen flex flex-col relative overflow-hidden bg-background",
      view !== 'reader' && view !== 'universe' && "pb-24"
    )}>
      {bedtimeMode && <StarsBackground />}
      
      <AnimatePresence>
        {activeActionStory && (
          <ActionSheet 
            story={activeActionStory} 
            onClose={() => setActiveActionStory(null)} 
            onAction={handleActionSheetChoice} 
          />
        )}
      </AnimatePresence>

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
          {view === 'reader' && (
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-red-100 text-red-500 pressable" onClick={() => setView('hub')}>
              <X className="h-6 w-6" />
            </Button>
          )}
          <span className="text-2xl font-headline font-bold text-accent">WonderTales</span>
          {bedtimeMode && (
            <div className="bg-lavender-100 text-[#9B72CF] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border border-[#9B72CF]/20">
              <Moon className="h-3 w-3" /> Bedtime Mode
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full pressable" onClick={toggleSound} title={soundEnabled ? "Mute" : "Enable Sound"}>
            {soundEnabled ? <Volume2 className="h-6 w-6 text-primary" /> : <VolumeX className="h-6 w-6 text-slate-400" />}
          </Button>

          <Button variant="ghost" size="icon" className="rounded-full pressable" onClick={() => { haptic.tap(); SoundEngine.play('tap'); setBedtimeMode(!bedtimeMode); }}>
            {bedtimeMode ? <Sun className="h-6 w-6 text-yellow-400" /> : <Moon className="h-6 w-6 text-slate-500" />}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 p-0 rounded-full ring-2 ring-primary/20 pressable">
                <Avatar>
                  <AvatarImage src={displayAvatar} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {onboardingData?.avatar || displayName[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-4 shadow-2xl border-none bedtime-mode:bg-slate-800">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="font-bold text-lg">{displayName}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem className="rounded-xl h-10 pressable" onClick={() => handleViewChange('profile')}>Parent Profile</DropdownMenuItem>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive rounded-xl h-10 focus:bg-destructive/10 pressable">
                <LogOut className="h-4 w-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
        <div className="page-transition-wrapper">
          {view === 'hub' && (
            <motion.div 
              className="absolute top-0 left-0 right-0 h-20 flex items-center justify-center pointer-events-none"
              style={{ opacity: pullOpacity }}
            >
              <motion.div 
                style={{ scale: pullScale, rotate: isRefreshing ? 360 : pullRotation }}
                animate={isRefreshing ? { rotate: 360 } : {}}
                transition={isRefreshing ? { repeat: Infinity, duration: 1, ease: "linear" } : {}}
                className="text-4xl"
              >
                📖
              </motion.div>
            </motion.div>
          )}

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
              <motion.div 
                key="hub" 
                className="page-active max-w-6xl mx-auto space-y-12 pb-20"
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                onDrag={handleDrag}
                onDragEnd={handleDragEnd}
              >
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                      Welcome, {displayName}! {onboardingData?.avatar && <span className="text-[28px]">{onboardingData.avatar}</span>} {userLevel.emoji}
                    </h1>
                    <p className="text-muted-foreground font-medium text-lg">Your magical world awaits...</p>
                  </div>
                  <div className="flex gap-4">
                    <Button variant="outline" size="lg" className="rounded-full border-2 border-accent text-accent px-8 h-14 text-lg font-bold gap-2 pressable" onClick={() => handleViewChange('universe')}>
                      <Globe className="h-6 w-6" /> My Universe
                    </Button>
                    <Button size="lg" className="rounded-full bg-accent hover:bg-accent/90 shadow-lg px-8 h-14 text-lg font-bold gap-2 pressable" onClick={() => { haptic.tap(); SoundEngine.play('tap'); setPrefillData(null); setView('creator'); }}>
                      <Plus className="h-6 w-6" /> Create New Tale
                    </Button>
                  </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-6">
                    <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden bg-gradient-to-br from-white to-orange-50/30 bedtime-mode:from-slate-800 card-hover">
                      <CardContent className="p-8 flex items-center gap-8 h-full">
                        <div className="bg-orange-100 bedtime-mode:bg-orange-900/30 p-6 rounded-2.5rem">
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

                    <Card 
                      onClick={() => handleViewChange('universe')}
                      className="glass rounded-[3rem] border-none shadow-xl overflow-hidden bg-[#0A0A1A] text-white pressable card-hover"
                    >
                      <CardContent className="p-8 flex items-center justify-between">
                        <div className="space-y-2">
                          <h3 className="text-2xl font-headline font-bold text-accent flex items-center gap-2">
                            <Globe className="h-6 w-6" /> Story Universe 🌌
                          </h3>
                          <p className="text-white/60 font-bold text-sm tracking-tight">
                            {universeStats.worldCount} worlds • {universeStats.heroCount} heroes • Latest: {universeStats.latestWorld}
                          </p>
                          <div className="flex gap-2 pt-2">
                            {lastMemories.map((m, i) => (
                              <span key={i} className="text-2xl">{SETTING_THEMES[m.setting]?.emojis[0] || '✨'}</span>
                            ))}
                          </div>
                        </div>
                        <ChevronRight className="h-8 w-8 text-accent/50" />
                      </CardContent>
                    </Card>
                  </div>
                  <XpLevelCard />
                </div>

                <section className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                      <Sparkles className="h-6 w-6 text-primary" /> Recommended for You ✨
                    </h2>
                    {recommendations && (
                      <Button variant="ghost" size="icon" onClick={handleShuffleRecs} className="rounded-full pressable">
                        <RefreshCw className="h-5 w-5 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                  
                  <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex gap-6">
                      {recommendations ? recommendations.map((rec) => (
                        <Card 
                          key={rec.id}
                          className={cn(
                            "relative w-[180px] h-[240px] rounded-[2.5rem] overflow-hidden flex-shrink-0 border-none shadow-lg group pressable card-hover p-4 flex flex-col justify-between items-center text-center",
                            "bg-gradient-to-br",
                            MOOD_GRADIENTS[rec.mood] || MOOD_GRADIENTS.Default
                          )}
                        >
                          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute inset-0 shimmer opacity-20 pointer-events-none" />
                          
                          <div className="space-y-1 z-10">
                            <span className="text-[10px] font-bold text-white/80 bg-black/20 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                              {rec.label}
                            </span>
                            <h4 className="text-sm font-bold text-white line-clamp-2 leading-tight">
                              {rec.mood} in the {rec.setting}
                            </h4>
                          </div>

                          <div className="text-6xl my-2 z-10 transform group-hover:scale-110 transition-transform">
                            {CHAR_EMOJI_MAP[rec.characterType] || CHAR_EMOJI_MAP.Default}
                          </div>

                          <Button 
                            onClick={() => handleUseRecommendation(rec)}
                            className="w-full h-10 rounded-full bg-white text-primary hover:bg-white/90 text-[10px] font-bold gap-1 z-10"
                          >
                            Create This Story <ChevronRight className="h-3 w-3" />
                          </Button>
                        </Card>
                      )) : (
                        <Card className="h-[240px] w-full glass rounded-[2.5rem] flex flex-col items-center justify-center text-center p-8 border-dashed border-2">
                          <Sparkles className="h-10 w-10 text-slate-300 mb-2 animate-pulse" />
                          <p className="font-bold text-muted-foreground max-w-xs">Read 3 stories to unlock your personal recommendations! 🌟</p>
                        </Card>
                      )}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </section>

                <section className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                      <Library className="h-6 w-6 text-primary" /> Your Recent Adventures
                    </h2>
                    <Button variant="link" className="font-bold text-primary pressable" onClick={() => handleViewChange('library')}>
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
                          onDelete={() => handleDeleteStory(story.id)}
                          onLongPress={setActiveActionStory}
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
              </motion.div>
            )}

            {view === 'library' && (
              <motion.div key="library" className="page-active max-w-6xl mx-auto space-y-10">
                <header>
                  <h1 className="text-4xl font-headline font-bold flex items-center gap-3">
                    <Library className="h-8 w-8 text-primary" /> The Great Library
                  </h1>
                  <p className="text-muted-foreground font-medium text-lg">All your magical memories, saved forever.</p>
                </header>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {allStories?.length ? allStories.map((story: any) => (
                    <StoryCoverCard 
                      key={story.id} 
                      story={story} 
                      onClick={() => handleContinueStory(story)}
                      onDelete={() => handleDeleteStory(story.id)}
                      onLongPress={setActiveActionStory}
                    />
                  )) : (
                    <div className="col-span-full py-20 text-center glass rounded-[2.5rem]">
                      <Library className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold">Your library is empty</h3>
                      <Button onClick={() => handleViewChange('creator')} className="mt-4 rounded-full px-8 pressable">Create First Tale</Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {view === 'universe' && (
              <motion.div key="universe" className="page-active h-full">
                <StoryUniverse onBack={() => setView('hub')} />
              </motion.div>
            )}

            {view === 'achievements' && (
              <motion.div key="achievements" className="page-active max-w-4xl mx-auto space-y-8">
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

            {view === 'settings' && (
              <motion.div key="settings" className="page-active">
                <SettingsView />
              </motion.div>
            )}

            {view === 'creator' && (
              <motion.div key="creator" className="page-active">
                <Button variant="ghost" className="font-bold gap-2 mb-6 pressable" onClick={() => handleViewChange('hub')}>
                  <ChevronRight className="h-4 w-4 rotate-180" /> Back to Hub
                </Button>
                <StoryForm onSubmit={handleGenerateStory} isLoading={isLoadingStory} prefill={prefillData} />
              </motion.div>
            )}

            {view === 'reader' && currentStory && (
              <motion.div key="reader" className="page-active">
                <StoryBook 
                  story={currentStory} 
                  input={currentInput!} 
                  onReset={() => handleViewChange('hub')}
                  existingStoryId={currentStoryId}
                  bedtimeMode={bedtimeMode}
                />
              </motion.div>
            )}

            {view === 'profile' && <motion.div key="profile" className="page-active"><ProfileSettings onBack={() => handleViewChange('hub')} /></motion.div>}
          </AnimatePresence>
        </div>
      </main>

      {view !== 'reader' && view !== 'universe' && (
        <BottomNav 
          currentView={['hub', 'library', 'achievements', 'settings'].includes(view) ? view as any : 'hub'} 
          onViewChange={(v) => handleViewChange(v as any)}
          isBedtime={bedtimeMode}
        />
      )}
    </div>
  );
}
