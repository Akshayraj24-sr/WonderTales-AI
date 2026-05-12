'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Sparkles, 
  Map as MapIcon, 
  Users, 
  Globe, 
  Trophy,
  History,
  Star,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getStoryUniverse, getUniverseStats, type StoryMemory } from '@/lib/universe';
import { cn } from '@/lib/utils';
import { SoundEngine } from '@/lib/sound-engine';
import { haptic } from '@/lib/haptics';

interface StoryUniverseProps {
  onBack: () => void;
}

const SETTING_PLANET: Record<string, string> = {
  'Space': '🪐',
  'Forest': '🌿',
  'Ocean': '💧',
  'Castle': '🏰',
  'City': '🏙️',
  'Default': '✨'
};

export function StoryUniverse({ onBack }: StoryUniverseProps) {
  const [universe, setUniverse] = useState<StoryMemory[]>([]);
  const [selectedWorld, setSelectedWorld] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUniverse(getStoryUniverse());
  }, []);

  const stats = useMemo(() => getUniverseStats(), [universe]);

  const worldGroups = useMemo(() => {
    const groups: Record<string, StoryMemory[]> = {};
    universe.forEach(m => {
      if (!groups[m.world_name]) groups[m.world_name] = [];
      groups[m.world_name].push(m);
    });
    return groups;
  }, [universe]);

  const connections = useMemo(() => {
    const links: { from: string; to: string }[] = [];
    const worldNames = Object.keys(worldGroups);
    
    // Connect worlds if they share a character name
    for (let i = 0; i < worldNames.length; i++) {
      for (let j = i + 1; j < worldNames.length; j++) {
        const w1 = worldNames[i];
        const w2 = worldNames[j];
        const heroes1 = new Set(worldGroups[w1].map(m => m.character_name));
        const heroes2 = new Set(worldGroups[w2].map(m => m.character_name));
        
        const intersection = [...heroes1].filter(x => heroes2.has(x));
        if (intersection.length > 0) {
          links.push({ from: w1, to: w2 });
        }
      }
    }
    return links;
  }, [worldGroups]);

  const handleWorldClick = (worldName: string) => {
    haptic.tap();
    SoundEngine.play('tap');
    setSelectedWorld(worldName);
  };

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0A0A1A] text-white overflow-hidden flex flex-col">
      {/* Parallax Starfield */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="stars-layer stars-slow" />
        <div className="stars-layer stars-med" />
        <div className="stars-layer stars-fast" />
      </div>

      <header className="relative z-10 p-6 flex items-center justify-between bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-white/10 pressable">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-headline font-bold text-accent">Story Universe 🌌</h1>
            <p className="text-xs font-bold text-white/60 tracking-widest uppercase">
              {stats.worldCount} Worlds • {stats.heroCount} Heroes
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 relative p-8 flex items-center justify-center overflow-auto">
        {universe.length === 0 ? (
          <div className="text-center space-y-6 max-w-sm">
            <Globe className="h-20 w-20 text-white/20 mx-auto animate-pulse" />
            <h2 className="text-2xl font-headline font-bold">Your universe is waiting...</h2>
            <p className="text-white/60">Finish your first story to discover a new world in your magical galaxy! ✨</p>
            <Button onClick={onBack} className="rounded-full bg-accent hover:bg-accent/90 px-8 h-12 font-bold pressable">Start a Story</Button>
          </div>
        ) : (
          <div className="relative min-w-[800px] min-h-[600px]">
            {/* Connection Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {connections.map((link, i) => (
                <line 
                  key={i}
                  x1="50%" y1="50%" // Real positions would be dynamic, for MVP we use a central hub feel
                  x2={`${(i * 30) % 80 + 10}%`} y2={`${(i * 20) % 80 + 10}%`}
                  stroke="rgba(167, 139, 250, 0.2)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  className="animate-pulse"
                />
              ))}
            </svg>

            {/* Planets */}
            <div className="flex flex-wrap items-center justify-center gap-16 p-20">
              {Object.entries(worldGroups).map(([name, memories], idx) => {
                const setting = memories[0].setting;
                const emoji = SETTING_PLANET[setting] || SETTING_PLANET.Default;
                const size = 100 + (memories.length - 1) * 30;
                
                return (
                  <motion.div
                    key={name}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: idx * 0.1, type: "spring" }}
                    onClick={() => handleWorldClick(name)}
                    className="relative cursor-pointer group"
                    style={{ width: size, height: size }}
                  >
                    <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl group-hover:bg-accent/40 transition-all" />
                    <div className="relative w-full h-full flex items-center justify-center text-7xl select-none transform group-hover:scale-110 transition-transform">
                      {emoji}
                    </div>
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                      <p className="font-headline font-bold text-sm bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10">
                        {name}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <AnimatePresence>
        {selectedWorld && (
          <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSelectedWorld(null)}
            />
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              className="relative w-full max-w-lg bg-[#1A1A2E] rounded-t-[2.5rem] sm:rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{SETTING_PLANET[worldGroups[selectedWorld][0].setting] || '✨'}</div>
                    <div>
                      <h3 className="text-2xl font-headline font-bold text-accent">{selectedWorld}</h3>
                      <p className="text-xs font-bold text-white/40 uppercase tracking-widest">{worldGroups[selectedWorld].length} Adventures</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedWorld(null)} className="rounded-full hover:bg-white/10">
                    <X className="h-6 w-6" />
                  </Button>
                </header>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {worldGroups[selectedWorld].map((memory, i) => (
                    <Card key={i} className="bg-white/5 border-none p-4 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-full">Adventure {i + 1}</span>
                        <span className="text-[10px] text-white/30">{new Date(memory.timestamp).toLocaleDateString()}</span>
                      </div>
                      <h4 className="font-bold flex items-center gap-2">
                        <Users className="h-4 w-4 text-accent" /> {memory.character_name} the {memory.character_type}
                      </h4>
                      <p className="text-sm text-white/70 italic">"{memory.key_event}"</p>
                      <div className="pt-2 flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase">
                        <Star className="h-3 w-3 text-yellow-500" /> Memorable Detail: {memory.memorable_detail}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .stars-layer {
          position: absolute;
          inset: 0;
          background-image: 
            radial-gradient(1px 1px at 25px 50px, white, transparent),
            radial-gradient(2px 2px at 100px 150px, white, transparent),
            radial-gradient(1.5px 1.5px at 200px 100px, white, transparent);
          background-size: 250px 250px;
        }
        .stars-slow { animation: stars-move 100s linear infinite; opacity: 0.2; }
        .stars-med { animation: stars-move 60s linear infinite reverse; opacity: 0.4; background-size: 350px 350px; }
        .stars-fast { animation: stars-move 30s linear infinite; opacity: 0.1; background-size: 150px 150px; }
        
        @keyframes stars-move {
          from { transform: translateY(0); }
          to { transform: translateY(-1000px); }
        }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}
