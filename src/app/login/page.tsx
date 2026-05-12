"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Stars, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: "Welcome Back!",
        description: "Ready for more magical stories?",
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Please check your credentials.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen rainbow-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="glass border-none shadow-2xl rounded-[3rem] overflow-hidden">
          <CardHeader className="text-center pt-10 pb-6 bg-accent/10">
            <div className="flex justify-center mb-4">
              <Stars className="h-12 w-12 text-accent animate-pulse" />
            </div>
            <CardTitle className="text-4xl font-headline font-bold text-accent">Welcome Back</CardTitle>
            <CardDescription className="text-lg font-medium">Continue your magical journey</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                  <Mail className="h-4 w-4" /> Email
                </Label>
                <Input 
                  {...register('email')}
                  type="email"
                  placeholder="hello@magic.com"
                  className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6"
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
                  className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6"
                />
                {errors.password && <p className="text-destructive text-sm font-bold ml-2">{errors.password.message}</p>}
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-16 rounded-2xl text-xl font-bold bg-accent hover:bg-accent/90 shadow-xl"
              >
                {isLoading ? (
                  <Sparkles className="animate-spin h-6 w-6" />
                ) : (
                  <span className="flex items-center gap-2">
                    Enter WonderTales <ArrowRight className="h-6 w-6" />
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-muted-foreground font-medium">
                New to the magic?{' '}
                <Link href="/signup" className="text-accent font-bold hover:underline">
                  Join Now
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
