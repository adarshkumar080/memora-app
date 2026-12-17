import React, { useEffect, useState } from 'react';
import { MemoraStore, UserProfile } from '@/lib/memora-store';
import { X, Mail, Lock, User, Sparkles, LogIn, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import {
  getMongoSession,
  resetPasswordWithMongo,
  signInWithMongo,
  signOutWithMongo,
  signUpWithMongo,
  updateProfileWithMongo,
  uploadMediaFileToMongo,
} from '@/lib/mongo-client';
import { startAlbumCloudSync, stopAlbumCloudSync } from '@/lib/album-cloud-sync';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup' | 'profile';
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, initialMode = 'login', onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'profile'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [referralCode] = useState(() =>
    typeof window === 'undefined'
      ? ''
      : new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase() ?? ''
  );

  const currentUser = MemoraStore.getUser();

  useEffect(() => {
    if (!isOpen || mode !== 'profile') return;
    const user = MemoraStore.getUser();
    setProfileName(user.displayName);
    setProfilePhone(user.phoneNumber ?? '');
    setProfileBio(user.bio ?? '');
    setAvatarPreview(user.avatarUrl ?? '');
    setAvatarFile(null);
    setError('');
    setMessage('');
  }, [isOpen, mode]);

  useEffect(() => {
    if (!avatarFile) return;
    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  if (!isOpen) return null;

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!profileName.trim()) {
      setError('Please enter your name.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const { session } = await getMongoSession();
      if (!session || session.user.id !== currentUser.id) {
        throw new Error('Sign in again before updating your profile.');
      }

      let avatarUrl = currentUser.avatarUrl;
      if (avatarFile) {
        avatarUrl = await uploadMediaFileToMongo(avatarFile, session.user.id);
      }

      const updatedUser = await updateProfileWithMongo({
        displayName: profileName.trim(),
        phoneNumber: profilePhone.trim(),
        bio: profileBio.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
      });

      MemoraStore.setUser({
        ...currentUser,
        ...updatedUser,
      });
      setAvatarPreview(updatedUser.avatarUrl ?? '');
      setAvatarFile(null);
      setMessage('Profile updated successfully.');
    } catch (profileError) {
      setError(
        profileError instanceof Error
          ? profileError.message
          : 'Unable to save your profile. Please try again.',
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile photos must be 2 MB or smaller.');
      event.target.value = '';
      return;
    }
    setError('');
    setAvatarFile(file);
    event.target.value = '';
  };


  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsAuthenticating(true);

    try {
      if (mode === 'forgot') {
        if (!email.trim()) {
          setError('Please enter your email address');
          return;
        }
        const recoveryMsg = await resetPasswordWithMongo(email.trim());
        setMessage(recoveryMsg || 'Password reset link sent! Check your inbox.');
        setTimeout(() => setMode('login'), 2500);
        return;
      }

      if (!email.trim() || !password) {
        setError('Please enter an email and password');
        return;
      }

      if (mode === 'signup') {
        if (!displayName.trim()) {
          setError('Please enter your name');
          return;
        }
        const session = await signUpWithMongo({
          email: email.trim(),
          password,
          displayName: displayName.trim(),
          ...(referralCode ? { referralCode } : {}),
        });
        await saveAuthenticatedProfile(session.user, session.access_token);
        onSuccess?.();
        onClose();
        return;
      }

      const session = await signInWithMongo({
        email: email.trim(),
        password,
      });
      await saveAuthenticatedProfile(session.user, session.access_token);
      onSuccess?.();
      onClose();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Authentication failed. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const saveAuthenticatedProfile = async (
    userProfile: UserProfile,
    accessToken: string,
  ) => {
    MemoraStore.setUser(userProfile);
    void startAlbumCloudSync(userProfile.id);

    try {
      const referralResponse = await fetch('/api/referrals/me', {
        headers: { authorization: `Bearer ${accessToken}` },
      });
      const referralData = (await referralResponse.json()) as {
        error?: string;
        plan?: UserProfile['plan'];
        planExpiresAt?: string | null;
      };
      if (!referralResponse.ok || !referralData.plan) {
        throw new Error(referralData.error || 'Unable to confirm referral status.');
      }
      const latestUser = MemoraStore.getUser();
      const { planExpiresAt: _previousExpiry, ...profile } = latestUser;
      MemoraStore.setUser({
        ...profile,
        plan: referralData.plan,
        ...(referralData.planExpiresAt ? { planExpiresAt: referralData.planExpiresAt } : {}),
      });
    } catch (referralError) {
      console.error('Referral attribution could not be completed:', referralError);
      toast.error(
        'Signed in, but referral status could not be confirmed. It will retry when you open Billing.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#e8dfd1] bg-[#faf7f2] p-7 text-[#2b2118] shadow-2xl transition-all">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] font-serif font-black text-2xl mb-3 shadow-inner">
            M
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#2b2118]">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'signup' && 'Create Your Scrapbook'}
            {mode === 'forgot' && 'Reset Password'}
            {mode === 'profile' && 'Your Profile'}
          </h2>
          <p className="text-xs text-[#8c7b6f] mt-1">
            {mode === 'login' && 'Sign in to access your private memory albums'}
            {mode === 'signup' && 'Start keeping memories with the people you love'}
            {mode === 'forgot' && 'Enter your email to receive recovery instructions'}
            {mode === 'profile' && 'Manage your account and scrapbook preferences'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded-xl bg-emerald-100 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800">
            {message}
          </div>
        )}

        {/* Profile Mode */}
        {mode === 'profile' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#e8dfd1]">
              <div className="w-16 h-16 rounded-full bg-[#e07a5f]/10 border-2 border-[#e07a5f]/40 flex items-center justify-center overflow-hidden">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt=""
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7 text-[#e07a5f]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-[#2b2118] text-base">{profileName || currentUser.displayName}</h3>
                <p className="text-xs text-[#8c7b6f]">{currentUser.email}</p>
                <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-[#e07a5f]/10 text-[#e07a5f] text-[11px] font-semibold uppercase">
                  <Sparkles className="w-3 h-3" />
                  {currentUser.plan} Plan
                </div>
                <label className="mt-2 block cursor-pointer text-xs font-semibold text-[#e07a5f] hover:underline">
                  Choose profile photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <form onSubmit={(event) => void handleSaveProfile(event)} className="space-y-3">
              <label className="block text-xs font-semibold text-[#5a483c]">
                Display name
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#5a483c]">
                Phone number (optional)
                <input
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  value={profilePhone}
                  onChange={(event) => setProfilePhone(event.target.value)}
                  placeholder="+1 555 123 4567"
                  className="mt-1 w-full rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#5a483c]">
                Bio (optional)
                <textarea
                  maxLength={240}
                  rows={3}
                  value={profileBio}
                  onChange={(event) => setProfileBio(event.target.value)}
                  placeholder="A little about you..."
                  className="mt-1 w-full resize-y rounded-xl border border-[#e8dfd1] bg-white px-3 py-2.5 text-xs text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
                <span className="mt-1 block text-right text-[10px] font-normal text-[#8c7b6f]">
                  {profileBio.length}/240
                </span>
              </label>
              <p className="text-[10px] leading-4 text-[#8c7b6f]">
                Photos are limited to 2 MB. Uploaded profile photos use a public URL so they can
                appear in shared scrapbook profiles.
              </p>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full rounded-xl bg-[#e07a5f] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#cf6a4f] disabled:cursor-wait disabled:opacity-60"
              >
                {isSavingProfile ? 'Saving profile...' : 'Save profile'}
              </button>
            </form>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  const finishSignOut = () => {
                    stopAlbumCloudSync();
                    MemoraStore.clearUser();
                    setMode('login');
                  };
                  void signOutWithMongo().then(finishSignOut, (signOutError: unknown) => {
                    setError(
                      signOutError instanceof Error ? signOutError.message : 'Sign out failed.',
                    );
                  });
                }}
                className="flex-1 py-2.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-[#2b2118] text-white text-xs font-semibold hover:bg-black transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#5a483c] mb-1">Your Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                  />
                </div>
              </div>
            )}
            {mode === 'signup' && referralCode && (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                Referral code <strong>{referralCode}</strong> will be applied after email verification.
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#5a483c] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-[#5a483c]">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] text-[#e07a5f] hover:underline"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-[#8c7b6f]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 rounded-xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md mt-2 flex items-center justify-center gap-2"
            >
              <span>
                {isAuthenticating
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Toggle Login/Signup */}
            <div className="text-center pt-2 text-xs text-[#8c7b6f]">
              {mode === 'login' ? (
                <>
                  Don't have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="font-bold text-[#e07a5f] hover:underline"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="font-bold text-[#e07a5f] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
