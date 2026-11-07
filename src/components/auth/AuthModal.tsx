import React, { useState } from 'react';
import { MemoraStore, UserProfile } from '@/lib/memora-store';
import { X, Mail, Lock, User, Sparkles, LogIn, ArrowRight } from 'lucide-react';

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
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const currentUser = MemoraStore.getUser();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your email address');
        return;
      }
      setMessage('Password reset link sent! Check your inbox.');
      setTimeout(() => setMode('login'), 2500);
      return;
    }

    if (mode === 'signup') {
      if (!displayName.trim()) {
        setError('Please enter your name');
        return;
      }
      if (!email.trim() || !password) {
        setError('Please enter an email and password (minimum 6 characters)');
        return;
      }

      const newUser: UserProfile = {
        id: `usr_${Date.now()}`,
        email: email.trim(),
        displayName: displayName.trim(),
        role: 'user',
        plan: 'free',
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(displayName)}`,
      };

      MemoraStore.setUser(newUser);
      onSuccess?.();
      onClose();
      return;
    }

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter your email and password');
        return;
      }

      const user: UserProfile = {
        id: currentUser.id || `usr_${Date.now()}`,
        email: email.trim(),
        displayName: displayName.trim() || email.split('@')[0] || 'Friend',
        role: 'user',
        plan: currentUser.plan || 'free',
        avatarUrl: currentUser.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`,
      };

      MemoraStore.setUser(user);
      onSuccess?.();
      onClose();
    }
  };

  const handleDemoLogin = (role: 'alex' | 'maya' | 'rahul') => {
    const demos: Record<string, UserProfile> = {
      alex: {
        id: 'usr_me_01',
        email: 'alex@example.com',
        displayName: 'Alex Rivers',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        role: 'user',
        plan: 'free',
      },
      maya: {
        id: 'usr_maya_02',
        email: 'maya@example.com',
        displayName: 'Maya Chen',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
        role: 'user',
        plan: 'plus',
      },
      rahul: {
        id: 'usr_rahul_03',
        email: 'rahul@example.com',
        displayName: 'Rahul Sharma',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        role: 'user',
        plan: 'premium',
      },
    };

    MemoraStore.setUser(demos[role]!);
    onSuccess?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-7 shadow-2xl text-[#2b2118] transition-all">
        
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
              <img
                src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                alt={currentUser.displayName}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#e07a5f]/40"
              />
              <div>
                <h3 className="font-bold text-[#2b2118] text-base">{currentUser.displayName}</h3>
                <p className="text-xs text-[#8c7b6f]">{currentUser.email}</p>
                <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-[#e07a5f]/10 text-[#e07a5f] text-[11px] font-semibold uppercase">
                  <Sparkles className="w-3 h-3" />
                  {currentUser.plan} Plan
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  MemoraStore.setUser({
                    id: `usr_${Date.now()}`,
                    email: '',
                    displayName: 'Guest',
                    role: 'user',
                    plan: 'free',
                  });
                  setMode('login');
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
                    placeholder="e.g. Alex Rivers"
                    className="w-full rounded-xl bg-white border border-[#e8dfd1] pl-10 pr-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                  />
                </div>
              </div>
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
              className="w-full py-3 rounded-xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md mt-2 flex items-center justify-center gap-2"
            >
              <span>{mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Quick Demo Personas */}
            <div className="pt-3 border-t border-[#e8dfd1] text-center">
              <p className="text-[11px] font-semibold text-[#8c7b6f] uppercase tracking-wider mb-2">
                Quick Demo Switcher
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('alex')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[11px] font-medium text-[#2b2118] hover:bg-[#e07a5f]/15 hover:border-[#e07a5f]"
                >
                  Alex (Host)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('maya')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[11px] font-medium text-[#2b2118] hover:bg-[#3d5a80]/15 hover:border-[#3d5a80]"
                >
                  Maya (Partner)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('rahul')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[11px] font-medium text-[#2b2118] hover:bg-[#2a9d8f]/15 hover:border-[#2a9d8f]"
                >
                  Rahul (Friend)
                </button>
              </div>
            </div>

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
