import React, { useState, useEffect } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  MemoraStore,
  Album,
  UserProfile,
} from '@/lib/memora-store';
import {
  BookOpen,
  Plus,
  Users,
  User,
  KeyRound,
  Settings,
  Sparkles,
  LogOut,
  FolderHeart,
  Clock,
  ChevronRight,
  Share2,
} from 'lucide-react';
import { CreateAlbumModal } from '@/components/dashboard/CreateAlbumModal';
import { JoinAlbumModal } from '@/components/dashboard/JoinAlbumModal';
import { AuthModal } from '@/components/auth/AuthModal';
import { PricingModal } from '@/components/pricing/PricingModal';
import { StudentVerifyModal } from '@/components/pricing/StudentVerifyModal';
import { BillingModal } from '@/components/dashboard/BillingModal';
import { AdminModal } from '@/components/dashboard/AdminModal';
import { SceneryBackdrop } from '@/components/album/SceneryBackdrop';
import { CreditCard, ShieldCheck, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Session } from '@supabase/supabase-js';

export const Route = createFileRoute('/dashboard')({
  head: () => ({
    meta: [{ title: 'Dashboard — MEMORA' }],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [user, setUser] = useState<UserProfile>(MemoraStore.getUser());
  const [authState, setAuthState] = useState<'checking' | 'signed-in' | 'signed-out' | 'unavailable'>('checking');
  const [authError, setAuthError] = useState('');
  const [filter, setFilter] = useState<'all' | 'my' | 'shared'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isStudentOpen, setIsStudentOpen] = useState(false);
  const [isBillingOpen, setIsBillingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    MemoraStore.initialize();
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
      setAlbums(MemoraStore.getAlbums());
      setUser(MemoraStore.getUser());
      setAuthError('');
      setAuthState('signed-in');
      setIsAuthOpen(false);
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

    const unsubscribeStore = MemoraStore.subscribe(() => {
      setAlbums(MemoraStore.getAlbums());
      setUser(MemoraStore.getUser());
    });
    return () => {
      active = false;
      unsubscribeAuth();
      unsubscribeStore();
    };
  }, []);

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
          <div className="w-12 h-12 rounded-2xl bg-[#e07a5f]/15 text-[#e07a5f] flex items-center justify-center mx-auto font-serif font-black text-2xl">
            M
          </div>
          <h1 className="font-serif text-2xl font-bold mt-4">Sign in to MEMORA</h1>
          <p className="text-sm text-[#6e5d50] mt-2">
            Your private albums are available after your account is verified.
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

  const handleAttemptCreate = () => {
    const check = MemoraStore.checkCanCreateAlbum();
    if (!check.allowed) {
      toast.info(check.reason || 'Upgrade to create unlimited scrapbooks.');
      setIsPricingOpen(true);
      return;
    }
    setIsCreateOpen(true);
  };

  const myAlbums = albums.filter((a) => a.ownerId === user.id);
  const sharedAlbums = albums.filter((a) => a.ownerId !== user.id);

  const displayedAlbums =
    filter === 'my' ? myAlbums : filter === 'shared' ? sharedAlbums : albums;

  const handleOpenAlbum = (albumId: string) => {
    navigate({ to: '/album/$albumId', params: { albumId } });
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#2b2118] flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-[#f5ede0] border-r border-[#e8dfd1] p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 no-underline">
            <div className="w-9 h-9 rounded-xl bg-[#e07a5f] text-white flex items-center justify-center font-serif font-black text-xl shadow-md">
              M
            </div>
            <div>
              <span className="font-serif font-bold text-lg tracking-wide text-[#2b2118]">MEMORA</span>
              <p className="text-[10px] text-[#8c7b6f] leading-none">Private Scrapbooks</p>
            </div>
          </Link>

          {/* User Profile Card */}
          <div
            onClick={() => setIsAuthOpen(true)}
            className="cursor-pointer p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] flex items-center gap-3 transition-colors shadow-sm"
          >
            <div className="w-10 h-10 rounded-full bg-[#e07a5f]/10 border border-[#e8dfd1] flex items-center justify-center overflow-hidden">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-[#e07a5f]" />
              )}
            </div>
            <div className="truncate flex-1">
              <h4 className="font-bold text-xs text-[#2b2118] truncate">{user.displayName}</h4>
              <p className="text-[10px] text-[#8c7b6f] truncate">{user.email || 'Free Account'}</p>
            </div>
          </div>

          {/* Plan Status Pill */}
          <div className="p-3 rounded-2xl bg-white/80 border border-[#e8dfd1] flex items-center justify-between text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${user.plan === 'premium' ? 'bg-purple-500' : user.plan === 'plus' ? 'bg-emerald-500' : 'bg-stone-400'}`} />
              <span className="font-bold text-[#2b2118] text-[11px]">
                {user.plan.toUpperCase()} Plan
              </span>
            </div>
            <button
              onClick={() => setIsPricingOpen(true)}
              className="text-[10px] font-bold text-[#e07a5f] hover:underline cursor-pointer"
            >
              {user.plan === 'free' ? 'Upgrade' : 'Manage'}
            </button>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            <button
              onClick={() => setFilter('all')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'all'
                  ? 'bg-[#2b2118] text-white shadow-sm'
                  : 'text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>All Scrapbooks</span>
              <span className="ml-auto text-[10px] opacity-70">{albums.length}</span>
            </button>

            <button
              onClick={() => setFilter('my')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'my'
                  ? 'bg-[#2b2118] text-white shadow-sm'
                  : 'text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]'
              }`}
            >
              <FolderHeart className="w-4 h-4" />
              <span>My Albums</span>
              <span className="ml-auto text-[10px] opacity-70">{myAlbums.length}</span>
            </button>

            <button
              onClick={() => setFilter('shared')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'shared'
                  ? 'bg-[#2b2118] text-white shadow-sm'
                  : 'text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Shared With Me</span>
              <span className="ml-auto text-[10px] opacity-70">{sharedAlbums.length}</span>
            </button>

            {/* Pricing & Subscription Link */}
            <button
              onClick={() => setIsPricingOpen(true)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 text-[#e07a5f]" />
              <span>Pricing &amp; Plans</span>
            </button>

            {/* Student Verification Link */}
            <button
              onClick={() => setIsStudentOpen(true)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer"
            >
              <span>Student discount info</span>
            </button>

            {/* Billing Link */}
            <button
              onClick={() => setIsBillingOpen(true)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-[#2a9d8f]" />
              <span>Billing &amp; Limits</span>
            </button>

            {/* Admin Console Link */}
            {user.role === 'admin' && (
              <button
                onClick={() => setIsAdminOpen(true)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-all cursor-pointer mt-2"
              >
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                <span>Admin Console</span>
              </button>
            )}
          </nav>

          {/* Quick Actions */}
          <div className="pt-2 space-y-2">
            <button
              onClick={handleAttemptCreate}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Scrapbook</span>
            </button>

            <button
              onClick={() => setIsJoinOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] text-[#2b2118] text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#2a9d8f]" />
              <span>Join with Code</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-6 border-t border-[#e8dfd1]/80 text-[11px] text-[#8c7b6f] flex items-center justify-between">
          <span>Memora Cloud &bull; v2.0</span>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="hover:text-[#e07a5f] transition-colors"
          >
            Settings
          </button>
        </div>
      </aside>

      {/* MAIN DASHBOARD CONTENT */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        
        {/* Welcome Banner */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">
              Private Memory Studio
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1">
              Welcome back, {user.displayName.split(' ')[0]}
            </h1>
            <p className="text-xs text-[#8c7b6f] mt-1">
              Create a private album and invite the people you want to share it with.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleAttemptCreate}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] hover:bg-black text-white px-5 py-2.5 text-xs font-bold transition-all shadow cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#e07a5f]" />
              <span>Create Scrapbook</span>
            </button>
          </div>
        </div>

        {/* ALBUMS GRID */}
        {displayedAlbums.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-[#e8dfd1] bg-white p-12 text-center max-w-xl mx-auto my-12">
            <div className="w-16 h-16 rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] text-[#e07a5f] flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">
              📖
            </div>
            <h3 className="font-serif font-bold text-xl text-[#2b2118]">
              You haven't created a scrapbook yet
            </h3>
            <p className="text-xs text-[#8c7b6f] mt-2 max-w-sm mx-auto leading-relaxed">
              Start your first private digital notebook for a partner, your best friends, or a trip.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setIsCreateOpen(true)}
                className="px-6 py-2.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow"
              >
                Create Your First Album
              </button>
              <button
                onClick={() => setIsJoinOpen(true)}
                className="px-5 py-2.5 rounded-2xl border border-[#e8dfd1] bg-white text-xs font-semibold text-[#2b2118] hover:bg-[#ebdccc]"
              >
                Enter an Invite Code
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedAlbums.map((album) => {
              const totalPhotos = album.pages.reduce(
                (sum, p) => sum + p.elements.filter((el) => el.kind === 'photo').length,
                0
              );
              return (
                <div
                  key={album.id}
                  onClick={() => handleOpenAlbum(album.id)}
                  className="group relative cursor-pointer rounded-3xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f]/60 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between"
                >
                  {/* Album Cover & Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ebdccc]">
                    {album.coverImage ? (
                      <img
                        src={album.coverImage}
                        alt={album.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : album.customTheme ? (
                      <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
                        <SceneryBackdrop theme={album.customTheme} compact />
                        <span
                          className="relative z-10 text-2xl font-bold tracking-tight drop-shadow-sm"
                          style={{
                            fontFamily: album.customTheme.headingFont,
                            color: album.customTheme.palette.textColor,
                          }}
                        >
                          {album.title}
                        </span>
                        <span
                          className="relative z-10 text-[10px] mt-1.5 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-semibold shadow-xs"
                          style={{
                            backgroundColor: `${album.customTheme.palette.noteBgColor}cc`,
                            color: album.customTheme.palette.textColor,
                          }}
                        >
                          {album.customTheme.themeName}
                        </span>
                      </div>
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white"
                        style={{ backgroundColor: album.coverColor || '#e07a5f' }}
                      >
                        <span className="font-serif text-2xl font-bold tracking-tight drop-shadow">
                          {album.title}
                        </span>
                        <span className="text-xs opacity-80 mt-1 uppercase tracking-widest font-mono">
                          {album.theme} edition
                        </span>
                      </div>
                    )}

                    {/* Type Badge */}
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border border-white/20">
                      {album.type === 'two-person' ? (
                        <>
                          <User className="w-3 h-3 text-[#e07a5f]" />
                          <span>2-Person Album</span>
                        </>
                      ) : (
                        <>
                          <Users className="w-3 h-3 text-[#2a9d8f]" />
                          <span>Group Album</span>
                        </>
                      )}
                    </div>

                    {/* Invite Code Pill */}
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#2b2118] text-[10px] font-mono font-bold shadow">
                      {album.inviteCode}
                    </div>
                  </div>

                  {/* Album Meta Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-lg text-[#2b2118] group-hover:text-[#e07a5f] transition-colors truncate">
                        {album.title}
                      </h3>
                      {album.description && (
                        <p className="text-xs text-[#8c7b6f] mt-1 line-clamp-1">
                          {album.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#e8dfd1]/80 flex items-center justify-between text-xs text-[#8c7b6f]">
                      <div className="flex items-center gap-3">
                        <span>{album.pages.length} Pages</span>
                        <span>&bull;</span>
                        <span>{album.members.length} Members</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#e07a5f] group-hover:translate-x-1 transition-transform">
                        <span>Open</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Modals */}
      <CreateAlbumModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onAlbumCreated={(created) => handleOpenAlbum(created.id)}
      />

      <JoinAlbumModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onJoined={(joined) => handleOpenAlbum(joined.id)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode="profile"
      />

      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        onPlanChanged={() => setUser(MemoraStore.getUser())}
      />

      <StudentVerifyModal
        isOpen={isStudentOpen}
        onClose={() => setIsStudentOpen(false)}
      />

      <BillingModal
        isOpen={isBillingOpen}
        onClose={() => setIsBillingOpen(false)}
        onOpenPricing={() => setIsPricingOpen(true)}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

    </div>
  );
}
