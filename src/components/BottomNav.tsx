"use client"

import React from 'react';
import { Home, Library, Medal, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

type NavView = 'hub' | 'library' | 'achievements' | 'settings';

interface BottomNavProps {
  currentView: NavView;
  onViewChange: (view: NavView) => void;
  isBedtime?: boolean;
}

export function BottomNav({ currentView, onViewChange, isBedtime }: BottomNavProps) {
  const items = [
    { id: 'hub', label: 'Home', icon: Home, emoji: '🏠' },
    { id: 'library', label: 'Library', icon: Library, emoji: '📚' },
    { id: 'achievements', label: 'Badges', icon: Medal, emoji: '🏆' },
    { id: 'settings', label: 'Settings', icon: Settings, emoji: '⚙️' },
  ] as const;

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#F0F0F0] flex items-center justify-around z-[1000] px-4 safe-area-bottom",
      "shadow-[0_-4px_20px_rgba(0,0,0,0.06)]",
      isBedtime && "bg-slate-900 border-slate-800"
    )}>
      {items.map((item) => {
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className="flex flex-col items-center justify-center relative flex-1 h-full pressable group"
          >
            {isActive && (
              <div className="absolute top-1 w-1 h-1 bg-accent rounded-full nav-active-dot" />
            )}
            <span className={cn(
              "text-[22px] transition-all duration-200",
              isActive ? "grayscale-0 scale-110" : "grayscale opacity-50"
            )}>
              {item.emoji}
            </span>
            <span className={cn(
              "text-[10px] font-bold mt-0.5 transition-colors duration-150",
              isActive ? "text-accent" : "text-[#AAAAAA]"
            )}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}