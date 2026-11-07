import React, { useState, useRef, useEffect } from 'react';
import {
  Album,
  Page,
  PageElement,
  MemoraStore,
  ElementKind,
} from '@/lib/memora-store';
import {
  Type,
  Image as ImageIcon,
  Square,
  Smile,
  Brush,
  Palette,
  Undo2,
  Redo2,
  BookOpen,
  Share2,
  MessageCircle,
  Plus,
  Trash2,
  Copy,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  RotateCw,
  CloudCheck,
  ChevronLeft,
  Upload,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { DrawingCanvas } from './DrawingCanvas';
import { AlbumChat } from './AlbumChat';
import { AlbumShareModal } from './AlbumShareModal';
import { AIPageGeneratorModal } from './AIPageGeneratorModal';
import { PricingModal } from '@/components/pricing/PricingModal';
import { ALL_STICKERS, StickerItem } from '@/lib/memora-store';

interface ScrapbookEditorProps {
  album: Album;
  initialPageIndex?: number;
  onBackToDashboard: () => void;
  onOpenFlipbook: () => void;
}

const STICKER_LIBRARY = [
  '❤️', '⭐', '✨', '🌸', '☀️', '📷', '✈️', '🌴', '🎵', '🎉',
  '😊', '🍦', '☕', '🎈', '🎂', '💌', '🌈', '💎', '👑', '🦋',
  '🌹', '🏖️', '🕶️', '📖', '🍕', '🍓', '🌿', '🍂', '🍁', '🌙'
];

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80',
];

const BACKGROUND_OPTIONS: { id: Page['background']; name: string; class: string }[] = [
  { id: 'paper-cream', name: 'Cream Parchment', class: 'paper-cream' },
  { id: 'paper-grid', name: 'Notebook Grid', class: 'paper-grid' },
  { id: 'paper-kraft', name: 'Vintage Kraft', class: 'paper-kraft' },
  { id: 'paper-lines', name: 'Lined Journal', class: 'paper-lines' },
  { id: 'paper-dots', name: 'Bullet Dots', class: 'paper-dots' },
  { id: 'paper-dark', name: 'Dark Leather', class: 'paper-dark' },
];

export function ScrapbookEditor({
  album: initialAlbum,
  initialPageIndex = 0,
  onBackToDashboard,
  onOpenFlipbook,
}: ScrapbookEditorProps) {
  const [album, setAlbum] = useState<Album>(initialAlbum);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(initialPageIndex);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'text' | 'photo' | 'shapes' | 'stickers' | 'background' | null>('text');
  const [isDrawingOpen, setIsDrawingOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const handleAddNewPage = (bg?: Page['background']) => {
    const check = MemoraStore.checkCanAddPage(album.id);
    if (!check.allowed) {
      alert(check.reason);
      setIsPricingOpen(true);
      return;
    }
    const newPage = MemoraStore.addPage(album.id, bg);
    if (newPage) {
      setCurrentPageIndex(album.pages.length);
      notifySave();
    }
  };

  const handleAIGenerated = (
    action: 'replace' | 'new',
    data: { title: string; background: Page['background']; elements: PageElement[] }
  ) => {
    if (action === 'replace' && currentPage) {
      currentPage.title = data.title;
      currentPage.background = data.background;
      currentPage.elements = data.elements;
      notifySave();
    } else {
      const check = MemoraStore.checkCanAddPage(album.id);
      if (!check.allowed) {
        alert(check.reason);
        setIsPricingOpen(true);
        return;
      }
      const newPage = MemoraStore.addPage(album.id, data.background);
      if (newPage) {
        newPage.title = data.title;
        newPage.elements = data.elements.map((el) => ({ ...el, pageId: newPage.id }));
        setCurrentPageIndex(album.pages.length);
        notifySave();
      }
    }
  };

  // Synchronize store updates
  useEffect(() => {
    const unsubscribe = MemoraStore.subscribe(() => {
      const refreshed = MemoraStore.getAlbumById(album.id);
      if (refreshed) {
        setAlbum(refreshed);
      }
    });
    return unsubscribe;
  }, [album.id]);

  const currentPage: Page | undefined = album.pages[currentPageIndex] || album.pages[0];
  const selectedElement = currentPage?.elements.find((el) => el.id === selectedElementId);

  const notifySave = () => {
    setSaveStatus('saving');
    setTimeout(() => setSaveStatus('saved'), 350);
  };

  // Add Elements
  const handleAddText = (type: 'heading' | 'note' | 'body') => {
    if (!currentPage) return;
    const styles: Record<string, Partial<PageElement['style']>> = {
      heading: { fontFamily: 'Playfair Display', fontSize: 32, fontWeight: '700', color: '#2b2118', textAlign: 'center' },
      note: { fontFamily: 'Caveat', fontSize: 24, fontWeight: '600', color: '#5c4033', textAlign: 'left' },
      body: { fontFamily: 'Space Grotesk', fontSize: 16, fontWeight: '400', color: '#3d2b1f', textAlign: 'left' },
    };

    const contents: Record<string, string> = {
      heading: 'A Beautiful Memory',
      note: 'Write your handwritten memory note here...',
      body: 'Add your story, caption, or thoughts about this day.',
    };

    MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'text',
      content: contents[type]!,
      x: 20,
      y: 30,
      w: 60,
      h: 15,
      rotation: type === 'note' ? -2 : 0,
      z: (currentPage.elements.length || 0) + 1,
      style: styles[type],
    });
    notifySave();
  };

  const handleAddSticker = (emoji: string) => {
    if (!currentPage) return;
    MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'sticker',
      content: emoji,
      x: 40,
      y: 40,
      w: 14,
      h: 12,
      rotation: Math.floor(Math.random() * 20) - 10,
      z: (currentPage.elements.length || 0) + 1,
    });
    notifySave();
  };

  const handleAddPhoto = (url: string) => {
    if (!currentPage) return;
    MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'photo',
      content: url,
      x: 15,
      y: 20,
      w: 55,
      h: 45,
      rotation: Math.floor(Math.random() * 8) - 4,
      z: (currentPage.elements.length || 0) + 1,
      style: { frame: 'polaroid', shadow: true },
    });
    notifySave();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        handleAddPhoto(dataUrl);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddDrawing = (dataUrl: string) => {
    if (!currentPage) return;
    MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'drawing',
      content: dataUrl,
      x: 10,
      y: 10,
      w: 80,
      h: 60,
      rotation: 0,
      z: (currentPage.elements.length || 0) + 1,
    });
    setIsDrawingOpen(false);
    notifySave();
  };

  // Dragging & Moving Element
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, elementId: string) => {
    e.stopPropagation();
    setSelectedElementId(elementId);

    const container = canvasContainerRef.current;
    if (!container || !currentPage) return;

    const el = currentPage.elements.find((item) => item.id === elementId);
    if (!el || el.isLocked) return;

    const rect = container.getBoundingClientRect();
    const startClientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    const startClientY = 'touches' in e ? e.touches[0]!.clientY : e.clientY;
    const startElX = el.x;
    const startElY = el.y;

    const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in moveEvent ? moveEvent.touches[0]!.clientX : moveEvent.clientX;
      const clientY = 'touches' in moveEvent ? moveEvent.touches[0]!.clientY : moveEvent.clientY;

      const deltaX = ((clientX - startClientX) / rect.width) * 100;
      const deltaY = ((clientY - startClientY) / rect.height) * 100;

      const newX = Math.max(0, Math.min(85, startElX + deltaX));
      const newY = Math.max(0, Math.min(85, startElY + deltaY));

      MemoraStore.updateElement(album.id, currentPage.id, elementId, {
        x: Math.round(newX * 10) / 10,
        y: Math.round(newY * 10) / 10,
      });
    };

    const handleEnd = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
      notifySave();
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
  };

  // Actions on Selected Element
  const handleRotate = () => {
    if (!selectedElement || !currentPage) return;
    const nextRot = (selectedElement.rotation + 15) % 360;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { rotation: nextRot });
    notifySave();
  };

  const handleDuplicate = () => {
    if (!selectedElement || !currentPage) return;
    MemoraStore.addElement(album.id, currentPage.id, {
      ...selectedElement,
      x: Math.min(selectedElement.x + 4, 85),
      y: Math.min(selectedElement.y + 4, 85),
      z: (currentPage.elements.length || 0) + 1,
    });
    notifySave();
  };

  const handleDelete = () => {
    if (!selectedElement || !currentPage) return;
    MemoraStore.deleteElement(album.id, currentPage.id, selectedElement.id);
    setSelectedElementId(null);
    notifySave();
  };

  const handleToggleLock = () => {
    if (!selectedElement || !currentPage) return;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      isLocked: !selectedElement.isLocked,
    });
    notifySave();
  };

  const handleBringForward = () => {
    if (!selectedElement || !currentPage) return;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      z: selectedElement.z + 1,
    });
    notifySave();
  };

  const handleSendBackward = () => {
    if (!selectedElement || !currentPage) return;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      z: Math.max(1, selectedElement.z - 1),
    });
    notifySave();
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#f4ece1] text-[#2b2118] overflow-hidden select-none font-sans">
      
      {/* 1. TOP HEADER / APP BAR */}
      <header className="h-14 bg-[#faf7f2] border-b border-[#e8dfd1] px-4 flex items-center justify-between shrink-0 shadow-sm z-30">
        
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 rounded-xl border border-[#e8dfd1] hover:bg-[#ebdccc] text-[#2b2118] transition-colors"
            title="Back to Albums"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif font-bold text-base text-[#2b2118] truncate max-w-xs sm:max-w-md">
                {album.title}
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e07a5f]/15 text-[#e07a5f] border border-[#e07a5f]/25">
                {album.type === 'two-person' ? '2-Person' : 'Group'}
              </span>
            </div>
            <p className="text-[10px] text-[#8c7b6f] flex items-center gap-1.5">
              <span>Page {currentPageIndex + 1} of {album.pages.length}</span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CloudCheck className="w-3 h-3" />
                {saveStatus === 'saved' ? 'Saved to Cloud' : 'Syncing...'}
              </span>
            </p>
          </div>
        </div>

        {/* Right: Presence & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Member Presence Avatars */}
          <div className="hidden sm:flex items-center -space-x-1.5 pr-2 border-r border-[#e8dfd1]">
            {album.members.map((m) => (
              <div
                key={m.userId}
                className="w-7 h-7 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-[10px] font-bold text-white uppercase"
                style={{ backgroundColor: m.color || '#e07a5f' }}
                title={`${m.displayName} (${m.isOnline ? 'Active' : 'Offline'})`}
              >
                {m.displayName[0]}
              </div>
            ))}
          </div>

          {/* AI Magic Button */}
          <button
            onClick={() => setIsAIOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white text-xs font-bold hover:brightness-110 transition-all shadow-md cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">AI Magic</span>
          </button>

          {/* Flipbook Preview Button */}
          <button
            onClick={onOpenFlipbook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#e07a5f]" />
            <span className="hidden sm:inline">Flipbook Mode</span>
          </button>

          {/* Share Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5 text-[#2a9d8f]" />
            <span className="hidden sm:inline">Invite</span>
          </button>

          {/* Album Chat Button */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`p-2 rounded-xl border transition-colors relative ${
              isChatOpen
                ? 'bg-[#e07a5f] text-white border-[#e07a5f]'
                : 'bg-white border-[#e8dfd1] text-[#2b2118] hover:bg-[#ebdccc]'
            }`}
            title="Album Chat"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
          </button>
        </div>

      </header>

      {/* 2. MAIN BODY (LEFT TOOLBAR + CENTER CANVAS + RIGHT INSPECTOR) */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT TOOLBAR ICONS */}
        <div className="w-16 bg-[#faf7f2] border-r border-[#e8dfd1] flex flex-col items-center py-3 gap-2 shrink-0 z-20">
          {/* AI Magic Launcher */}
          <button
            onClick={() => setIsAIOpen(true)}
            className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-white bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] shadow-md hover:scale-105 transition-all mb-1 cursor-pointer"
            title="Generate Page with AI"
          >
            <Wand2 className="w-4 h-4 animate-pulse" />
            <span className="text-[9px] font-bold">AI Page</span>
          </button>

          {[
            { id: 'text', label: 'Text', icon: Type },
            { id: 'photo', label: 'Photos', icon: ImageIcon },
            { id: 'stickers', label: 'Stickers', icon: Smile },
            { id: 'background', label: 'Paper', icon: Palette },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(isActive ? null : (item.id as any))}
                className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                  isActive
                    ? 'bg-[#2b2118] text-white shadow-md'
                    : 'text-[#8c7b6f] hover:bg-[#ebdccc] hover:text-[#2b2118]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[9px] font-semibold">{item.label}</span>
              </button>
            );
          })}

          {/* Freehand Draw Launcher */}
          <button
            onClick={() => setIsDrawingOpen(true)}
            className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[#8c7b6f] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-colors"
          >
            <Brush className="w-4 h-4" />
            <span className="text-[9px] font-semibold">Draw</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* LEFT FLYOUT DRAWER (when a tab is selected) */}
        {activeTab && (
          <div className="w-64 bg-[#faf7f2] border-r border-[#e8dfd1] p-4 flex flex-col overflow-y-auto shrink-0 z-10 shadow-lg animate-in slide-in-from-left duration-200">
            
            {/* TEXT DRAWER */}
            {activeTab === 'text' && (
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Add Text</h3>
                <button
                  onClick={() => handleAddText('heading')}
                  className="w-full p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm group"
                >
                  <span className="font-serif font-bold text-lg text-[#2b2118] group-hover:text-[#e07a5f]">Headline</span>
                  <p className="text-[10px] text-[#8c7b6f]">Playfair Display</p>
                </button>
                <button
                  onClick={() => handleAddText('note')}
                  className="w-full p-3 rounded-2xl bg-[#fff9eb] border border-[#f0e3c5] hover:border-[#e07a5f] text-center transition-all shadow-sm group"
                >
                  <span className="font-hand font-bold text-xl text-[#6b4e28] group-hover:text-[#e07a5f]">Handwritten Note</span>
                  <p className="text-[10px] text-[#8c7b6f]">Caveat Script</p>
                </button>
                <button
                  onClick={() => handleAddText('body')}
                  className="w-full p-2.5 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm"
                >
                  <span className="text-xs text-[#2b2118]">Body caption text</span>
                </button>
              </div>
            )}

            {/* PHOTOS DRAWER */}
            {activeTab === 'photo' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Photos</h3>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e07a5f] hover:underline"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                  </button>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 rounded-2xl border-2 border-dashed border-[#e07a5f]/40 bg-[#e07a5f]/5 hover:bg-[#e07a5f]/10 text-[#e07a5f] flex flex-col items-center justify-center gap-1 transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-xs font-bold">Upload from Device</span>
                  <span className="text-[10px] text-[#8c7b6f]">PNG, JPG, WebP</span>
                </button>

                <div>
                  <p className="text-[11px] font-semibold text-[#8c7b6f] mb-2">Sample Memories</p>
                  <div className="grid grid-cols-2 gap-2">
                    {SAMPLE_PHOTOS.map((url, i) => (
                      <div
                        key={i}
                        onClick={() => handleAddPhoto(url)}
                        className="cursor-pointer rounded-xl overflow-hidden border border-[#e8dfd1] hover:scale-105 transition-transform aspect-[4/3]"
                      >
                        <img src={url} alt="Sample" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STICKERS DRAWER */}
            {activeTab === 'stickers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Sticker Pack</h3>
                  <span className="text-[10px] text-[#e07a5f] font-bold">
                    {MemoraStore.getUser().plan.toUpperCase()} Access
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {ALL_STICKERS.map((stk, idx) => {
                    const isAllowed = MemoraStore.canUseSticker(stk);
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          if (isAllowed) {
                            handleAddSticker(stk.emoji);
                          } else {
                            alert(`The ${stk.label} sticker (${stk.emoji}) requires ${stk.minPlan.toUpperCase()} plan!`);
                            setIsPricingOpen(true);
                          }
                        }}
                        className={`h-11 rounded-xl border transition-all text-2xl flex items-center justify-center relative cursor-pointer ${
                          isAllowed
                            ? 'bg-white border-[#e8dfd1] hover:bg-[#ebdccc] hover:scale-125'
                            : 'bg-stone-100/80 border-dashed border-stone-300 opacity-60 hover:opacity-100'
                        }`}
                        title={isAllowed ? stk.label : `Requires ${stk.minPlan.toUpperCase()}`}
                      >
                        <span>{stk.emoji}</span>
                        {!isAllowed && (
                          <Lock className="w-3 h-3 absolute top-1 right-1 text-stone-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PAPER BACKGROUND DRAWER */}
            {activeTab === 'background' && (
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Page Paper</h3>
                <div className="space-y-2">
                  {BACKGROUND_OPTIONS.map((bg) => (
                    <div key={bg.id} className="space-y-1">
                      <button
                        onClick={() => {
                          if (currentPage) {
                            MemoraStore.updatePageBackground(album.id, currentPage.id, bg.id);
                            notifySave();
                          }
                        }}
                        className={`w-full p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          currentPage?.background === bg.id
                            ? 'border-[#2b2118] bg-white shadow-md font-bold'
                            : 'border-[#e8dfd1] bg-white/70 hover:border-[#b0a094]'
                        }`}
                      >
                        <span className="text-xs text-[#2b2118]">{bg.name}</span>
                        <span className={`w-5 h-5 rounded-lg border border-black/10 ${bg.class}`} />
                      </button>

                      {currentPage?.background === bg.id && (
                        <button
                          onClick={() => {
                            MemoraStore.applyThemeToAlbum(album.id, {
                              background: bg.id,
                              applyToAllPages: true,
                            });
                            notifySave();
                            alert(`Applied ${bg.name} texture to all ${album.pages.length} pages in this album!`);
                          }}
                          className="w-full text-center text-[10px] font-bold text-[#e07a5f] hover:underline py-1"
                        >
                          &bull; Apply to ALL {album.pages.length} pages &bull;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* CENTER SCRAPBOOK CANVAS */}
        <div
          onClick={() => setSelectedElementId(null)}
          className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 relative bg-[#ece3d5]"
        >
          {/* Scrapbook Sheet / Page Frame */}
          <div
            ref={canvasContainerRef}
            className={`relative w-full max-w-2xl aspect-[3/4] sm:aspect-[4/3] rounded-2xl border border-[#d8ccbb] shadow-2xl transition-all overflow-hidden ${
              currentPage?.background || 'paper-cream'
            }`}
          >
            {/* Top washi tape decoration */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 washi-tape opacity-75 z-10 pointer-events-none" />

            {/* Page Title & Number Pill */}
            <div className="absolute top-3 left-4 text-[10px] font-mono text-[#a09084] z-10 pointer-events-none select-none">
              {currentPage?.title || `Page ${currentPageIndex + 1}`}
            </div>

            {/* Elements Layer */}
            {currentPage?.elements.map((el) => {
              const isSelected = el.id === selectedElementId;
              return (
                <div
                  key={el.id}
                  onMouseDown={(e) => handleDragStart(e, el.id)}
                  onTouchStart={(e) => handleDragStart(e, el.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedElementId(el.id);
                  }}
                  className={`absolute cursor-move select-none transition-shadow ${
                    isSelected
                      ? 'ring-2 ring-[#e07a5f] ring-offset-2 ring-offset-transparent shadow-xl'
                      : 'hover:ring-1 hover:ring-black/20'
                  }`}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    width: `${el.w}%`,
                    transform: `rotate(${el.rotation}deg)`,
                    zIndex: el.z,
                    opacity: el.style?.opacity ?? 1,
                  }}
                >
                  {/* TEXT ELEMENT */}
                  {el.kind === 'text' && (
                    <div
                      contentEditable={isSelected && !el.isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        const newText = e.currentTarget.innerText;
                        MemoraStore.updateElement(album.id, currentPage.id, el.id, { content: newText });
                        notifySave();
                      }}
                      style={{
                        fontFamily: el.style?.fontFamily || 'Playfair Display',
                        fontSize: `${el.style?.fontSize || 20}px`,
                        fontWeight: el.style?.fontWeight || 'normal',
                        fontStyle: el.style?.fontStyle || 'normal',
                        textAlign: el.style?.textAlign || 'left',
                        color: el.style?.color || '#2b2118',
                      }}
                      className="leading-snug p-1 outline-none min-h-[1.5em]"
                    >
                      {el.content}
                    </div>
                  )}

                  {/* PHOTO ELEMENT */}
                  {el.kind === 'photo' && (
                    <div
                      className={`overflow-hidden ${
                        el.style?.frame === 'polaroid'
                          ? 'bg-white p-2 pb-6 shadow-md rounded-sm border border-stone-200'
                          : 'rounded-xl shadow'
                      }`}
                    >
                      {el.style?.frame === 'polaroid' && (
                        <div className="w-12 h-3 mx-auto -mt-3.5 mb-1 washi-tape opacity-85" />
                      )}
                      <img
                        src={el.content}
                        alt="Memory"
                        className="w-full h-auto object-cover rounded-sm aspect-[4/3] pointer-events-none"
                      />
                    </div>
                  )}

                  {/* STICKER ELEMENT */}
                  {el.kind === 'sticker' && (
                    <div className="text-3xl sm:text-5xl filter drop-shadow">
                      {el.content}
                    </div>
                  )}

                  {/* DRAWING ELEMENT */}
                  {el.kind === 'drawing' && (
                    <img
                      src={el.content}
                      alt="Drawing"
                      className="w-full h-auto filter drop-shadow pointer-events-none"
                    />
                  )}
                </div>
              );
            })}

            {/* Empty Canvas Notice */}
            {(!currentPage?.elements || currentPage.elements.length === 0) && (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]">
                <Sparkles className="w-8 h-8 text-[#e07a5f]/40 mb-2" />
                <p className="font-serif font-bold text-sm text-[#2b2118]">Start this page</p>
                <p className="text-xs text-[#8c7b6f] mt-1">
                  Use the left toolbar to place text, photos, stickers, and sketches.
                </p>
              </div>
            )}
          </div>

          {/* FLOATING ACTION TOOLBAR FOR SELECTED ELEMENT */}
          {selectedElement && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#2b2118] text-white px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-1.5 z-40 border border-white/20 animate-in fade-in zoom-in-95 duration-150">
              <button
                onClick={handleRotate}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                title="Rotate 15°"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDuplicate}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                title="Duplicate"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleBringForward}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                title="Bring Forward"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleSendBackward}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                title="Send Backward"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleToggleLock}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                title={selectedElement.isLocked ? 'Unlock' : 'Lock'}
              >
                {selectedElement.isLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 hover:bg-red-500/80 rounded-full transition-colors text-red-300 hover:text-white"
                title="Delete Element"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>

      </div>

      {/* 3. BOTTOM PAGE THUMBNAILS & STRIP */}
      <footer className="h-20 bg-[#faf7f2] border-t border-[#e8dfd1] px-4 flex items-center justify-between shrink-0 z-20">
        
        {/* Thumbnails list */}
        <div className="flex items-center gap-2.5 overflow-x-auto py-2 flex-1 max-w-4xl">
          {album.pages.map((p, idx) => {
            const isCurrent = idx === currentPageIndex;
            return (
              <div
                key={p.id}
                onClick={() => setCurrentPageIndex(idx)}
                className={`group relative shrink-0 w-14 h-14 rounded-xl border-2 cursor-pointer transition-all p-1 flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#e07a5f] bg-white shadow-md scale-105'
                    : 'border-[#e8dfd1] bg-[#f5ede0] hover:border-[#b0a094]'
                }`}
              >
                <span className="text-[9px] font-mono font-bold text-[#2b2118]">P.{idx + 1}</span>
                <span className="text-[8px] text-[#8c7b6f] truncate">{p.title || `Page ${idx + 1}`}</span>

                {/* Duplicate / Delete on hover */}
                {isCurrent && album.pages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      MemoraStore.deletePage(album.id, p.id);
                      if (currentPageIndex >= album.pages.length - 1) {
                        setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
                      }
                      notifySave();
                    }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] shadow"
                    title="Delete page"
                  >
                    &times;
                  </button>
                )}
              </div>
            );
          })}

          {/* AI Magic Page Button */}
          <button
            onClick={() => setIsAIOpen(true)}
            className="shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-[#e07a5f]/60 hover:border-[#e07a5f] bg-[#e07a5f]/15 hover:bg-[#e07a5f]/25 text-[#e07a5f] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
            title="Generate Page with AI"
          >
            <Wand2 className="w-4 h-4 animate-pulse" />
            <span className="text-[9px] font-bold">AI Page</span>
          </button>

          {/* Add Page Button */}
          <button
            onClick={() => handleAddNewPage()}
            className="shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-[#e8dfd1] hover:border-[#e07a5f] bg-white/60 hover:bg-[#e07a5f]/10 text-[#8c7b6f] hover:text-[#e07a5f] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
            title="Add New Page"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[9px] font-bold">Add</span>
          </button>
        </div>

        {/* Page duplicate action */}
        {currentPage && (
          <button
            onClick={() => {
              const check = MemoraStore.checkCanAddPage(album.id);
              if (!check.allowed) {
                alert(check.reason);
                setIsPricingOpen(true);
                return;
              }
              const dup = MemoraStore.duplicatePage(album.id, currentPage.id);
              if (dup) {
                setCurrentPageIndex(currentPageIndex + 1);
                notifySave();
              }
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc] transition-colors shadow-sm ml-4 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Duplicate Page</span>
          </button>
        )}

      </footer>

      {/* MODALS & DRAWERS */}
      {isDrawingOpen && (
        <DrawingCanvas
          onSave={handleAddDrawing}
          onCancel={() => setIsDrawingOpen(false)}
        />
      )}

      {isChatOpen && (
        <AlbumChat
          album={album}
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
        />
      )}

      {isShareOpen && (
        <AlbumShareModal
          album={album}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}

      {isAIOpen && currentPage && (
        <AIPageGeneratorModal
          albumId={album.id}
          currentPageId={currentPage.id}
          isOpen={isAIOpen}
          onClose={() => setIsAIOpen(false)}
          onGenerated={handleAIGenerated}
        />
      )}

      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
      />

    </div>
  );
}
