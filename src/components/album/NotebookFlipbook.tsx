import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Album, Page, PageElement } from '@/lib/memora-store';
import { ChevronLeft, ChevronRight, Edit3, Sparkles, BookOpen } from 'lucide-react';
import { SceneryBackdrop } from './SceneryBackdrop';

interface NotebookFlipbookProps {
  album: Album;
  onEditPage: (pageIndex: number) => void;
}

type FlipDirection = 'next' | 'prev' | null;

export function NotebookFlipbook({ album, onEditPage }: NotebookFlipbookProps) {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDir, setFlipDir] = useState<FlipDirection>(null);
  const [flipActive, setFlipActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragAngle, setDragAngle] = useState(0);

  const dragStartX = useRef<number | null>(null);
  const didMoveRef = useRef(false);
  const bookRef = useRef<HTMLDivElement>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalPages = album.pages.length;

  const leftPage = album.pages[spreadIndex];
  const rightPage = spreadIndex + 1 < totalPages ? album.pages[spreadIndex + 1] : undefined;
  const nextLeft = spreadIndex + 2 < totalPages ? album.pages[spreadIndex + 2] : undefined;
  const nextRight = spreadIndex + 3 < totalPages ? album.pages[spreadIndex + 3] : undefined;
  const prevLeft = spreadIndex - 2 >= 0 ? album.pages[spreadIndex - 2] : undefined;
  const prevRight = spreadIndex - 1 >= 0 ? album.pages[spreadIndex - 1] : undefined;

  // Each spread displays 2 pages (spreadIndex & spreadIndex + 1).
  // Next spread exists strictly when spreadIndex + 2 < totalPages.
  const canGoNext = spreadIndex + 2 < totalPages;
  const canGoPrev = spreadIndex > 0;

  const clearFlipTimer = () => {
    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  };

  const triggerFlip = useCallback(
    (dir: FlipDirection) => {
      if (!dir || flipDir !== null) return;
      if (dir === 'next' && !canGoNext) return;
      if (dir === 'prev' && !canGoPrev) return;

      clearFlipTimer();
      setIsDragging(false);
      setDragAngle(0);
      setFlipDir(dir);
      setFlipActive(false);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlipActive(true);
        });
      });

      flipTimerRef.current = setTimeout(() => {
        setSpreadIndex((prev) =>
          dir === 'next'
            ? prev + 2 < totalPages
              ? prev + 2
              : prev
            : Math.max(prev - 2, 0)
        );
        setFlipDir(null);
        setFlipActive(false);
      }, 620);
    },
    [flipDir, canGoNext, canGoPrev, totalPages]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') triggerFlip('next');
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') triggerFlip('prev');
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearFlipTimer();
    };
  }, [triggerFlip]);

  const onDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (flipDir !== null) return;
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    dragStartX.current = clientX;
    didMoveRef.current = false;
  };

  const onDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (dragStartX.current === null || flipDir !== null || !bookRef.current) return;
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    const delta = clientX - dragStartX.current;

    if (!didMoveRef.current && Math.abs(delta) < 8) return;
    didMoveRef.current = true;
    setIsDragging(true);

    const halfW = Math.max(120, bookRef.current.offsetWidth / 2);
    let angle = (delta / halfW) * 145;
    if (!canGoNext && angle < 0) angle = 0;
    if (!canGoPrev && angle > 0) angle = 0;
    setDragAngle(Math.max(-145, Math.min(145, angle)));
  };

  const onDragEnd = () => {
    if (dragStartX.current === null) return;
    const moved = didMoveRef.current;
    const finalAngle = dragAngle;
    dragStartX.current = null;
    didMoveRef.current = false;
    setIsDragging(false);
    setDragAngle(0);

    if (!moved) return;
    if (finalAngle < -28 && canGoNext) {
      triggerFlip('next');
    } else if (finalAngle > 28 && canGoPrev) {
      triggerFlip('prev');
    }
  };

  const effectiveDragDir: FlipDirection =
    isDragging && dragAngle < -4 ? 'next' : isDragging && dragAngle > 4 ? 'prev' : null;
  const activeDir = flipDir || effectiveDragDir;
  const isAnimating = flipDir !== null || effectiveDragDir !== null;

  const targetAngle = isDragging
    ? dragAngle
    : flipDir === 'next'
    ? flipActive
      ? -180
      : 0
    : flipDir === 'prev'
    ? flipActive
      ? 180
      : 0
    : 0;

  const renderPhoto = (el: PageElement) => {
    const frame = el.style?.frame || 'polaroid';
    if (frame === 'filmstrip') {
      return (
        <div className="bg-[#1b1815] p-2 shadow-lg rounded-md border border-stone-700 overflow-hidden">
          <img src={el.content} alt="Memory" className="w-full h-auto object-cover aspect-[4/3]" loading="lazy" />
        </div>
      );
    }
    if (frame === 'polaroid') {
      return (
        <div className="bg-white p-1.5 pb-5 shadow-md rounded-sm border border-stone-200 overflow-hidden">
          <div className="w-10 h-2.5 mx-auto -mt-3 mb-1 washi-tape opacity-85" />
          <img src={el.content} alt="Memory" className="w-full h-auto object-cover rounded-sm aspect-[4/3]" loading="lazy" />
        </div>
      );
    }
    return (
      <div className="rounded-lg overflow-hidden shadow border border-white/60">
        <img src={el.content} alt="Memory" className="w-full h-auto object-cover aspect-[4/3]" loading="lazy" />
      </div>
    );
  };

  const renderShape = (el: PageElement) => {
    const shapeType = el.style?.shapeType || (el.content as any) || 'rect';
    const fill = el.style?.backgroundColor || '#e07a5f';
    if (shapeType === 'line') {
      return <div className="w-full h-0.5 rounded-full" style={{ backgroundColor: fill }} />;
    }
    if (shapeType === 'circle') {
      return <div className="w-full aspect-square rounded-full" style={{ backgroundColor: fill }} />;
    }
    return (
      <div
        className="w-full min-h-[48px]"
        style={{
          height: el.h ? `${el.h * 2.6}px` : '56px',
          backgroundColor: fill,
          borderRadius: `${el.style?.borderRadius ?? 12}px`,
          border: el.style?.borderWidth
            ? `${el.style.borderWidth}px solid ${el.style.borderColor || 'transparent'}`
            : undefined,
        }}
      />
    );
  };

  const renderSticker = (el: PageElement) => {
    if (el.content.startsWith('http') || el.content.startsWith('data:image')) {
      return (
        <img
          src={el.content}
          alt="Custom sticker"
          className="w-full h-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
        />
      );
    }
    if (el.content.startsWith('badge:')) {
      try {
        const badge = JSON.parse(el.content.slice(6)) as {
          text: string;
          bgColor?: string;
          textColor?: string;
        };
        return (
          <div
            className="px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-center shadow-md border border-white/90 whitespace-nowrap"
            style={{
              backgroundColor: badge.bgColor || '#e07a5f',
              color: badge.textColor || '#ffffff',
            }}
          >
            {badge.text}
          </div>
        );
      } catch {
        // fallback below
      }
    }
    return <div className="text-2xl sm:text-3xl filter drop-shadow text-center">{el.content}</div>;
  };

  const renderEl = (el: PageElement) => (
    <div
      key={el.id}
      className="absolute pointer-events-none select-none"
      style={{
        left: `${el.x}%`,
        top: `${el.y}%`,
        width: `${el.w}%`,
        transform: `rotate(${el.rotation}deg)`,
        zIndex: el.z,
        opacity: el.style?.opacity ?? 1,
      }}
    >
      {el.kind === 'text' && (
        <div
          style={{
            fontFamily: el.style?.fontFamily || 'Playfair Display',
            fontSize: `${Math.max(10, (el.style?.fontSize || 20) * 0.66)}px`,
            fontWeight: el.style?.fontWeight || 'normal',
            fontStyle: el.style?.fontStyle || 'normal',
            textAlign: el.style?.textAlign || 'left',
            color: el.style?.color || '#2b2118',
            whiteSpace: 'pre-wrap',
          }}
          className="leading-snug"
        >
          {el.content}
        </div>
      )}
      {el.kind === 'photo' && renderPhoto(el)}
      {el.kind === 'shape' && renderShape(el)}
      {el.kind === 'sticker' && renderSticker(el)}
      {el.kind === 'drawing' && <img src={el.content} alt="Drawing" className="w-full h-auto" />}
    </div>
  );

  const renderPageContent = (page: Page | undefined, num: number, isRight: boolean) => {
    const paperClass = page?.customTheme ? '' : page?.background || 'paper-cream';
    return (
      <div className={`relative w-full h-full overflow-hidden ${paperClass}`}>
        {page?.customTheme && <SceneryBackdrop theme={page.customTheme} />}

        {/* Spine crease shadow */}
        <div
          className={`absolute top-0 bottom-0 pointer-events-none z-10 w-10 ${
            isRight
              ? 'left-0 bg-gradient-to-r from-black/20 via-black/6 to-transparent'
              : 'right-0 bg-gradient-to-l from-black/20 via-black/6 to-transparent'
          }`}
        />

        {/* Outer paper edge */}
        <div
          className={`absolute top-0 bottom-0 pointer-events-none z-10 w-3 ${
            isRight
              ? 'right-0 bg-gradient-to-l from-black/10 to-transparent'
              : 'left-0 bg-gradient-to-r from-black/10 to-transparent'
          }`}
        />

        {page ? (
          <div className="relative z-10 w-full h-full p-4 sm:p-8">
            {page.elements.map(renderEl)}
          </div>
        ) : (
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f] bg-[#faf7f2]">
            <Sparkles className="w-6 h-6 text-[#e07a5f]/40 mb-2" />
            <p className="font-serif font-bold text-sm text-[#2b2118]">End of Scrapbook</p>
            <p className="text-xs text-[#8c7b6f] mt-1 max-w-[12rem]">Open the editor to add more spreads.</p>
          </div>
        )}

        <div
          className={`absolute bottom-2 text-[9px] font-mono z-20 opacity-75 ${isRight ? 'right-3' : 'left-3'}`}
          style={{ color: page?.customTheme?.palette.textColor || '#a09084' }}
        >
          {num}
        </div>
      </div>
    );
  };

  const staticLeft = activeDir === 'prev' ? prevLeft : leftPage;
  const staticRight = activeDir === 'next' ? nextRight : rightPage;
  const leafFront = activeDir === 'next' ? rightPage : leftPage;
  const leafBack = activeDir === 'next' ? nextLeft : prevRight;

  return (
    <div className="flex flex-col items-center justify-center p-3 sm:p-6 w-full max-w-6xl mx-auto select-none">

      {/* Top Bar */}
      <div className="w-full flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#e07a5f]" />
          <span className="text-xs font-bold text-[#e07a5f] uppercase tracking-wider">{album.title}</span>
          <span className="text-xs text-white/60">
            &bull; Pages {spreadIndex + 1}
            {rightPage ? `–${spreadIndex + 2}` : ''} of {totalPages}
          </span>
        </div>
        <button
          onClick={() => onEditPage(spreadIndex)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Spread</span>
        </button>
      </div>

      {/* 3D Book Wrapper (buttons sit outside draggable bookRef so clicks never collide with drag) */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[620px]">
        <div
          ref={bookRef}
          className="relative w-full h-full flipbook-perspective"
          onMouseDown={onDragStart}
          onMouseMove={onDragMove}
          onMouseUp={onDragEnd}
          onMouseLeave={onDragEnd}
          onTouchStart={onDragStart}
          onTouchMove={onDragMove}
          onTouchEnd={onDragEnd}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          {/* Outer Cover */}
          <div className="absolute inset-0 rounded-3xl bg-[#36271e] border-4 border-[#241913] shadow-[0_36px_72px_rgba(0,0,0,0.65)] overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
          </div>

          {/* Inner Spread (NO overflow-hidden here so preserve-3d works cleanly!) */}
          <div className="absolute inset-[14px] sm:inset-[20px] rounded-xl shadow-inner flex flipbook-leaf-container">

            {/* Static Left Page */}
            <div
              className="relative flex-1 h-full border-r border-stone-300 overflow-hidden rounded-l-xl cursor-pointer"
              onClick={() => !isAnimating && onEditPage(spreadIndex)}
            >
              {renderPageContent(
                staticLeft,
                activeDir === 'prev' ? Math.max(1, spreadIndex - 1) : spreadIndex + 1,
                false
              )}
            </div>

            {/* Central Spine */}
            <div className="relative w-3 sm:w-4 h-full notebook-spine shrink-0 z-30 shadow-2xl hidden sm:block">
              {[12, 30, 50, 70, 88].map((pct) => (
                <div
                  key={pct}
                  className="absolute left-1/2 -translate-x-1/2 w-0.5 h-3 bg-[#e8d4b8]/30 rounded-full"
                  style={{ top: `${pct}%` }}
                />
              ))}
            </div>

            {/* Static Right Page */}
            <div
              className="relative flex-1 h-full border-l border-stone-300 overflow-hidden rounded-r-xl cursor-pointer hidden sm:block"
              onClick={() => !isAnimating && rightPage && onEditPage(spreadIndex + 1)}
            >
              {renderPageContent(
                staticRight,
                activeDir === 'next' ? spreadIndex + 4 : spreadIndex + 2,
                true
              )}

              {/* Corner peel cue (forward) */}
              {!isAnimating && canGoNext && (
                <div
                  className="absolute bottom-0 right-0 w-20 h-20 z-20 group cursor-pointer"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerFlip('next');
                  }}
                  title="Click to turn page forward"
                >
                  <div
                    className="absolute bottom-0 right-0 w-12 h-12 transition-all duration-200 group-hover:w-16 group-hover:h-16"
                    style={{
                      background: 'linear-gradient(135deg, transparent 50%, rgba(180,160,135,0.4) 50%)',
                      filter: 'drop-shadow(-2px -2px 5px rgba(0,0,0,0.18))',
                    }}
                  />
                  <span className="absolute bottom-2.5 right-2.5 text-[9px] text-stone-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    flip &rarr;
                  </span>
                </div>
              )}
            </div>

            {/* Single-pass GPU 3D Flipping Leaf */}
            {isAnimating && activeDir && (
              <div
                className="hidden sm:block absolute top-0 bottom-0 w-[calc(50%-8px)] h-full z-40 flipbook-leaf-container will-change-transform pointer-events-none"
                style={{
                  [activeDir === 'next' ? 'right' : 'left']: 0,
                  transformOrigin: activeDir === 'next' ? 'left center' : 'right center',
                  transform: `rotateY(${targetAngle}deg)`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 600ms cubic-bezier(0.22, 0.61, 0.36, 1)',
                }}
              >
                {/* Front face */}
                <div className="flipbook-face-front overflow-hidden rounded-xl border-stone-300 border-l shadow-2xl">
                  {renderPageContent(
                    leafFront,
                    activeDir === 'next' ? spreadIndex + 2 : spreadIndex + 1,
                    activeDir === 'next'
                  )}
                </div>

                {/* Back face */}
                <div className="flipbook-face-back overflow-hidden rounded-xl border-stone-300 border-r shadow-2xl">
                  {renderPageContent(
                    leafBack,
                    activeDir === 'next' ? spreadIndex + 3 : spreadIndex,
                    activeDir === 'prev'
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Prev / Next Physical Buttons (outside bookRef) */}
        <button
          type="button"
          onClick={() => triggerFlip('prev')}
          disabled={!canGoPrev || flipDir !== null}
          className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer"
          title="Previous spread (←)"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>

        <button
          type="button"
          onClick={() => triggerFlip('next')}
          disabled={!canGoNext || flipDir !== null}
          className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer"
          title="Next spread (→)"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>

      {/* Page Thumbnail Strip */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto max-w-full py-2 px-4 scrollbar-hide">
        {album.pages.map((p, idx) => {
          const isActive = idx === spreadIndex || idx === spreadIndex + 1;
          return (
            <button
              key={p.id}
              type="button"
              disabled={flipDir !== null}
              onClick={() => setSpreadIndex(idx % 2 === 0 ? idx : idx - 1)}
              className={`shrink-0 w-11 h-16 rounded-xl border-2 transition-all p-1 text-[9px] font-mono flex flex-col justify-between cursor-pointer ${
                isActive
                  ? 'border-[#e07a5f] bg-white shadow-lg scale-110 font-bold text-[#e07a5f]'
                  : 'border-white/15 bg-white/10 text-white/70 hover:border-white/40'
              }`}
              style={
                p.customTheme
                  ? {
                      background: `linear-gradient(160deg, ${p.customTheme.palette.skyTop}, ${p.customTheme.palette.skyBottom})`,
                      color: p.customTheme.palette.textColor,
                    }
                  : undefined
              }
              title={p.title || `Page ${idx + 1}`}
            >
              <span className="truncate text-left w-full">{p.title?.slice(0, 6) || `P.${idx + 1}`}</span>
              <span className="text-[8px] opacity-70 self-end">{idx + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 text-center text-[11px] text-white/45">
        Drag across the book or use{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/75">&larr;</kbd>
        {' / '}
        <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/75">&rarr;</kbd>
        {' '}to turn pages
      </div>
    </div>
  );
}
