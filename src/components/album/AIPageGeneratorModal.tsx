import React, { useState } from 'react';
import { Sparkles, Wand2, X, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { AIPageGenerator, CustomThemeStyle } from '@/lib/ai-page-generator';
import { MemoraStore, PageElement, Page } from '@/lib/memora-store';

interface AIPageGeneratorModalProps {
  albumId: string;
  currentPageId: string;
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (
    action: 'replace' | 'new' | 'theme-all',
    generatedData: {
      title: string;
      background: Page['background'];
      customTheme: CustomThemeStyle;
      elements: PageElement[];
    }
  ) => void;
}

const INSPIRING_PROMPTS = [
  'Rainy midnight walk through Tokyo alleys with glowing neon reflections and ramen steam',
  'Glass cabin under emerald northern lights surrounded by snowy pine mountains',
  'Kyoto cherry blossom garden at dawn with handwritten notes and matcha tea',
  'Golden hour beach roadtrip with turquoise ocean waves, shells, and polaroids',
  'Velvet starry desert night camp with glowing constellations and campfire stories',
  'Twilight lavender meadow picnic with vintage vinyl records and warm sunshine',
];

export function AIPageGeneratorModal({
  albumId,
  currentPageId,
  isOpen,
  onClose,
  onGenerated,
}: AIPageGeneratorModalProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  if (!isOpen) return null;

  const currentUser = MemoraStore.getUser();

  const handleGenerate = async (action: 'replace' | 'new' | 'theme-all') => {
    if (!prompt.trim()) return;

    setLoading(true);
    setLoadingStep(1);

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 550);

    try {
      const generated = await AIPageGenerator.generatePageAsync(
        albumId,
        currentPageId,
        { prompt: prompt.trim() },
        currentUser.id
      );

      clearInterval(stepInterval);
      setLoading(false);
      onGenerated(action, generated);
      onClose();
    } catch {
      clearInterval(stepInterval);
      setLoading(false);
      toast.error('Unable to compose page right now. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-7 sm:p-8 shadow-2xl text-[#2b2118] transition-all">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors disabled:opacity-40 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] text-white shadow-lg mb-3">
            <Wand2 className="w-7 h-7 animate-pulse" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#2b2118] flex items-center justify-center gap-2">
            <span>Studio Scene &amp; Page Magic</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e07a5f] animate-pulse" />
              Studio Composer
            </span>
          </h2>
          <p className="text-xs text-[#8c7b6f] mt-1 max-w-md mx-auto">
            Imagine any scenery, atmosphere, or memory. We&apos;ll paint a matching horizon backdrop, palette, polaroids, handwritten notes, and stickers.
          </p>
        </div>

        {/* Loading Overlay State */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-[#e07a5f]/30 border-t-[#e07a5f] animate-spin" />
            <div className="text-center">
              <p className="font-serif font-bold text-base text-[#2b2118]">
                {loadingStep === 1 && 'Imagining sky gradients & scenery backdrop...'}
                {loadingStep === 2 && 'Curating polaroids & matching typography...'}
                {loadingStep >= 3 && 'Composing keepsake notes & charms...'}
              </p>
              <p className="text-xs text-[#8c7b6f] mt-1">Crafting your custom scrapbook spread...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Prompt Textarea */}
            <div>
              <label className="block text-xs font-semibold text-[#5a483c] mb-1.5 flex items-center justify-between">
                <span>Describe Your Scenery or Memory</span>
                <span className="text-[10px] text-[#8c7b6f]">Any Place, Weather, or Vibe</span>
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Snowy pine cabin under emerald northern lights with hot cocoa and warm candlelight..."
                className="w-full rounded-2xl bg-white border border-[#e8dfd1] p-4 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f] shadow-inner resize-none leading-relaxed"
              />
            </div>

            {/* Quick Suggestions */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8c7b6f] mb-2">
                Need inspiration? Tap a scene:
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {INSPIRING_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(p)}
                    className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#e07a5f]/10 text-[#5a483c] transition-colors leading-tight line-clamp-1 cursor-pointer"
                  >
                    &ldquo;{p.slice(0, 52)}...&rdquo;
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#e8dfd1] space-y-2">
              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  disabled={!prompt.trim()}
                  onClick={() => handleGenerate('replace')}
                  className="w-full sm:flex-1 py-3 rounded-2xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-[#e07a5f]" />
                  <span>Style Current Page</span>
                </button>

                <button
                  type="button"
                  disabled={!prompt.trim()}
                  onClick={() => handleGenerate('new')}
                  className="w-full sm:flex-1 py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create New Page</span>
                </button>
              </div>

              <button
                type="button"
                disabled={!prompt.trim()}
                onClick={() => handleGenerate('theme-all')}
                className="w-full py-2.5 rounded-2xl border border-[#e8dfd1] bg-white hover:bg-[#ebdccc]/50 text-[#2b2118] text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#2a9d8f]" />
                <span>Apply Scenery Theme Across Entire Album</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
