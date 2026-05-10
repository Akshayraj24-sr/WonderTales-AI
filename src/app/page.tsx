"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, Stars, BookOpen, Wand2, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    // Generate particles only on the client to avoid hydration mismatch
    const newParticles = [...Array(20)].map((_, i) => ({
      id: i,
      width: Math.random() * 100 + 50,
      height: Math.random() * 100 + 50,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: Math.random() * 5 + 5,
      yRange: Math.random() * 100 - 50,
    }));
    setParticles(newParticles);
  }, []);

  if (isUserLoading) return null;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-indigo-50 to-white">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-primary/20"
            style={{
              width: p.width,
              height: p.height,
              left: p.left,
              top: p.top,
            }}
            animate={{
              y: [0, p.yRange],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <nav className="relative z-10 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
            <Stars className="h-8 w-8 text-primary" />
          </motion.div>
          <span className="text-3xl font-headline font-bold text-accent">WonderTales</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-bold text-lg rounded-full px-8 pressable">Login</Button>
          </Link>
          <Link href="/signup">
            <Button className="font-bold text-lg rounded-full px-8 bg-accent hover:bg-accent/90 shadow-lg pressable">Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-4 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full text-primary font-bold mb-6">
            <Sparkles className="h-4 w-4" />
            <span>AI-Powered Magical Stories</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-headline font-bold text-foreground mb-8 leading-tight">
            Where Every Child is the <br />
            <span className="text-accent italic">Hero of the Story</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 font-medium">
            Create personalized, interactive, and beautifully illustrated adventures for your children in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link href="/signup">
              <Button size="lg" className="h-16 px-12 text-xl font-bold rounded-full bg-accent hover:bg-accent/90 shadow-2xl scale-105 transition-transform hover:scale-110 pressable">
                Create a Magical Story
              </Button>
            </Link>
            <div className="flex items-center gap-2 text-muted-foreground font-bold">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              100% Child-Safe Content
            </div>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-6xl mx-auto">
          <FeatureCard 
            icon={<Wand2 className="h-8 w-8 text-orange-400" />}
            title="Interactive Choices"
            description="Your child decides the path! Every story is unique based on the choices they make."
          />
          <FeatureCard 
            icon={<BookOpen className="h-8 w-8 text-blue-400" />}
            title="Disney-Style Art"
            description="Beautiful AI illustrations generated instantly for every single chapter of the story."
          />
          <FeatureCard 
            icon={<Heart className="h-8 w-8 text-pink-400" />}
            title="Emotional Learning"
            description="Whimsical tales that teach important life lessons, morals, and emotional intelligence."
          />
        </div>
      </main>

      <footer className="relative z-10 py-12 border-t border-primary/10 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground font-medium">© 2025 WonderTales AI. Crafted with magic for families everywhere.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="glass p-8 rounded-[2.5rem] text-left hover:shadow-xl transition-all card-hover pressable"
    >
      <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-md mb-6">
        {icon}
      </div>
      <h3 className="text-2xl font-headline font-bold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground font-medium leading-relaxed">{description}</p>
    </motion.div>
  );
}