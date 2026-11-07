import React, { useState } from 'react';
import { MemoraStore, AlbumType, AlbumTheme, Album, Page } from '@/lib/memora-store';
import {
  X,
  Users,
  User,
  Palette,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  BookOpen,
  Wand2,
  RefreshCw,
} from 'lucide-react';
import { AIPageGenerator, GeneratedAlbumThemeData } from '@/lib/ai-page-generator';

interface CreateAlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAlbumCreated: (album: Album) => void;
}

const THEMES: { id: AlbumTheme; name: string; color: string; desc: string; bgClass: string }[] = [
  { id: 'romantic', name: 'Romantic & Sunset', color: '#e07a5f', desc: 'Soft terracotta & blush parchment', bgClass: 'paper-cream' },
  { id: 'vintage', name: 'Vintage & Kraft', color: '#9c6644', desc: 'Rustic warm paper & antique borders', bgClass: 'paper-kraft' },
  { id: 'travel', name: 'Travel & Explorer', color: '#2a9d8f', desc: 'Deep ocean teal & grid textures', bgClass: 'paper-grid' },
  { id: 'friendship', name: 'Friendship & Play', color: '#e76f51', desc: 'Vibrant golden hour notes & stickers', bgClass: 'paper-cream' },
  { id: 'memories', name: 'Timeless Memories', color: '#3d5a80', desc: 'Classic navy & lined stationery', bgClass: 'paper-lines' },
  { id: 'family', name: 'Family Heritage', color: '#606c38', desc: 'Warm olive & botanical accents', bgClass: 'paper-cream' },
  { id: 'school', name: 'College & School', color: '#457b9d', desc: 'Bullet dots & campus memories', bgClass: 'paper-dots' },
  { id: 'polaroid', name: 'Classic Polaroid', color: '#2b2d42', desc: 'Pure white photo margins & tape', bgClass: 'paper-cream' },
  { id: 'minimal', name: 'Minimalist Journal', color: '#6c757d', desc: 'Clean, elegant whitespace', bgClass: 'paper-cream' },
  { id: 'dark', name: 'Midnight Scrapbook', color: '#1e1b18', desc: 'Dark kraft pages with gold gel accents', bgClass: 'paper-dark' },
];

export function CreateAlbumModal({ isOpen, onClose, onAlbumCreated }: CreateAlbumModalProps) {
  const [step, setStep] = useState<number>(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<AlbumType>('two-person');
  const [theme, setTheme] = useState<AlbumTheme>('romantic');
  const [invitedEmail, setInvitedEmail] = useState('');
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);

  // AI Theme Generation States
  const [themeMode, setThemeMode] = useState<'presets' | 'ai'>('presets');
  const [aiThemePrompt, setAiThemePrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [customAITheme, setCustomAITheme] = useState<GeneratedAlbumThemeData | null>(null);

  if (!isOpen) return null;

  const handleAddEmail = () => {
    if (!invitedEmail.trim() || !invitedEmail.includes('@')) return;
    if (type === 'two-person' && invitedEmails.length >= 1) {
      alert('A two-person album can only have 1 invited partner (total 2 members).');
      return;
    }
    setInvitedEmails([...invitedEmails, invitedEmail.trim()]);
    setInvitedEmail('');
  };

  const handleRemoveEmail = (index: number) => {
    setInvitedEmails(invitedEmails.filter((_, i) => i !== index));
  };

  const handleGenerateAITheme = async () => {
    const promptText = aiThemePrompt.trim() || title.trim() || 'Aesthetic Memory Scrapbook';
    setAiLoading(true);
    try {
      const generated = await AIPageGenerator.generateAlbumThemeAsync(promptText);
      setCustomAITheme(generated);
      setThemeMode('ai');
    } catch (err) {
      console.error('Failed to generate theme with Gemini:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreate = () => {
    if (!title.trim()) return;

    const check = MemoraStore.checkCanCreateAlbum();
    if (!check.allowed) {
      alert(check.reason);
      return;
    }

    const selectedPreset = THEMES.find((t) => t.id === theme) || THEMES[0]!;
    let coverColor = selectedPreset.color;
    let defaultPaper: Page['background'] = 'paper-cream';
    let initialPages: Page[] | undefined = undefined;

    if (themeMode === 'ai' && customAITheme) {
      coverColor = customAITheme.coverColor;
      defaultPaper = customAITheme.defaultPaper;

      // Populate album with AI generated starter pages
      initialPages = customAITheme.starterPages.map((sp, idx) => ({
        id: `pg_${Date.now()}_${idx + 1}`,
        albumId: `alb_${Date.now()}`,
        position: idx,
        title: sp.title,
        background: sp.background,
        elements: [
          {
            id: `el_init_t_${Date.now()}_${idx}`,
            pageId: `pg_${Date.now()}_${idx + 1}`,
            albumId: `alb_${Date.now()}`,
            kind: 'text' as const,
            content: sp.title,
            x: 10,
            y: 12,
            w: 80,
            h: 16,
            rotation: -1,
            z: 2,
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 32,
              fontWeight: '700',
              textAlign: 'center',
              color: '#2b2118',
            },
            createdBy: MemoraStore.getUser().id,
            updatedAt: new Date().toISOString(),
          },
          {
            id: `el_init_n_${Date.now()}_${idx}`,
            pageId: `pg_${Date.now()}_${idx + 1}`,
            albumId: `alb_${Date.now()}`,
            kind: 'text' as const,
            content: sp.quote,
            x: 12,
            y: 72,
            w: 76,
            h: 18,
            rotation: 0.5,
            z: 4,
            style: {
              fontFamily: 'Caveat',
              fontSize: 22,
              fontWeight: '600',
              textAlign: 'center',
              color: '#5c4033',
            },
            createdBy: MemoraStore.getUser().id,
            updatedAt: new Date().toISOString(),
          },
          ...(sp.suggestedStickers || ['✨', '🌸']).slice(0, 2).map((stk, sIdx) => ({
            id: `el_init_s_${Date.now()}_${idx}_${sIdx}`,
            pageId: `pg_${Date.now()}_${idx + 1}`,
            albumId: `alb_${Date.now()}`,
            kind: 'sticker' as const,
            content: stk,
            x: sIdx === 0 ? 80 : 12,
            y: sIdx === 0 ? 15 : 65,
            w: 12,
            h: 10,
            rotation: sIdx === 0 ? 12 : -8,
            z: 5,
            createdBy: MemoraStore.getUser().id,
            updatedAt: new Date().toISOString(),
          })),
        ],
        createdAt: new Date().toISOString(),
      }));
    }

    const newAlbum = MemoraStore.createAlbum({
      title: title.trim(),
      description: (themeMode === 'ai' && customAITheme) ? customAITheme.themeDescription : description.trim(),
      type,
      theme,
      coverColor,
      invitedEmails,
      initialPages,
      defaultPaper,
    });

    onAlbumCreated(newAlbum);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-8 shadow-2xl text-[#2b2118] transition-all max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                s <= step ? 'bg-[#e07a5f]' : 'bg-[#e8dfd1]'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: Album Name */}
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">Step 1 of 4</span>
              <h2 className="font-serif text-2xl font-bold mt-1 text-[#2b2118]">Name Your Scrapbook</h2>
              <p className="text-xs text-[#8c7b6f] mt-1">
                Give your memory album a meaningful name that captures your story.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5a483c] mb-1.5">Album Title *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Our Summer Memories, Japan Trip 2026..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#e8dfd1] px-4 py-3 text-sm text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f] shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5a483c] mb-1.5">Short Note or Subtitle (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. A collection of days we never want to forget."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#e8dfd1] px-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                disabled={!title.trim()}
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-3 text-xs font-bold text-white hover:bg-black transition-all disabled:opacity-40"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Album Type */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">Step 2 of 4</span>
              <h2 className="font-serif text-2xl font-bold mt-1 text-[#2b2118]">Choose Album Type</h2>
              <p className="text-xs text-[#8c7b6f] mt-1">
                Every scrapbook is strictly private. Choose who can create together.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option A: Two-Person */}
              <div
                onClick={() => setType('two-person')}
                className={`cursor-pointer rounded-2xl border-2 p-5 transition-all flex flex-col justify-between ${
                  type === 'two-person'
                    ? 'border-[#e07a5f] bg-[#e07a5f]/10 shadow-md'
                    : 'border-[#e8dfd1] bg-white hover:border-[#d5c7b5]'
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#e07a5f]/15 text-[#e07a5f] flex items-center justify-center mb-3">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-[#2b2118]">Private Two-Person</h3>
                  <p className="text-xs text-[#8c7b6f] mt-1 leading-relaxed">
                    Exclusively for you and one partner or best friend. Max 2 collaborators.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#e8dfd1] flex items-center gap-1.5 text-[11px] font-semibold text-[#e07a5f]">
                  <Check className="w-3.5 h-3.5" />
                  <span>Couples & Best Friends</span>
                </div>
              </div>

              {/* Option B: Group */}
              <div
                onClick={() => setType('group')}
                className={`cursor-pointer rounded-2xl border-2 p-5 transition-all flex flex-col justify-between ${
                  type === 'group'
                    ? 'border-[#2a9d8f] bg-[#2a9d8f]/10 shadow-md'
                    : 'border-[#e8dfd1] bg-white hover:border-[#d5c7b5]'
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#2a9d8f]/15 text-[#2a9d8f] flex items-center justify-center mb-3">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-[#2b2118]">Private Group Album</h3>
                  <p className="text-xs text-[#8c7b6f] mt-1 leading-relaxed">
                    Collaborate with a circle of close friends, a family group, or travel buddies.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#e8dfd1] flex items-center gap-1.5 text-[11px] font-semibold text-[#2a9d8f]">
                  <Check className="w-3.5 h-3.5" />
                  <span>Trips, Families, Squads</span>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-2.5 text-xs font-bold text-white hover:bg-black transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Choose or Generate Theme */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">Step 3 of 4</span>
              <h2 className="font-serif text-2xl font-bold mt-1 text-[#2b2118]">Choose a Scrapbook Theme</h2>
              <p className="text-xs text-[#8c7b6f] mt-0.5">
                Sets the paper texture, cover palette, and artistic styling across all pages.
              </p>
            </div>

            {/* Mode Switcher: AI Custom Theme vs Presets */}
            <div className="flex rounded-2xl bg-[#ebdccc]/50 p-1 border border-[#e8dfd1]">
              <button
                type="button"
                onClick={() => setThemeMode('presets')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  themeMode === 'presets'
                    ? 'bg-white text-[#2b2118] shadow-sm'
                    : 'text-[#8c7b6f] hover:text-[#2b2118]'
                }`}
              >
                Preset Themes (10)
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('ai')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  themeMode === 'ai'
                    ? 'bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white shadow-sm'
                    : 'text-[#e07a5f] hover:text-[#cf6a4f]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>✨ AI Theme Studio (Gemini)</span>
              </button>
            </div>

            {/* AI THEME GENERATOR MODE */}
            {themeMode === 'ai' && (
              <div className="p-4 rounded-2xl bg-white border border-[#e07a5f]/40 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#e07a5f] flex items-center gap-1.5 uppercase tracking-wider">
                    <Wand2 className="w-4 h-4" />
                    <span>Gemini AI Theme Composer</span>
                  </span>
                  <span className="text-[10px] text-stone-500 font-mono">Whole-Album Styling</span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5a483c] mb-1">
                    Describe your album concept or vibe:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aiThemePrompt}
                      onChange={(e) => setAiThemePrompt(e.target.value)}
                      placeholder={`e.g. ${title ? `${title} aesthetic` : 'Spring in Japan with cherry blossoms, matcha & bamboo'}`}
                      className="flex-1 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3.5 py-2 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                    />
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={handleGenerateAITheme}
                      className="px-4 py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow flex items-center gap-1.5 shrink-0 disabled:opacity-40"
                    >
                      {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      <span>{aiLoading ? 'Composing...' : 'Generate Theme'}</span>
                    </button>
                  </div>
                </div>

                {/* Generated Result Preview Card */}
                {customAITheme ? (
                  <div className="p-4 rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded-lg shadow-sm border border-black/10"
                          style={{ backgroundColor: customAITheme.coverColor }}
                        />
                        <h4 className="font-serif font-bold text-sm text-[#2b2118]">{customAITheme.themeName}</h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Theme Active
                      </span>
                    </div>

                    <p className="text-xs text-[#6e5d50] leading-relaxed">
                      {customAITheme.themeDescription}
                    </p>

                    <div className="flex flex-wrap gap-2 text-[10px]">
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[#2b2118]">
                        📄 Paper: <strong>{customAITheme.defaultPaper}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[#2b2118]">
                        📖 <strong>{customAITheme.starterPages.length}</strong> Themed Pages Included
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#e8dfd1] text-[#2b2118]">
                        🎨 Palette: <span className="font-mono">{customAITheme.coverColor}</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#f5ede0]/60 text-[11px] text-[#8c7b6f] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#e07a5f] shrink-0" />
                    <span>
                      Gemini will generate a custom color palette, matching paper texture, and themed starter spreads across your entire scrapbook!
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* PRESET THEMES LIST */}
            {themeMode === 'presets' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {THEMES.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`cursor-pointer rounded-2xl border-2 p-3 transition-all ${
                      theme === t.id
                        ? 'border-[#2b2118] bg-white shadow-md'
                        : 'border-[#e8dfd1] bg-white/70 hover:border-[#d5c7b5]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: t.color }}
                      />
                      {theme === t.id && <Check className="w-3.5 h-3.5 text-[#2b2118]" />}
                    </div>
                    <h4 className="font-bold text-xs text-[#2b2118]">{t.name}</h4>
                    <p className="text-[10px] text-[#8c7b6f] mt-0.5 line-clamp-1">{t.desc}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-2.5 text-xs font-bold text-white hover:bg-black transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Invite Members & Finalize */}
        {step === 4 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]">Step 4 of 4</span>
              <h2 className="font-serif text-2xl font-bold mt-1 text-[#2b2118]">Invite Your People</h2>
              <p className="text-xs text-[#8c7b6f] mt-1">
                {type === 'two-person'
                  ? 'Invite your partner or friend by email (or share the invite link after creating).'
                  : 'Invite group members now or send them the invite code once created.'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="friend@example.com"
                  value={invitedEmail}
                  onChange={(e) => setInvitedEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEmail())}
                  className="flex-1 rounded-2xl bg-white border border-[#e8dfd1] px-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
                <button
                  type="button"
                  onClick={handleAddEmail}
                  className="rounded-2xl bg-[#ebdccc] hover:bg-[#e0cbba] px-4 py-2.5 text-xs font-bold text-[#2b2118] transition-colors"
                >
                  Add
                </button>
              </div>

              {invitedEmails.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {invitedEmails.map((email, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs text-[#2b2118]"
                    >
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEmail(idx)}
                        className="text-[#8c7b6f] hover:text-red-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl bg-[#ebdccc]/40 p-4 border border-[#e8dfd1]/80 text-xs text-[#6e5d50] space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[#2b2118]">
                  <Sparkles className="w-3.5 h-3.5 text-[#e07a5f]" />
                  <span>
                    {themeMode === 'ai' && customAITheme
                      ? `AI Theme Ready: ${customAITheme.themeName}`
                      : 'Private Access Assurance'}
                  </span>
                </div>
                <p>
                  {themeMode === 'ai' && customAITheme
                    ? `Your album will be initialized with a custom ${customAITheme.coverColor} palette and ${customAITheme.starterPages.length} themed spreads!`
                    : 'A unique code will be assigned to this album. Only authenticated members can view or edit pages.'}
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] px-7 py-3 text-xs font-bold text-white transition-all shadow-md"
              >
                <BookOpen className="w-4 h-4" />
                <span>Create Scrapbook</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
