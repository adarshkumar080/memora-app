import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Album, Page, PageElement } from '@/lib/memora-store';
import { ChevronLeft, ChevronRight, Edit3, Sparkles, BookOpen } from 'lucide-react';

interface NotebookFlipbookProps {
  album: Album;
  onEditPage: (pageIndex: number) => void;
}

// ─── Page Curl Engine ──────────────────────────────────────────────────────────
// We keep a "physical" dual-page spread open (left + right).
// When turning, we create a LEAF element (the page being turned) that animates
// with CSS cubic-bezier from its resting position (0deg) through 90deg to -180deg.
// At 90deg the page goes "edge-on" — we switch face content so you see the
// other side landing. Dynamic gradient overlays simulate the paper curl shadow.
// ─────────────────────────────────────────────────────────────────────────────

type FlipDirection = 'next' | 'prev' | null;

export function NotebookFlipbook({ album, onEditPage }: NotebookFlipbookProps) {
  const [spreadIndex, setSpreadIndex] = useState(0);         // left page index
  const [flipDir, setFlipDir] = useState<FlipDirection>(null);
  const [flipPhase, setFlipPhase] = useState<'idle' | 'lift' | 'land'>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [dragAngle, setDragAngle] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalPages = album.pages.length;

  // ─── Derived pages ─────────────────────────────────────────────────────────
  const leftPage   = album.pages[spreadIndex];
  const rightPage  = spreadIndex + 1 < totalPages ? album.pages[spreadIndex + 1] : undefined;
  // Where we're going next spread
  const nextLeft   = album.pages[spreadIndex + 2];
  const nextRight  = album.pages[spreadIndex + 3];
  // Where prev spread lands
  const prevLeft   = spreadIndex - 2 >= 0 ? album.pages[spreadIndex - 2] : undefined;
  const prevRight  = spreadIndex - 1 >= 0 ? album.pages[spreadIndex - 1] : undefined;

  const canGoNext  = spreadIndex + 2 < totalPages || (spreadIndex + 1 < totalPages);
  const canGoPrev  = spreadIndex > 0;

  // ─── Clean up timers ───────────────────────────────────────────────────────
  const clearFlipTimer = () => {
    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  };

  // ─── Flip animation sequence ────────────────────────────────────────────────
  // Phase 1 "lift"  : leaf rotates from 0→-90deg (or 0→90deg for prev)
  //                   page curl shadow appears on current spread
  // Phase 2 "land"  : leaf rotates from -90→-180deg (face flips at 90)
  //                   landing shadow fades in on destination spread
  // Settle          : update spreadIndex, reset to idle
  const triggerFlip = useCallback((dir: FlipDirection) => {
    if (flipPhase !== 'idle' || isDragging) return;
    if (dir === 'next' && !canGoNext) return;
    if (dir === 'prev' && !canGoPrev) return;

    setFlipDir(dir);
    setFlipPhase('lift');

    // After lift (380ms) switch to land phase
    flipTimerRef.current = setTimeout(() => {
      setFlipPhase('land');

      // After land (380ms) settle
      flipTimerRef.current = setTimeout(() => {
        setSpreadIndex(prev =>
          dir === 'next'
            ? Math.min(prev + 2, totalPages - 1)
            : Math.max(prev - 2, 0)
        );
        setFlipDir(null);
        setFlipPhase('idle');
      }, 380);
    }, 380);
  }, [flipPhase, isDragging, canGoNext, canGoPrev, totalPages]);

  // ─── Keyboard navigation ──────────────────────────────────────────────────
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

  // ─── Drag / swipe handlers ────────────────────────────────────────────────
  const onDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (flipPhase !== 'idle') return;
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    dragStartX.current = clientX;
    setIsDragging(true);
    setDragAngle(0);
  };

  const onDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || dragStartX.current === null || !bookRef.current) return;
    const clientX = 'touches' in e ? e.touches[0]!.clientX : e.clientX;
    const bookW = bookRef.current.offsetWidth;
    const halfW = bookW / 2;
    const delta = clientX - dragStartX.current;
    // Clamp to ±120deg visually (half book = 180deg rotation)
    const angle = Math.max(-130, Math.min(130, (delta / halfW) * 130));
    setDragAngle(angle);
  };

  const onDragEnd = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    // If dragged > 30deg left or right, trigger flip
    if (dragAngle < -30 && canGoNext) {
      setDragAngle(0);
      triggerFlip('next');
    } else if (dragAngle > 30 && canGoPrev) {
      setDragAngle(0);
      triggerFlip('prev');
    } else {
      // Snap back
      setDragAngle(0);
    }
    dragStartX.current = null;
  };

  // ─── Derive leaf rotation angle ───────────────────────────────────────────
  // For 'next': leaf starts at 0 → lift=-90 → land=-180
  // For 'prev': leaf starts at 0 → lift=+90 → land=+180
  const getLiftAngle = (dir: FlipDirection) => {
    if (isDragging) return dragAngle;
    if (!dir) return 0;
    if (dir === 'next') {
      if (flipPhase === 'lift') return -90;
      if (flipPhase === 'land') return -180;
    } else {
      if (flipPhase === 'lift') return 90;
      if (flipPhase === 'land') return 180;
    }
    return 0;
  };

  const leafAngle = getLiftAngle(flipDir);

  // Shadow intensity based on angle (peaks at 90deg)
  const shadowIntensity = Math.sin((Math.abs(leafAngle) / 180) * Math.PI);
  const isFlipping = flipPhase !== 'idle' || isDragging;

  // ─── Render single page content ───────────────────────────────────────────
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
            fontSize: `${Math.max(10, (el.style?.fontSize || 20) * 0.68)}px`,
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
      {el.kind === 'photo' && (
        <div
          className={`overflow-hidden ${
            el.style?.frame === 'polaroid'
              ? 'bg-white p-1.5 pb-5 shadow-md rounded-sm border border-stone-200'
              : 'rounded-lg shadow'
          }`}
        >
          <img
            src={el.content}
            alt="Memory"
            className="w-full h-auto object-cover rounded-sm aspect-[4/3]"
            loading="lazy"
          />
        </div>
      )}
      {el.kind === 'sticker' && (
        <div className="text-2xl sm:text-3xl filter drop-shadow">{el.content}</div>
      )}
      {el.kind === 'drawing' && (
        <img src={el.content} alt="Drawing" className="w-full h-auto" />
      )}
    </div>
  );

  const renderPageContent = (page: Page | undefined, num: number, isRight: boolean) => {
    const paperClass = page?.background || 'paper-cream';
    return (
      <div className={`relative w-full h-full overflow-hidden ${paperClass}`}>
        {/* Spine shadow crease */}
        <div
          className={`absolute top-0 bottom-0 pointer-events-none z-10 w-10 ${
            isRight
              ? 'left-0 bg-gradient-to-r from-black/20 via-black/6 to-transparent'
              : 'right-0 bg-gradient-to-l from-black/20 via-black/6 to-transparent'
          }`}
        />
        {/* Page paper edge (right side for left page, left for right page) */}
        <div
          className={`absolute top-0 bottom-0 pointer-events-none z-10 w-3 ${
            isRight
              ? 'right-0 bg-gradient-to-l from-black/10 to-transparent'
              : 'left-0 bg-gradient-to-r from-black/10 to-transparent'
          }`}
        />
        {/* Content area */}
        {page ? (
          <div className="absolute inset-0 p-4 sm:p-8">
            {page.elements.map(renderEl)}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]">
            <Sparkles className="w-6 h-6 text-[#e07a5f]/40 mb-2" />
            <p className="font-serif font-bold text-sm text-[#2b2118]">Empty Spread</p>
            <p className="text-xs text-[#8c7b6f] mt-1 max-w-[12rem]">Click Edit to add memories.</p>
          </div>
        )}
        {/* Page number */}
        <div className={`absolute bottom-2 text-[9px] font-mono text-[#a09084] z-20 ${isRight ? 'right-3' : 'left-3'}`}>
          {num}
        </div>
      </div>
    );
  };

  // ─── Which pages show on static spread vs leaf ────────────────────────────
  // During a NEXT flip:
  //   Static left  = currentLeft (eventually replaced by nextLeft when settled)
  //   Static right = nextRight (visible under the leaf)
  //   Leaf front   = currentRight (the page being turned)
  //   Leaf back    = nextLeft (the face revealed)
  // During a PREV flip:
  //   Static left  = prevLeft (visible under the leaf)
  //   Static right = currentRight
  //   Leaf front   = currentLeft
  //   Leaf back    = prevRight

  const staticLeft  = (flipDir === 'prev' && isFlipping) ? prevLeft  : leftPage;
  const staticRight = (flipDir === 'next' && isFlipping) ? nextRight : rightPage;
  const leafFront   = flipDir === 'next' ? rightPage : leftPage;
  const leafBack    = flipDir === 'next' ? nextLeft  : prevRight;

  // Leaf pivot: NEXT flips from right → pivots on its left edge
  //             PREV flips from left → pivots on its right edge
  const leafOrigin = flipDir === 'prev' ? 'right center' : 'left center';
  const leafSide   = flipDir === 'prev' ? 'left' : 'right';   // which half of book

  // For PREV the front face needs rotateY(180deg) pre-applied so it starts
  // facing the reader, then rotates away. Actually we swap front/back.
  // Simplification: for PREV we flip front/back assignment.
  const frontPage = flipDir === 'prev' ? leafBack  : leafFront;
  const backPage  = flipDir === 'prev' ? leafFront : leafBack;
  const prevFrontNum = flipDir === 'prev'
    ? (spreadIndex - 1 >= 0 ? spreadIndex - 1 : spreadIndex + 1)
    : spreadIndex + 2;
  const prevBackNum  = flipDir === 'prev'
    ? spreadIndex + 1
    : spreadIndex + 3;

  return (
    <div className="flex flex-col items-center justify-center p-3 sm:p-6 w-full max-w-6xl mx-auto select-none">

      {/* ── Top Bar ─────────────────────────────────────────── */}
      <div className="w-full flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#e07a5f]" />
          <span className="text-xs font-bold text-[#e07a5f] uppercase tracking-wider">{album.title}</span>
          <span className="text-xs text-white/60">
            · Pages {spreadIndex + 1}
            {rightPage ? `–${spreadIndex + 2}` : ''} of {totalPages}
          </span>
        </div>
        <button
          onClick={() => onEditPage(spreadIndex)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Spread</span>
        </button>
      </div>

      {/* ── 3D Book Container ─────────────────────────────────────── */}
      <div
        ref={bookRef}
        className="relative w-full aspect-[16/10] max-h-[620px] flipbook-perspective"
        onMouseDown={onDragStart}
        onMouseMove={onDragMove}
        onMouseUp={onDragEnd}
        onMouseLeave={onDragEnd}
        onTouchStart={onDragStart}
        onTouchMove={onDragMove}
        onTouchEnd={onDragEnd}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        {/* Outer book cover / leather frame */}
        <div className="absolute inset-0 rounded-3xl bg-[#36271e] border-4 border-[#241913] shadow-[0_40px_80px_rgba(0,0,0,0.7)] overflow-hidden">
          {/* Cloth/leather texture overlay */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
          {/* Book depth top/bottom edges */}
          <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-b from-[#1a1008] to-transparent" />
          <div className="absolute bottom-0 inset-x-0 h-3 bg-gradient-to-t from-[#1a1008] to-transparent" />
        </div>

        {/* Inner page area - sits on top of the cover */}
        <div className="absolute inset-[16px] sm:inset-[20px] rounded-xl overflow-hidden shadow-inner flex flipbook-leaf-container">

          {/* ─── Static Left Page ─────────────────────────────── */}
          <div
            className="relative flex-1 h-full border-r border-stone-300 overflow-hidden cursor-pointer"
            onClick={() => !isFlipping && onEditPage(spreadIndex)}
          >
            {renderPageContent(staticLeft, spreadIndex + 1, false)}
          </div>

          {/* ─── Central Spine ────────────────────────────────── */}
          <div className="relative w-3 sm:w-5 h-full notebook-spine shrink-0 z-30 shadow-2xl">
            {/* Binding stitches */}
            {[10, 25, 40, 55, 70, 85].map(pct => (
              <div
                key={pct}
                className="absolute left-1/2 -translate-x-1/2 w-0.5 h-3 bg-[#e8d4b8]/30 rounded-full"
                style={{ top: `${pct}%` }}
              />
            ))}
          </div>

          {/* ─── Static Right Page ────────────────────────────── */}
          <div
            className="relative flex-1 h-full border-l border-stone-300 overflow-hidden cursor-pointer hidden sm:block"
            onClick={() => !isFlipping && rightPage && onEditPage(spreadIndex + 1)}
          >
            {renderPageContent(staticRight, spreadIndex + 2, true)}

            {/* Corner peel — idle hint */}
            {!isFlipping && canGoNext && (
              <div
                className="absolute bottom-0 right-0 w-20 h-20 z-20 group cursor-pointer"
                onClick={(e) => { e.stopPropagation(); triggerFlip('next'); }}
                title="Click or drag to turn page"
              >
                {/* Folded corner */}
                <div
                  className="absolute bottom-0 right-0 w-14 h-14 transition-all duration-200 group-hover:w-20 group-hover:h-20"
                  style={{
                    background: 'linear-gradient(135deg, transparent 50%, rgba(180,160,135,0.35) 50%)',
                    filter: 'drop-shadow(-3px -3px 6px rgba(0,0,0,0.15))',
                  }}
                />
                <span className="absolute bottom-3 right-3 text-[9px] text-stone-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  flip →
                </span>
              </div>
            )}
          </div>

          {/* ─── Animated Leaf (the page being flipped) ────────── */}
          {(isFlipping) && (
            <div
              className="absolute top-0 bottom-0 w-[calc(50%-10px)] h-full z-40 flipbook-leaf-container"
              style={{
                [leafSide]: 0,
                transformOrigin: leafOrigin,
                transform: `rotateY(${leafAngle}deg)`,
                transition: isDragging
                  ? 'none'                                                    // live drag — no transition
                  : flipPhase === 'lift'
                    ? 'transform 380ms cubic-bezier(0.4, 0, 0.6, 1)'         // ease-in for lift
                    : 'transform 380ms cubic-bezier(0.0, 0.0, 0.2, 1)',      // ease-out for land
              }}
            >
              {/* Curl gradient - gives the visual impression of page bending */}
              <div
                className="absolute inset-0 z-50 pointer-events-none"
                style={{
                  background: flipDir === 'next'
                    ? `linear-gradient(to left,
                        rgba(0,0,0,${0.25 * shadowIntensity}) 0%,
                        rgba(255,255,255,${0.15 * shadowIntensity}) 40%,
                        rgba(0,0,0,${0.05 * shadowIntensity}) 100%)`
                    : `linear-gradient(to right,
                        rgba(0,0,0,${0.25 * shadowIntensity}) 0%,
                        rgba(255,255,255,${0.15 * shadowIntensity}) 40%,
                        rgba(0,0,0,${0.05 * shadowIntensity}) 100%)`,
                }}
              />

              {/* FRONT FACE — visible when leaf is at start */}
              <div className="absolute inset-0 flipbook-face-front overflow-hidden border-stone-300 border-l">
                {renderPageContent(
                  frontPage,
                  flipDir === 'next' ? spreadIndex + 2 : spreadIndex + 1,
                  flipDir === 'next'
                )}
              </div>

              {/* BACK FACE — visible when leaf rotates past 90° */}
              <div className="absolute inset-0 flipbook-face-back overflow-hidden border-stone-300 border-r">
                {renderPageContent(
                  backPage,
                  flipDir === 'next' ? spreadIndex + 3 : spreadIndex,
                  flipDir === 'prev'
                )}
              </div>

              {/* Spine-edge shadow (the thick dark line that appears on the fold) */}
              <div
                className="absolute top-0 bottom-0 pointer-events-none z-40"
                style={{
                  [flipDir === 'next' ? 'left' : 'right']: 0,
                  width: `${8 * shadowIntensity}px`,
                  background: flipDir === 'next'
                    ? 'linear-gradient(to right, rgba(0,0,0,0.35), transparent)'
                    : 'linear-gradient(to left, rgba(0,0,0,0.35), transparent)',
                }}
              />
            </div>
          )}

          {/* ─── Spread shadow overlay (casts on the static pages) ─── */}
          {isFlipping && (
            <>
              {/* Shadow on left page (during next flip) */}
              {flipDir === 'next' && (
                <div
                  className="absolute top-0 bottom-0 left-0 z-35 pointer-events-none"
                  style={{
                    width: '50%',
                    background: `linear-gradient(to right, transparent, rgba(0,0,0,${0.18 * shadowIntensity}))`,
                  }}
                />
              )}
              {/* Shadow on right page (during prev flip) */}
              {flipDir === 'prev' && (
                <div
                  className="absolute top-0 bottom-0 right-0 z-35 pointer-events-none"
                  style={{
                    width: '50%',
                    background: `linear-gradient(to left, transparent, rgba(0,0,0,${0.18 * shadowIntensity}))`,
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* ── Prev Button ───────────────────────────── */}
        <button
          onClick={() => triggerFlip('prev')}
          disabled={!canGoPrev || isFlipping}
          className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer"
          title="Previous page (← arrow)"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>

        {/* ── Next Button ───────────────────────────── */}
        <button
          onClick={() => triggerFlip('next')}
          disabled={!canGoNext || isFlipping}
          className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer"
          title="Next page (→ arrow)"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>

      {/* ── Page Thumbnail Strip ──────────────────────────────── */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto max-w-full py-2 px-4 scrollbar-hide">
        {album.pages.map((p, idx) => {
          const isActive = idx === spreadIndex || idx === spreadIndex + 1;
          return (
            <button
              key={p.id}
              disabled={isFlipping}
              onClick={() => {
                const target = idx % 2 === 0 ? idx : idx - 1;
                // If jumping more than 2 pages skip animation
                setSpreadIndex(target);
              }}
              className={`shrink-0 w-11 h-16 rounded-xl border-2 transition-all p-1 text-[9px] font-mono flex flex-col justify-between ${
                isActive
                  ? 'border-[#e07a5f] bg-white shadow-lg scale-110 font-bold text-[#e07a5f]'
                  : 'border-white/15 bg-white/10 text-white/60 hover:border-white/40'
              }`}
              title={p.title || `Page ${idx + 1}`}
            >
              <span className="truncate text-left w-full">{p.title?.slice(0, 6) || `P.${idx + 1}`}</span>
              <span className="text-[8px] opacity-70 self-end">{idx + 1}</span>
            </button>
          );
        })}
        {/* Add page hint */}
        <div className="shrink-0 w-11 h-16 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center text-white/30 text-lg">+</div>
      </div>

      {/* ── Tip ───────────────────────────────────────────────── */}
      <div className="mt-2 text-center text-[11px] text-white/40">
        Drag the page or use{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/70">←</kbd>
        {' / '}
        <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/70">→</kbd>
        {' '}to turn pages · Click bottom-right corner to flip forward
      </div>
    </div>
  );
}
