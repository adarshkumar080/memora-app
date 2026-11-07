import React, { useState } from 'react';
import { Sparkles, Wand2, X, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { AIPageGenerator } from '@/lib/ai-page-generator';
import { MemoraStore, PageElement, Page } from '@/lib/memora-store';

interface AIPageGeneratorModalProps {
  albumId: string;
  currentPageId: string;
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (action: 'replace' | 'new', generatedData: { title: string; background: Page['background']; elements: PageElement[] }) => void;
}

const INSPIRING_PROMPTS = [
  'A cozy autumn coffee date in Paris with warm polaroid photos, handwritten notes, and fallen leaves',
  'Golden hour beach roadtrip with friends, sea shells, palm trees, and ocean sunsets',
  'Our romantic candlelit anniversary dinner with roses, champagne glasses, and love letters',
  'Late night college dorm pizza party with polaroids, laughter, and neon lights',
  'Wanderlust weekend walking through cobblestone alleyways and flower markets',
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

  const handleGenerate = async (action: 'replace' | 'new') => {
    if (!prompt.trim()) return;

    setLoading(true);
    setLoadingStep(1);

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 450);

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
    } catch (err) {
      clearInterval(stepInterval);
      setLoading(false);
      console.error('AI generation error:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-8 shadow-2xl text-[#2b2118] transition-all">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors disabled:opacity-40"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] text-white shadow-lg mb-3">
            <Wand2 className="w-7 h-7 animate-pulse" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#2b2118] flex items-center justify-center gap-2">
            <span>AI Scrapbook Studio</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Gemini 3.5 Flash
            </span>
          </h2>
          <p className="text-xs text-[#8c7b6f] mt-1 max-w-md mx-auto">
            Describe the memory, mood, or day you want to capture. The AI will compose paper textures, polaroid layouts, handwritten notes, and stickers.
          </p>
        </div>

        {/* Loading Overlay State */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-[#e07a5f]/30 border-t-[#e07a5f] animate-spin" />
            <div className="text-center">
              <p className="font-serif font-bold text-base text-[#2b2118]">
                {loadingStep === 1 && 'Selecting authentic paper texture & theme...'}
                {loadingStep === 2 && 'Curating polaroid photos & memories...'}
                {loadingStep >= 3 && 'Handwriting story notes & placing stickers...'}
              </p>
              <p className="text-xs text-[#8c7b6f] mt-1">Composing organic scrapbook spread...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Prompt Textarea */}
            <div>
              <label className="block text-xs font-semibold text-[#5a483c] mb-1.5 flex items-center justify-between">
                <span>Memory Prompt</span>
                <span className="text-[10px] text-[#8c7b6f]">Natural Language</span>
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. A cozy autumn coffee date in Paris with warm polaroid photos, handwritten notes, fallen leaves, and dried coffee cup rings..."
                className="w-full rounded-2xl bg-white border border-[#e8dfd1] p-4 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f] shadow-inner resize-none leading-relaxed"
              />
            </div>

            {/* Quick Suggestions */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8c7b6f] mb-2">
                Need inspiration? Tap an idea:
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {INSPIRING_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(p)}
                    className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#e07a5f]/10 text-[#5a483c] transition-colors leading-tight line-clamp-1"
                  >
                    &ldquo;{p.slice(0, 50)}...&rdquo;
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#e8dfd1] flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                disabled={!prompt.trim()}
                onClick={() => handleGenerate('replace')}
                className="w-full sm:flex-1 py-3 rounded-2xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <Wand2 className="w-4 h-4 text-[#e07a5f]" />
                <span>Apply to Current Page</span>
              </button>

              <button
                type="button"
                disabled={!prompt.trim()}
                onClick={() => handleGenerate('new')}
                className="w-full sm:flex-1 py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <Sparkles className="w-4 h-4" />
                <span>Add as New Page</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
