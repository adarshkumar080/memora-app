import React, { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import postcard from '@/assets/postcard.jpg';
import polaroid from '@/assets/polaroid.jpg';
import family from '@/assets/family.jpg';
import couple from '@/assets/couple.jpg';
import group from '@/assets/group.jpg';
import { AuthModal } from '@/components/auth/AuthModal';
import { PricingModal } from '@/components/pricing/PricingModal';
import {
  Sparkles,
  ShieldCheck,
  Cloud,
  Users,
  User,
  Heart,
  Palette,
  BookOpen,
  ArrowRight,
  MessageCircle,
  Lock,
} from 'lucide-react';

const TITLE = 'Memora — Create Memories. Together.';
const DESC =
  'A private digital scrapbook where you and the people you love can create, edit and keep memories together with turning pages and live real-time sync.';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESC },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESC },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Index,
});

const features = [
  { title: 'Beautiful Scrapbook Pages', desc: 'Compose spreads with a simple, Canva-like freeform editor.', icon: Palette },
  { title: 'Edit Together in Real Time', desc: 'See changes and notes from loved ones appear live as they happen.', icon: Sparkles },
  { title: 'Private & Secure Albums', desc: 'Invite-only access with unique codes. No public feeds or algorithms.', icon: Lock },
  { title: 'Group Collaboration', desc: 'Friends, college trips, family circles — one shared memory book.', icon: Users },
  { title: 'Album Chat', desc: 'Talk right beside the pages you are building together.', icon: MessageCircle },
  { title: 'Cloud Storage', desc: 'Safely backed up online in cloud storage, never trapped on your phone.', icon: Cloud },
  { title: 'Realistic Page Flipping', desc: 'Turn spreads and watch pages curl like a real physical notebook.', icon: BookOpen },
  { title: 'Photos, Notes & Text', desc: 'Handwritten notes, polaroids, captions, and heartfelt quotes.', icon: Heart },
  { title: 'Drawings & Stickers', desc: 'Doodle freehand, sketch memories, and place expressive stickers.', icon: Sparkles },
];

const templates = [
  { name: 'Romantic & Sunset', theme: 'For couples, anniversaries & love stories', color: '#e07a5f' },
  { name: 'Vintage & Kraft', theme: 'Antique paper textures & botanical dried flowers', color: '#9c6644' },
  { name: 'Travel & Explorer', theme: 'Road trips, postcards, maps & adventure notes', color: '#2a9d8f' },
  { name: 'Friendship & Play', theme: 'Golden hour polaroids & inside joke stickers', color: '#e76f51' },
  { name: 'Family Heritage', theme: 'Generations of recipes, holiday tables & reunions', color: '#606c38' },
  { name: 'Midnight Scrapbook', theme: 'Dark leather covers with gold gel ink accents', color: '#2b2118' },
];

function Index() {
  const navigate = useNavigate();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);

  return (
    <div className="font-sans bg-[#faf7f2] text-[#2b2118] min-h-screen selection:bg-[#e07a5f]/20 selection:text-[#e07a5f]">
      
      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#faf7f2]/90 backdrop-blur-md border-b border-[#e8dfd1]/80">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5 no-underline">
            <div className="w-9 h-9 rounded-xl bg-[#e07a5f] text-white flex items-center justify-center font-serif font-black text-xl shadow-md">
              M
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-black text-xl tracking-wider text-[#2b2118]">MEMORA</span>
              <span className="text-[9px] uppercase tracking-widest text-[#8c7b6f] -mt-1 font-semibold">Private Scrapbooks</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#6e5d50]">
            <a href="#how" className="hover:text-[#e07a5f] transition-colors">How it works</a>
            <a href="#features" className="hover:text-[#e07a5f] transition-colors">Features</a>
            <a href="#albums" className="hover:text-[#e07a5f] transition-colors">Albums</a>
            <a href="#templates" className="hover:text-[#e07a5f] transition-colors">Templates</a>
            <button
              onClick={() => setIsPricingOpen(true)}
              className="hover:text-[#e07a5f] transition-colors font-semibold cursor-pointer"
            >
              Plans &amp; Pricing
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAuthOpen(true)}
              className="text-xs font-semibold text-[#5a483c] hover:text-[#2b2118] px-3 py-2 cursor-pointer"
            >
              Sign In
            </button>
            <Link
              to="/dashboard"
              className="rounded-full bg-[#2b2118] hover:bg-black text-white px-5 py-2.5 text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-1.5"
            >
              <span>Launch Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 sm:pt-20 sm:pb-32 px-6">
        <div className="mx-auto max-w-7xl grid items-center gap-12 lg:grid-cols-2">
          
          {/* Left Text */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Private &bull; Collaborative &bull; Yours</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#2b2118] leading-[1.05]">
              Create <span className="text-[#e07a5f] italic">Memories.</span><br />
              Together.
            </h1>

            <p className="text-base sm:text-lg text-[#6e5d50] max-w-lg leading-relaxed">
              A private digital scrapbook where you and the people you love can create, edit, and keep memories together like a real physical notebook.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] px-7 py-3.5 text-sm font-bold text-white transition-all shadow-lg hover:shadow-[#e07a5f]/25 hover:-translate-y-0.5"
              >
                <span>Create Your Scrapbook</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/join"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#e8dfd1] bg-white hover:bg-[#ebdccc] px-7 py-3.5 text-sm font-bold text-[#2b2118] transition-all shadow-sm"
              >
                <span>Join an Album</span>
              </Link>
            </div>

            <p className="text-xs text-[#8c7b6f]">
              Invite-only access &bull; Encrypted cloud storage &bull; Free starter album
            </p>
          </div>

          {/* Right Visual: Animated Scrapbook Spread */}
          <div className="relative mx-auto w-full max-w-lg aspect-[4/3] rounded-3xl bg-[#4a3b32] p-4 shadow-2xl border-4 border-[#3a2c24] flex items-center justify-center">
            
            <div className="relative w-full h-full flex rounded-2xl overflow-hidden shadow-inner bg-stone-100 paper-cream">
              {/* Left page */}
              <div className="flex-1 p-5 flex flex-col justify-between border-r border-stone-300">
                <div>
                  <div className="w-12 h-3 mx-auto -mt-3 mb-2 washi-tape opacity-85" />
                  <span className="font-serif font-bold text-lg text-[#2b2118]">Lisbon Sunset</span>
                  <p className="font-hand text-base text-[#6b4e28] mt-1 leading-snug">
                    "Watching the sky turn violet over the harbor..."
                  </p>
                </div>
                <div className="w-full aspect-[4/3] rounded-lg overflow-hidden shadow-sm border-2 border-white">
                  <img src={postcard} alt="Lisbon" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Spine */}
              <div className="w-3 h-full notebook-spine shrink-0 z-20" />

              {/* Right page with turning animation */}
              <div className="flex-1 p-5 flex flex-col justify-between border-l border-stone-300 paper-kraft animate-page-turn">
                <div className="text-right">
                  <span className="text-2xl">✨</span>
                </div>
                <div className="w-full aspect-square rounded-sm bg-white p-2 pb-5 shadow border border-stone-200">
                  <img src={polaroid} alt="Polaroid" className="w-full h-full object-cover" />
                </div>
                <p className="font-hand text-sm text-[#3d2b1f] text-center">
                  Maya & Alex &bull; Aug 2026
                </p>
              </div>
            </div>

            {/* Floating Live Badge */}
            <div className="absolute -bottom-3 -right-3 rounded-2xl bg-[#2b2118] text-white px-4 py-2 text-xs font-bold shadow-xl border border-white/20 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Maya is editing...</span>
            </div>
          </div>

        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how" className="py-20 bg-[#f5ede0] px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e07a5f]">Simple & Intuitive</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1">
              A scrapbook that feels like yours, not an algorithm.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Start your scrapbook',
                desc: 'Pick an artistic theme, name your album, and select a private 2-person or group layout.',
              },
              {
                num: '02',
                title: 'Invite your people',
                desc: 'Share a secret invite code or private link. Nobody enters without your direct invitation.',
              },
              {
                num: '03',
                title: 'Create & flip together',
                desc: 'Place photos, notes, drawings, and stickers live — then turn pages like a genuine physical notebook.',
              },
            ].map((step, idx) => (
              <div key={idx} className="rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-sm hover:shadow-md transition-shadow">
                <span className="font-serif font-black text-4xl text-[#e07a5f]/40">{step.num}</span>
                <h3 className="font-serif font-bold text-xl text-[#2b2118] mt-3">{step.title}</h3>
                <p className="text-xs text-[#6e5d50] mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURES GRID */}
      <section id="features" className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e07a5f]">Crafted for Emotion</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1">
              Everything you need to keep what matters.
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="rounded-3xl bg-white border border-[#e8dfd1] p-6 shadow-sm hover:border-[#e07a5f] hover:shadow-md transition-all group"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] text-[#e07a5f] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-[#2b2118]">{f.title}</h3>
                  <p className="text-xs text-[#6e5d50] mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. TWO-PERSON & GROUP ALBUMS SHOWCASE */}
      <section id="albums" className="py-20 bg-[#f5ede0] px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#e07a5f]">Private Modes</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1">
                Built for couples and close friend circles.
              </h2>
            </div>
            <Link
              to="/dashboard"
              className="text-xs font-bold text-[#e07a5f] hover:underline flex items-center gap-1"
            >
              <span>Explore Studio Albums</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                title: 'Maya & Jonas',
                desc: 'Two-person album &bull; 89 memories',
                img: couple,
                tag: '2-Person',
              },
              {
                title: 'The Okafor Family',
                desc: 'Group album &bull; 6 members &bull; 214 memories',
                img: family,
                tag: 'Family',
              },
              {
                title: 'Goa Road Trip 2026',
                desc: 'Group album &bull; 5 members &bull; 156 memories',
                img: group,
                tag: 'Travel Squad',
              },
            ].map((alb, idx) => (
              <div
                key={idx}
                onClick={() => navigate({ to: '/dashboard' })}
                className="cursor-pointer rounded-3xl bg-white border border-[#e8dfd1] p-4 shadow-sm hover:shadow-lg transition-all group"
              >
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-3">
                  <img src={alb.img} alt={alb.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                    {alb.tag}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base text-[#2b2118] group-hover:text-[#e07a5f] transition-colors">{alb.title}</h3>
                <p className="text-[11px] text-[#8c7b6f] mt-0.5" dangerouslySetInnerHTML={{ __html: alb.desc }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TEMPLATES SECTION */}
      <section id="templates" className="py-24 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e07a5f]">Artistic Themes</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1">
              Start from beautiful designer templates.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((tpl, i) => (
              <div
                key={i}
                className="rounded-3xl bg-white border border-[#e8dfd1] p-5 flex items-start gap-3 shadow-sm hover:border-[#e07a5f] transition-colors"
              >
                <span
                  className="w-8 h-8 rounded-xl shrink-0 mt-0.5 shadow-sm border border-black/10"
                  style={{ backgroundColor: tpl.color }}
                />
                <div>
                  <h4 className="font-serif font-bold text-base text-[#2b2118]">{tpl.name}</h4>
                  <p className="text-xs text-[#8c7b6f] mt-0.5">{tpl.theme}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION */}
      <section className="py-24 px-6 bg-[#2b2118] text-white text-center relative overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h2 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
            Start collecting what matters.
          </h2>
          <p className="text-sm sm:text-base text-stone-300 max-w-md mx-auto">
            Free starter album. No ads, no public feeds, no data brokers. Only private memories.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/dashboard"
              className="rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white px-8 py-3.5 text-sm font-bold shadow-lg transition-all"
            >
              Open Your Scrapbook
            </Link>
            <Link
              to="/join"
              className="rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 text-white px-7 py-3.5 text-sm font-bold transition-all"
            >
              Join an Album
            </Link>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="py-10 bg-[#1e1713] text-stone-400 px-6 border-t border-stone-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-white text-sm">MEMORA</span>
            <span>&bull;</span>
            <span>Private collaborative digital scrapbooks</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#how" className="hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <Link to="/join" className="hover:text-white transition-colors">Join Album</Link>
            <Link to="/dashboard" className="text-[#e07a5f] hover:underline font-bold">Studio</Link>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => navigate({ to: '/dashboard' })}
      />

      {/* Pricing Modal */}
      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
      />

    </div>
  );
}
