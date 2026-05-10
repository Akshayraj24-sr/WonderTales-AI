'use client';

import { CHARACTER_TYPES, STORY_STYLES, SETTINGS } from './constants';

export interface UsageStats {
  moods: Record<string, number>;
  settings: Record<string, number>;
  characterTypes: Record<string, number>;
}

const STATS_KEY = 'wondertales_usage_stats';

export function getUsageStats(): UsageStats {
  if (typeof window === 'undefined') return { moods: {}, settings: {}, characterTypes: {} };
  const stored = localStorage.getItem(STATS_KEY);
  if (!stored) return { moods: {}, settings: {}, characterTypes: {} };
  try {
    return JSON.parse(stored);
  } catch (e) {
    return { moods: {}, settings: {}, characterTypes: {} };
  }
}

export function trackStoryCreation(mood: string, setting: string, charType: string) {
  if (typeof window === 'undefined') return;
  const stats = getUsageStats();
  
  stats.moods[mood] = (stats.moods[mood] || 0) + 1;
  stats.settings[setting] = (stats.settings[setting] || 0) + 1;
  stats.characterTypes[charType] = (stats.characterTypes[charType] || 0) + 1;
  
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  window.dispatchEvent(new Event('usage-update'));
}

function getTop(record: Record<string, number>, options: string[]): string {
  const entries = Object.entries(record);
  if (entries.length === 0) return options[0];
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

function getUnused(record: Record<string, number>, options: string[]): string[] {
  return options.filter(opt => !record[opt] && opt !== 'Other...' && opt !== 'Default' && opt !== 'None');
}

function getRandom(options: string[]): string {
  return options[Math.floor(Math.random() * options.length)];
}

export interface Recommendation {
  id: string;
  label: string;
  mood: string;
  setting: string;
  characterType: string;
}

export function generateRecommendations(): Recommendation[] | null {
  const stats = getUsageStats();
  const totalStories = Object.values(stats.moods).reduce((a, b) => a + b, 0);

  if (totalStories < 3) return null;

  const topMood = getTop(stats.moods, STORY_STYLES);
  const topSetting = getTop(stats.settings, SETTINGS);
  const topChar = getTop(stats.characterTypes, CHARACTER_TYPES);

  const unusedMoods = getUnused(stats.moods, STORY_STYLES);
  const unusedSettings = getUnused(stats.settings, SETTINGS);
  const unusedChars = getUnused(stats.characterTypes, CHARACTER_TYPES);

  return [
    {
      id: 'favourite',
      label: 'Your favourite combo 🎯',
      mood: topMood,
      setting: topSetting,
      characterType: topChar
    },
    {
      id: 'new-setting',
      label: 'Try something new 🌟',
      mood: topMood,
      setting: unusedSettings.length > 0 ? getRandom(unusedSettings) : getRandom(SETTINGS),
      characterType: topChar
    },
    {
      id: 'surprise',
      label: 'Surprise me! 🎲',
      mood: unusedMoods.length > 0 ? getRandom(unusedMoods) : getRandom(STORY_STYLES),
      setting: unusedSettings.length > 0 ? getRandom(unusedSettings) : getRandom(SETTINGS),
      characterType: unusedChars.length > 0 ? getRandom(unusedChars) : getRandom(CHARACTER_TYPES)
    }
  ];
}