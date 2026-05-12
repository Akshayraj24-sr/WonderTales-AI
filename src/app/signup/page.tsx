"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Stars, Mail, Lock, User, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: data.username });

      // Create User Profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        email: data.email,
        username: data.username,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        educationalModeEnabled: false,
        bedtimeModeEnabled: false,
      });

      toast({
        title: "Welcome to WonderTales!",
        description: "Your magical journey begins now.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "Something went wrong.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen rainbow-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="glass border-none shadow-2xl rounded-[3rem] overflow-hidden">
          <CardHeader className="text-center pt-10 pb-6 bg-primary/10">
            <div className="flex justify-center mb-4">
              <Stars className="h-12 w-12 text-primary animate-pulse" />
            </div>
            <CardTitle className="text-4xl font-headline font-bold text-accent">Create Account</CardTitle>
            <CardDescription className="text-lg font-medium">Join the magical world of WonderTales</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                  <User className="h-4 w-4" /> Your Name
                </Label>
                <Input 
                  {...register('username')}
                  placeholder="Parent or Guardian name"
                  className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6 focus:ring-primary"
                />
                {errors.username && <p className="text-destructive text-sm font-bold ml-2">{errors.username.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                  <Mail className="h-4 w-4" /> Email Address
                </Label>
                <Input 
                  {...register('email')}
                  type="email"
                  placeholder="hello@magic.com"
                  className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6 focus:ring-primary"
                />
                {errors.email && <p className="text-destructive text-sm font-bold ml-2">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                  <Lock className="h-4 w-4" /> Password
                </Label>
                <Input 
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6 focus:ring-primary"
                />
                {errors.password && <p className="text-destructive text-sm font-bold ml-2">{errors.password.message}</p>}
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-16 rounded-2xl text-xl font-bold bg-accent hover:bg-accent/90 shadow-xl transition-all hover:scale-[1.02]"
              >
                {isLoading ? (
                  <Sparkles className="animate-spin h-6 w-6" />
                ) : (
                  <span className="flex items-center gap-2">
                    Start the Adventure <ArrowRight className="h-6 w-6" />
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-muted-foreground font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-accent font-bold hover:underline">
                  Log In
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
