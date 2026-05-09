"use client"

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { getXPData, getLevelInfo, getNextLevelThreshold, LEVELS } from '@/lib/xp';

export function XpLevelCard() {
  const [xpData, setXpData] = useState({ totalXP: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const updateXP = () => {
      setXpData({ totalXP: getXPData().totalXP });
    };
    updateXP();
    window.addEventListener('storage', updateXP);
    // Custom event for internal app XP updates
    window.addEventListener('xp-update', updateXP);
    return () => {
      window.removeEventListener('storage', updateXP);
      window.removeEventListener('xp-update', updateXP);
    };
  }, []);

  if (!mounted) return null;

  const currentLevel = getLevelInfo(xpData.totalXP);
  const nextThreshold = getNextLevelThreshold(xpData.totalXP);
  
  const currentThreshold = currentLevel.threshold;
  const progressMax = nextThreshold ? nextThreshold - currentThreshold : 100;
  const currentProgress = nextThreshold ? xpData.totalXP - currentThreshold : 100;
  const percentage = nextThreshold ? Math.min(100, (currentProgress / progressMax) * 100) : 100;

  return (
    <Card className="glass rounded-[3rem] border-none shadow-xl overflow-hidden bg-gradient-to-br from-white to-purple-50/30">
      <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="bg-purple-100 p-6 rounded-[2.5rem] flex items-center justify-center min-w-[100px] h-[100px]">
          <span className="text-6xl">{currentLevel.emoji}</span>
        </div>
        <div className="flex-1 w-full space-y-4">
          <div>
            <h3 className="text-2xl font-headline font-bold text-slate-800">{currentLevel.name}</h3>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {nextThreshold 
                ? `${xpData.totalXP} XP / ${nextThreshold} XP to next level`
                : `${xpData.totalXP} XP - Maximum Level Reached!`}
            </p>
          </div>
          <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-0 left-0 h-full bg-primary shadow-[0_0_12px_rgba(167,139,250,0.4)]"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
