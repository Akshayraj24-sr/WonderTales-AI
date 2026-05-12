"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Cloud } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MagicalBanner() {
  const [stars, setStars] = useState<{ left: string; top: string; size: string; duration: string; delay: string }[]>([]);
  const [clouds, setClouds] = useState<{ top: string; duration: string; delay: string; scale: number }[]>([]);

  useEffect(() => {
    const newStars = Array.from({ length: 40 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${1 + Math.random() * 2}px`,
      duration: `${2 + Math.random() * 3}s`,
      delay: `${Math.random() * 5}s`
    }));
    
    const newClouds = Array.from({ length: 5 }).map(() => ({
      top: `${Math.random() * 80}%`,
      duration: `${40 + Math.random() * 40}s`,
      delay: `${-Math.random() * 40}s`,
      scale: 0.8 + Math.random() * 1.5
    }));

    setStars(newStars);
    setClouds(newClouds);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[inherit]">
      {/* Night Sky Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4338CA] opacity-90" />
      
      {/* Twinkling Stars */}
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

      {/* Glowing Moon */}
      <motion.div 
        className="absolute top-10 right-10 text-yellow-100 magical-moon"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.6 }}
      >
        <Moon className="h-20 w-20 fill-current rotate-[-20deg]" />
      </motion.div>

      {/* Drifting Clouds */}
      {clouds.map((cloud, i) => (
        <div 
          key={i}
          className="magical-cloud text-white"
          style={{
            top: cloud.top,
            transform: `scale(${cloud.scale})`,
            '--duration': cloud.duration,
            '--delay': cloud.delay
          } as any}
        >
          <Cloud className="h-32 w-48 fill-current" />
        </div>
      ))}

      {/* Decorative Shooting Star */}
      <div className="shooting-star" style={{ top: '30%', right: '20%' }} />
    </div>
  );
}
