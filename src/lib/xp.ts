'use client';

export interface LevelInfo {
  threshold: number;
  name: string;
  emoji: string;
}

export const LEVELS: LevelInfo[] = [
  { threshold: 0, name: 'Curious Caterpillar', emoji: '🐛' },
  { threshold: 100, name: 'Story Seedling', emoji: '🌱' },
  { threshold: 300, name: 'Tale Explorer', emoji: '🧭' },
  { threshold: 600, name: 'Dream Weaver', emoji: '🌙' },
  { threshold: 1000, name: 'Story Champion', emoji: '🏆' },
  { threshold: 1800, name: 'Legend Storyteller', emoji: '👑' },
];

export interface XPData {
  totalXP: number;
  usedMoods: string[];
}

const XP_KEY = 'wondertales_xp_data';

export function getXPData(): XPData {
  if (typeof window === 'undefined') {
    return { totalXP: 0, usedMoods: [] };
  }

  const stored = localStorage.getItem(XP_KEY);
  if (!stored) {
    return { totalXP: 0, usedMoods: [] };
  }

  try {
    return JSON.parse(stored);
  } catch (e) {
    return { totalXP: 0, usedMoods: [] };
  }
}

export function getLevelInfo(xp: number): LevelInfo {
  let currentLevel = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.threshold) {
      currentLevel = level;
    } else {
      break;
    }
  }
  return currentLevel;
}

export function getNextLevelThreshold(xp: number): number | null {
  for (const level of LEVELS) {
    if (level.threshold > xp) {
      return level.threshold;
    }
  }
  return null;
}

export function isNewMood(mood: string): boolean {
  const data = getXPData();
  return !data.usedMoods.includes(mood);
}

export function updateUsedMood(mood: string) {
  if (typeof window === 'undefined') return;
  const data = getXPData();
  if (!data.usedMoods.includes(mood)) {
    const updated = {
      ...data,
      usedMoods: [...data.usedMoods, mood],
    };
    localStorage.setItem(XP_KEY, JSON.stringify(updated));
  }
}

export function addXP(amount: number): { leveledUp: boolean; newLevel: LevelInfo } {
  const data = getXPData();
  const oldLevel = getLevelInfo(data.totalXP);
  const newXP = data.totalXP + amount;
  const newLevel = getLevelInfo(newXP);

  localStorage.setItem(XP_KEY, JSON.stringify({
    ...data,
    totalXP: newXP
  }));

  return {
    leveledUp: newLevel.name !== oldLevel.name,
    newLevel
  };
}
