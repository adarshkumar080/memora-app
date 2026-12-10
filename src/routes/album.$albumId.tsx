import React, { useState, useEffect } from 'react';
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { MemoraStore, Album } from '@/lib/memora-store';
import { ScrapbookEditor } from '@/components/album/ScrapbookEditor';
import { NotebookFlipbook } from '@/components/album/NotebookFlipbook';
import { ShieldAlert, ArrowLeft, KeyRound, Sparkles } from 'lucide-react';
import { JoinAlbumModal } from '@/components/dashboard/JoinAlbumModal';
import { AuthModal } from '@/components/auth/AuthModal';
import { supabase } from '@/integrations/supabase/client';
import type { Session } from '@supabase/supabase-js';

export const Route = createFileRoute('/album/$albumId')({
  component: AlbumViewRoute,
});

function AlbumViewRoute() {
  const { albumId } = Route.useParams();
  const navigate = useNavigate();

  const [album, setAlbum] = useState<Album | undefined>(() =>
    MemoraStore.getAlbumById(albumId)
  );
  const [viewMode, setViewMode] = useState<'editor' | 'flipbook'>('editor');
  const [initialEditPage, setInitialEditPage] = useState<number>(0);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [authState, setAuthState] = useState<'checking' | 'signed-in' | 'signed-out' | 'unavailable'>('checking');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    MemoraStore.initialize();
    setAlbum(MemoraStore.getAlbumById(albumId));
    const unsubscribe = MemoraStore.subscribe(() => {
      setAlbum(MemoraStore.getAlbumById(albumId));
    });
    let active = true;
    let unsubscribeAuth = () => {};

    const applySession = (session: Session | null) => {
      if (!active) return;
      if (!session) {
        MemoraStore.clearUser();
        setAuthState('signed-out');
        setIsAuthOpen(true);
        return;
      }

      const currentUser = MemoraStore.getUser();
      if (currentUser.id !== session.user.id) {
        const metadata = session.user.user_metadata;
        const displayName = metadata['display_name'];
        MemoraStore.setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          displayName:
            typeof displayName === 'string'
              ? displayName
              : session.user.email?.split('@')[0] || 'Friend',
          ...(typeof metadata['phone_number'] === 'string'
            ? { phoneNumber: metadata['phone_number'] }
            : {}),
          ...(typeof metadata['bio'] === 'string' ? { bio: metadata['bio'] } : {}),
          ...(typeof metadata['avatar_url'] === 'string'
            ? { avatarUrl: metadata['avatar_url'] }
            : {}),
          role: 'user',
          plan: 'free',
        });
      }
      setAuthError('');
      setAuthState('signed-in');
    };

    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => applySession(session));
      unsubscribeAuth = () => data.subscription.unsubscribe();
      void supabase.auth
        .getSession()
        .then(({ data: sessionData, error }) => {
          if (error) throw error;
          applySession(sessionData.session);
        })
        .catch((error: unknown) => {
          console.error('Unable to verify the Supabase session:', error);
          if (!active) return;
          MemoraStore.clearUser();
          setAuthError(
            error instanceof Error
              ? error.message
              : 'Unable to reach the account service. Check the Supabase deployment settings.',
          );
          setAuthState('unavailable');
        });
    } catch (error) {
      console.error('Unable to initialize Supabase authentication:', error);
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to reach the account service. Check the Supabase deployment settings.',
      );
      setAuthState('unavailable');
    }

    return () => {
      active = false;
      unsubscribeAuth();
      unsubscribe();
    };
  }, [albumId]);

  if (authState === 'checking') {
    return (
      <main className="min-h-screen bg-[#faf7f2] flex items-center justify-center p-6 text-[#2b2118]">
        <p className="text-sm text-[#6e5d50]">Checking your secure account session…</p>
      </main>
    );
  }

  if (authState !== 'signed-in') {
    return (
      <main className="min-h-screen bg-[#faf7f2] flex items-center justify-center p-6 text-[#2b2118]">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 text-center shadow-xl">
          <h1 className="font-serif text-2xl font-bold">Sign in to open this album</h1>
          <p className="text-sm text-[#6e5d50] mt-2">
            Album access is only available to authenticated members.
          </p>
          {authError && (
            <p className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-left text-xs text-red-700">
              {authError}
            </p>
          )}
          {!isAuthOpen && (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="mt-5 rounded-xl bg-[#2b2118] px-5 py-3 text-sm font-bold text-white"
            >
              Sign In or Create Account
            </button>
          )}
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            initialMode="login"
            onSuccess={() => setAuthState('signed-in')}
          />
        </div>
      </main>
    );
  }

  // Private Access & Authorization Check (Section 7 & 18)
  const currentUser = MemoraStore.getUser();
  const isAuthorized =
    album &&
    album.members.some(
      (m) => m.userId === currentUser.id || m.email === currentUser.email
    );

  if (!album || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center p-6 text-[#2b2118]">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-2xl text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto text-2xl">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="font-serif font-bold text-2xl text-[#2b2118]">
            Private Album Access
          </h2>
          <p className="text-xs text-[#8c7b6f] leading-relaxed">
            This digital scrapbook is private. Only invited members who have joined with the album's secret code can view or edit its memories.
          </p>

          <div className="pt-4 flex flex-col gap-2">
            <button
              onClick={() => setIsJoinModalOpen(true)}
              className="w-full py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Enter Invite Code</span>
            </button>

            <Link
              to="/dashboard"
              className="w-full py-2.5 rounded-2xl border border-[#e8dfd1] hover:bg-[#ebdccc] text-xs font-semibold text-[#5a483c] transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Dashboard</span>
            </Link>
          </div>
        </div>

        <JoinAlbumModal
          isOpen={isJoinModalOpen}
          onClose={() => setIsJoinModalOpen(false)}
          onJoined={(joinedAlbum) => {
            setAlbum(joinedAlbum);
          }}
        />
      </div>
    );
  }

  // Authorized user: Toggle between Canva Visual Editor and Notebook Flipbook
  if (viewMode === 'flipbook') {
    return (
      <div className="min-h-screen bg-[#2b2118] text-white flex flex-col justify-between">
        {/* Flipbook Header */}
        <header className="h-14 px-6 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            onClick={() => setViewMode('editor')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Editor</span>
          </button>

          <div className="text-center">
            <span className="font-serif font-bold text-base drop-shadow">{album.title}</span>
          </div>

          <button
            onClick={() => navigate({ to: '/dashboard' })}
            className="text-xs text-white/70 hover:text-white transition-colors"
          >
            Dashboard
          </button>
        </header>

        {/* The Realistic Flipbook Spread */}
        <main className="flex-1 flex items-center justify-center">
          <NotebookFlipbook
            album={album}
            onEditPage={(pageIdx) => {
              setInitialEditPage(pageIdx);
              setViewMode('editor');
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <ScrapbookEditor
      album={album}
      initialPageIndex={initialEditPage}
      onBackToDashboard={() => navigate({ to: '/dashboard' })}
      onOpenFlipbook={() => setViewMode('flipbook')}
    />
  );
}
