"use client"

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Camera, Save, CheckCircle2, Loader2, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  avatarUrl: z.string().url("Please enter a valid image URL").optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileSettingsProps {
  onBack: () => void;
}

export function ProfileSettings({ onBack }: ProfileSettingsProps) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (profileData) {
      reset({
        username: profileData.username || '',
        avatarUrl: profileData.avatarUrl || '',
      });
    }
  }, [profileData, reset]);

  const onSubmit = (data: ProfileFormValues) => {
    if (!userDocRef) return;
    setIsSaving(true);
    
    updateDocumentNonBlocking(userDocRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });

    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully.",
      });
    }, 500);
  };

  if (isProfileLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={onBack} className="font-bold gap-2 mb-4">
        <ChevronLeft className="h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="glass rounded-[2.5rem] overflow-hidden border-none shadow-xl">
        <CardHeader className="bg-primary/10 pb-8 pt-10 text-center">
          <div className="relative inline-block mx-auto mb-4">
            <Avatar className="h-32 w-32 ring-4 ring-white shadow-lg">
              <AvatarImage src={profileData?.avatarUrl || `https://picsum.photos/seed/${user?.uid}/200/200`} />
              <AvatarFallback>{profileData?.username?.[0] || user?.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="absolute bottom-0 right-0 bg-accent p-2 rounded-full text-white shadow-md">
              <Camera className="h-5 w-5" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold text-accent">Profile Settings</CardTitle>
          <CardDescription className="text-lg font-medium">Manage your parent account details</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                <Mail className="h-4 w-4" /> Email (Read-only)
              </Label>
              <Input 
                value={user?.email || ''} 
                disabled 
                className="h-14 rounded-2xl bg-slate-100/50 border-slate-200 text-lg px-6 cursor-not-allowed"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                <User className="h-4 w-4" /> Display Name
              </Label>
              <Input 
                {...register('username')}
                placeholder="How shall we call you?"
                className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6"
              />
              {errors.username && <p className="text-destructive text-sm font-bold ml-2">{errors.username.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-muted-foreground ml-2">
                <Camera className="h-4 w-4" /> Avatar Image URL
              </Label>
              <Input 
                {...register('avatarUrl')}
                placeholder="https://..."
                className="h-14 rounded-2xl bg-white/50 border-primary/20 text-lg px-6"
              />
              {errors.avatarUrl && <p className="text-destructive text-sm font-bold ml-2">{errors.avatarUrl.message}</p>}
            </div>

            <Button 
              type="submit" 
              disabled={isSaving}
              className="w-full h-16 rounded-2xl text-xl font-bold bg-accent hover:bg-accent/90 shadow-xl transition-all"
            >
              {isSaving ? (
                <Loader2 className="animate-spin h-6 w-6" />
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="h-6 w-6" /> Save Profile Changes
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
