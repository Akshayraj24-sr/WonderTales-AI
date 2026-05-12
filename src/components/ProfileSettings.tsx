"use client"

import React, { useState, useEffect, useRef } from 'react';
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
  avatarUrl: z.string().optional().or(z.literal('')),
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const currentAvatarUrl = watch('avatarUrl');

  useEffect(() => {
    if (profileData) {
      reset({
        username: profileData.username || '',
        avatarUrl: profileData.avatarUrl || '',
      });
    }
  }, [profileData, reset]);

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for Firestore document size safety
        toast({
          variant: "destructive",
          title: "Image too large",
          description: "Please choose an image smaller than 1MB.",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setValue('avatarUrl', base64String);
      };
      reader.readAsDataURL(file);
    }
  };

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

  const userInitial = profileData?.username?.[0] || user?.displayName?.[0] || user?.email?.[0] || '?';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={onBack} className="font-bold gap-2 mb-4">
        <ChevronLeft className="h-4 w-4" /> Back to Dashboard
      </Button>

      <Card className="glass rounded-[2.5rem] overflow-hidden border-none shadow-xl">
        <CardHeader className="bg-primary/10 pb-8 pt-10 text-center">
          <div className="relative inline-block mx-auto mb-4">
            <Avatar className="h-32 w-32 ring-4 ring-white shadow-lg overflow-hidden bg-white">
              {currentAvatarUrl?.startsWith('http') || currentAvatarUrl?.startsWith('data:') ? (
                <AvatarImage 
                  src={currentAvatarUrl} 
                  className="object-cover"
                />
              ) : null}
              <AvatarFallback className="text-4xl font-bold bg-primary/20 text-primary">
                {currentAvatarUrl || userInitial.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button 
              type="button"
              onClick={handleCameraClick}
              className="absolute bottom-0 right-0 bg-accent p-3 rounded-full text-white shadow-lg hover:scale-110 transition-transform active:scale-95"
            >
              <Camera className="h-6 w-6" />
            </button>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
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
