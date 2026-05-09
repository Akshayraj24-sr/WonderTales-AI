
'use client';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string | null;
}

const STREAK_KEY = 'wondertales_streak_data';

export function getStreakData(): StreakData {
  if (typeof window === 'undefined') {
    return { currentStreak: 0, longestStreak: 0, lastReadDate: null };
  }

  const stored = localStorage.getItem(STREAK_KEY);
  if (!stored) {
    return { currentStreak: 0, longestStreak: 0, lastReadDate: null };
  }

  try {
    const data: StreakData = JSON.parse(stored);
    const today = new Date();
    const lastDate = data.lastReadDate ? new Date(data.lastReadDate) : null;

    if (!lastDate) return data;

    // Normalize dates to midnight for comparison
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const l = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
    
    const diffTime = Math.abs(t.getTime() - l.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // If it's been 2 or more days since last read, reset streak
    if (diffDays >= 2) {
      const updated = { ...data, currentStreak: 0 };
      localStorage.setItem(STREAK_KEY, JSON.stringify(updated));
      return updated;
    }

    return data;
  } catch (e) {
    return { currentStreak: 0, longestStreak: 0, lastReadDate: null };
  }
}

export function updateStreak(): { newStreak: number; milestoneReached: boolean } {
  const data = getStreakData();
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  // Already read today? Don't increment
  if (data.lastReadDate === todayStr) {
    return { newStreak: data.currentStreak, milestoneReached: false };
  }

  const newStreak = data.currentStreak + 1;
  const newLongest = Math.max(newStreak, data.longestStreak);
  
  const updated: StreakData = {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastReadDate: todayStr,
  };

  localStorage.setItem(STREAK_KEY, JSON.stringify(updated));

  const milestones = [3, 7, 14, 30];
  const milestoneReached = milestones.includes(newStreak);

  return { newStreak, milestoneReached };
}
