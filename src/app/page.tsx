
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, Stars, BookOpen, Wand2, ShieldCheck, Heart, Zap } from 'lucide-react';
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
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#1E1B4B] to-[#4C1D95] text-white">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-white/10"
            style={{
              width: p.width,
              height: p.height,
              left: p.left,
              top: p.top,
            }}
            animate={{
              y: [0, p.yRange],
              opacity: [0.1, 0.2, 0.1],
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
            <Stars className="h-10 w-10 text-primary" />
          </motion.div>
          <span className="text-3xl md:text-4xl font-headline font-bold text-white tracking-tight">WonderTales</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-bold text-lg rounded-full px-8 hover:bg-white/10 text-white pressable">Login</Button>
          </Link>
          <Link href="/signup">
            <Button className="font-bold text-lg rounded-full px-8 bg-white text-[#7C3AED] hover:bg-white/90 shadow-2xl pressable">Join Now</Button>
          </Link>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-4 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 bg-white/10 px-6 py-2 rounded-full text-white font-bold mb-8 border border-white/20 backdrop-blur-md">
            <Sparkles className="h-5 w-5 text-yellow-300" />
            <span>AI-Powered Magical Stories</span>
          </div>
          <h1 className="text-6xl md:text-9xl font-headline font-bold text-white mb-10 leading-[1.1] drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
            Every Child is a <br />
            <span className="text-primary italic">Legendary Hero</span>
          </h1>
          <p className="text-xl md:text-3xl text-white/70 max-w-3xl mx-auto mb-16 font-medium leading-relaxed">
            Personalized, interactive, and beautifully illustrated adventures <br className="hidden md:block" /> where your child's choices create the magic.
          </p>
          
          <div className="flex flex-col gap-10 justify-center items-center">
            <Link href="/signup">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" className="h-24 px-16 text-3xl font-headline font-bold rounded-full bg-white text-[#7C3AED] hover:bg-white shadow-[0_0_50px_rgba(255,255,255,0.4)] transition-all group">
                  JOIN THE MAGIC NOW! <Zap className="ml-3 h-8 w-8 fill-current group-hover:animate-pulse" />
                </Button>
              </motion.div>
            </Link>
            
            <div className="flex flex-col md:flex-row items-center gap-8 text-white/60 font-bold uppercase tracking-widest text-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-green-400" />
                100% Child-Safe
              </div>
              <div className="hidden md:block w-2 h-2 rounded-full bg-white/20" />
              <div className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-pink-400" />
                Made for Families
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-40 max-w-6xl mx-auto">
          <FeatureCard 
            icon={<Wand2 className="h-10 w-10 text-orange-400" />}
            title="Voice & Choice"
            description="Speak your idea out loud and watch it become a story! Every decision changes the path."
          />
          <FeatureCard 
            icon={<BookOpen className="h-10 w-10 text-blue-400" />}
            title="Shared Universe"
            description="Your heroes live in a connected galaxy. Old friends can appear in your newest tales!"
          />
          <FeatureCard 
            icon={<Sparkles className="h-10 w-10 text-primary" />}
            title="Trophy Room"
            description="Earn badges and level up as you read. Build your legacy as a Master Storyteller."
          />
        </div>
      </main>

      <footer className="relative z-10 py-16 border-t border-white/10 bg-black/20 backdrop-blur-md">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white/40 font-bold tracking-widest text-xs uppercase">© 2025 WonderTales AI • THE ADVENTURE NEVER ENDS</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -8, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
      className="glass p-10 rounded-[3.5rem] text-left border-white/10 transition-all card-hover pressable"
    >
      <div className="bg-white/10 w-20 h-20 rounded-3xl flex items-center justify-center shadow-inner mb-8 border border-white/5">
        {icon}
      </div>
      <h3 className="text-3xl font-headline font-bold text-white mb-4 tracking-tight">{title}</h3>
      <p className="text-white/60 font-medium text-lg leading-relaxed">{description}</p>
    </motion.div>
  );
}
