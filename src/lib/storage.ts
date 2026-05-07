import type { StoryOutput, StoryInput } from '@/ai/flows/ai-story-generation-flow';

export interface SavedStory {
  id: string;
  timestamp: number;
  input: StoryInput;
  chapters: StoryOutput;
}

const STORAGE_KEY = 'wondertales_favorites';

export function saveFavoriteStory(input: StoryInput, chapters: StoryOutput) {
  if (typeof window === 'undefined') return;
  
  const saved = getFavoriteStories();
  const newStory: SavedStory = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    input,
    chapters,
  };
  
  const updated = [newStory, ...saved];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newStory;
}

export function getFavoriteStories(): SavedStory[] {
  if (typeof window === 'undefined') return [];
  
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse saved stories', e);
    return [];
  }
}

export function removeFavoriteStory(id: string) {
  if (typeof window === 'undefined') return;
  const saved = getFavoriteStories();
  const updated = saved.filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
