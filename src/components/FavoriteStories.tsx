"use client"

import React, { useState, useEffect } from 'react';
import { Trash2, BookOpen, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getFavoriteStories, removeFavoriteStory, type SavedStory } from '@/lib/storage';
import { formatDistanceToNow } from 'date-fns';

interface FavoriteStoriesProps {
  onSelect: (story: SavedStory) => void;
}

export function FavoriteStories({ onSelect }: FavoriteStoriesProps) {
  const [favorites, setFavorites] = useState<SavedStory[]>([]);

  useEffect(() => {
    setFavorites(getFavoriteStories());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    removeFavoriteStory(id);
    setFavorites(getFavoriteStories());
  };

  if (favorites.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-20 px-4 pb-20">
      <h3 className="text-2xl font-bold text-accent mb-6 flex items-center gap-2">
        <BookOpen className="h-6 w-6" /> Your Magical Collection
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {favorites.map((story) => (
          <Card 
            key={story.id} 
            className="cursor-pointer hover:shadow-xl transition-all duration-300 border-primary/20 bg-white/50 backdrop-blur-sm group"
            onClick={() => onSelect(story)}
          >
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-4xl">
                  {story.chapters[0].emoji_illustration}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-accent">
                    The Tale of {story.input.characterName}
                  </h4>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(story.timestamp)} ago
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={(e) => handleDelete(e, story.id)}
                className="opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10 transition-opacity"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
