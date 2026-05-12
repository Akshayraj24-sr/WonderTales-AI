'use client';

export interface StoryMemory {
  id: string;
  character_name: string;
  character_type: string;
  setting: string;
  key_event: string;
  memorable_detail: string;
  world_name: string;
  timestamp: number;
}

const UNIVERSE_KEY = 'wondertales_story_universe';

export function getStoryUniverse(): StoryMemory[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(UNIVERSE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    return [];
  }
}

export function saveStoryMemory(memory: Omit<StoryMemory, 'id' | 'timestamp'>) {
  if (typeof window === 'undefined') return;
  const universe = getStoryUniverse();
  
  const newMemory: StoryMemory = {
    ...memory,
    id: crypto.randomUUID(),
    timestamp: Date.now()
  };

  // Keep last 20, drop oldest
  const updated = [newMemory, ...universe].slice(0, 20);
  localStorage.setItem(UNIVERSE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('universe-updated'));
  return newMemory;
}

export function getUniverseContext(): string[] {
  const universe = getStoryUniverse();
  return universe.slice(0, 3).map(m => 
    `${m.character_name} the ${m.character_type} who ${m.key_event} in ${m.world_name}`
  );
}

export function getUniverseStats() {
  const universe = getStoryUniverse();
  const worlds = new Set(universe.map(m => m.world_name));
  const heroes = new Set(universe.map(m => m.character_name));
  return {
    worldCount: worlds.size,
    heroCount: heroes.size,
    latestWorld: universe[0]?.world_name || 'The First World'
  };
}
