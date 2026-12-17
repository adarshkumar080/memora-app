import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Album,
  Page,
  PageElement,
  MemoraStore,
  ALL_STICKERS,
  CustomSticker,
  CustomThemeStyle,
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
  Sliders,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DrawingCanvas } from './DrawingCanvas';
import { AlbumChat } from './AlbumChat';
import { AlbumShareModal } from './AlbumShareModal';
import { AIPageGeneratorModal } from './AIPageGeneratorModal';
import { SceneryBackdrop } from './SceneryBackdrop';
import { PricingModal } from '@/components/pricing/PricingModal';
import { CroppedImage, ShapeArtwork } from './PageElementArtwork';
import { FreeformStickerCropper } from './FreeformStickerCropper';

interface ScrapbookEditorProps {
  album: Album;
  initialPageIndex?: number;
  onBackToDashboard: () => void;
  onOpenFlipbook: () => void;
}

type PageSnapshot = Pick<Page, 'title' | 'background' | 'customTheme' | 'elements'>;

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
];

const BACKGROUND_OPTIONS: { id: Page['background']; name: string; class: string }[] = [
  { id: 'paper-cream', name: 'Cream Parchment', class: 'paper-cream' },
  { id: 'paper-grid', name: 'Notebook Grid', class: 'paper-grid' },
  { id: 'paper-kraft', name: 'Vintage Kraft', class: 'paper-kraft' },
  { id: 'paper-lines', name: 'Lined Journal', class: 'paper-lines' },
  { id: 'paper-dots', name: 'Bullet Dots', class: 'paper-dots' },
  { id: 'paper-dark', name: 'Dark Leather', class: 'paper-dark' },
];

const FONT_OPTIONS = [
  { label: 'Serif', value: 'Playfair Display' },
  { label: 'Hand', value: 'Caveat' },
  { label: 'Modern', value: 'Space Grotesk' },
  { label: 'Clean', value: 'Plus Jakarta Sans' },
  { label: 'Bold', value: 'Anton' },
];

const COLOR_SWATCHES = ['#2b2118', '#faf7f2', '#e07a5f', '#2a9d8f', '#3d5a80', '#9c6644', '#fbbf24', '#f472b6'];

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

  // 60fps smooth drag position state (commits to store on mouseup)
  const [dragPos, setDragPos] = useState<{ id: string; x: number; y: number } | null>(null);

  // Per-session Undo/Redo stack
  const [undoStack, setUndoStack] = useState<PageSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<PageSnapshot[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stickerFileInputRef = useRef<HTMLInputElement>(null);
  const shapeImageInputRef = useRef<HTMLInputElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Custom Sticker Studio State
  const [customStickers, setCustomStickers] = useState<CustomSticker[]>(() =>
    MemoraStore.getCustomStickers()
  );
  const [stickerCreatorOpen, setStickerCreatorOpen] = useState(false);
  const [stickerTab, setStickerTab] = useState<'url' | 'upload' | 'badge'>('upload');
  const [stickerUrlInput, setStickerUrlInput] = useState('');
  const [stickerCropSource, setStickerCropSource] = useState<string | null>(null);
  const [stickerCropLabel, setStickerCropLabel] = useState('');
  const [badgeTextInput, setBadgeTextInput] = useState('');
  const [badgeColor, setBadgeColor] = useState('#e07a5f');

  // Synchronize store updates
  useEffect(() => {
    const unsubscribe = MemoraStore.subscribe(() => {
      const refreshed = MemoraStore.getAlbumById(album.id);
      if (refreshed) {
        setAlbum({ ...refreshed });
      }
      setCustomStickers([...MemoraStore.getCustomStickers()]);
    });
    return unsubscribe;
  }, [album.id]);

  const currentPage: Page | undefined = album.pages[currentPageIndex] || album.pages[0];
  const selectedElement = currentPage?.elements.find((el) => el.id === selectedElementId);
  const selectedElementHasEditableImage =
    selectedElement?.kind === 'photo' ||
    (selectedElement?.kind === 'sticker' &&
      (selectedElement.content.startsWith('http') ||
        selectedElement.content.startsWith('data:image') ||
        selectedElement.content.startsWith('/api/media/'))) ||
    (selectedElement?.kind === 'shape' && Boolean(selectedElement.style?.imageFill));
  const getNextZIndex = () =>
    (currentPage?.elements.reduce((highest, element) => Math.max(highest, element.z), 0) || 0) + 1;

  const notifySave = useCallback(() => {
    setSaveStatus('saving');
    setTimeout(() => setSaveStatus('saved'), 300);
  }, []);

  const cloneSnapshot = (page: Page): PageSnapshot => ({
    title: page.title,
    background: page.background,
    customTheme: page.customTheme ? structuredClone(page.customTheme) : undefined,
    elements: structuredClone(page.elements),
  });

  const pushUndoSnapshot = useCallback(() => {
    if (!currentPage) return;
    setUndoStack((prev) => [...prev.slice(-24), cloneSnapshot(currentPage)]);
    setRedoStack([]);
  }, [currentPage]);

  const handleUndo = useCallback(() => {
    if (!currentPage || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1]!;
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, cloneSnapshot(currentPage)]);
    MemoraStore.replacePageSnapshot(album.id, currentPage.id, previous);
    setSelectedElementId(null);
    notifySave();
  }, [album.id, currentPage, undoStack, notifySave]);

  const handleRedo = useCallback(() => {
    if (!currentPage || redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1]!;
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, cloneSnapshot(currentPage)]);
    MemoraStore.replacePageSnapshot(album.id, currentPage.id, nextSnap);
    setSelectedElementId(null);
    notifySave();
  }, [album.id, currentPage, redoStack, notifySave]);

  // Reset undo stack when switching pages
  useEffect(() => {
    setUndoStack([]);
    setRedoStack([]);
    setSelectedElementId(null);
  }, [currentPageIndex]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y / Delete
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.isContentEditable ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (isEditingText) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (isEditingText) return;
        e.preventDefault();
        handleRedo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId && !isEditingText) {
        if (currentPage) {
          pushUndoSnapshot();
          MemoraStore.deleteElement(album.id, currentPage.id, selectedElementId);
          setSelectedElementId(null);
          notifySave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, selectedElementId, currentPage, album.id, pushUndoSnapshot, notifySave]);

  const handleAddNewPage = (bg?: Page['background']) => {
    const check = MemoraStore.checkCanAddPage(album.id);
    if (!check.allowed) {
      toast.info(check.reason || 'Upgrade to add more pages.');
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
    action: 'replace' | 'new' | 'theme-all',
    data: {
      title: string;
      background: Page['background'];
      customTheme: CustomThemeStyle;
      elements: PageElement[];
    }
  ) => {
    if (action === 'theme-all') {
      pushUndoSnapshot();
      MemoraStore.applyThemeToAlbum(album.id, {
        background: data.background,
        customTheme: data.customTheme,
        applyToAllPages: true,
      });
      if (currentPage) {
        MemoraStore.replacePageSnapshot(album.id, currentPage.id, {
          title: data.title,
          background: data.background,
          customTheme: data.customTheme,
          elements: data.elements,
        });
      }
      toast.success(`Applied "${data.customTheme.themeName}" scenery theme across all pages!`);
      notifySave();
      return;
    }

    if (action === 'replace' && currentPage) {
      pushUndoSnapshot();
      MemoraStore.replacePageSnapshot(album.id, currentPage.id, {
        title: data.title,
        background: data.background,
        customTheme: data.customTheme,
        elements: data.elements,
      });
      toast.success(`Styled page with "${data.customTheme.themeName}"!`);
      notifySave();
    } else {
      const check = MemoraStore.checkCanAddPage(album.id);
      if (!check.allowed) {
        toast.info(check.reason || 'Upgrade to add more pages.');
        setIsPricingOpen(true);
        return;
      }
      const newPage = MemoraStore.addPage(album.id, data.background, data.customTheme);
      if (newPage) {
        MemoraStore.replacePageSnapshot(album.id, newPage.id, {
          title: data.title,
          background: data.background,
          customTheme: data.customTheme,
          elements: data.elements.map((el) => ({ ...el, pageId: newPage.id })),
        });
        setCurrentPageIndex(album.pages.length);
        toast.success(`Created "${data.title}" page!`);
        notifySave();
      }
    }
  };

  // Add Elements
  const handleAddText = (type: 'heading' | 'note' | 'body') => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const isDark = currentPage.customTheme?.isDarkScene || currentPage.background === 'paper-dark';
    const defaultTextColor = currentPage.customTheme?.palette.textColor || (isDark ? '#faf7f2' : '#2b2118');

    const styles: Record<string, Partial<PageElement['style']>> = {
      heading: { fontFamily: 'Playfair Display', fontSize: 32, fontWeight: '700', color: defaultTextColor, textAlign: 'center' },
      note: { fontFamily: 'Caveat', fontSize: 24, fontWeight: '600', color: isDark ? '#f5ede0' : '#5c4033', textAlign: 'left' },
      body: { fontFamily: 'Space Grotesk', fontSize: 16, fontWeight: '400', color: defaultTextColor, textAlign: 'left' },
    };

    const contents: Record<string, string> = {
      heading: 'A Beautiful Memory',
      note: 'Write your handwritten memory note here...',
      body: 'Add your story, caption, or thoughts about this day.',
    };

    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'text',
      content: contents[type]!,
      x: 20,
      y: 30,
      w: 60,
      h: 15,
      rotation: type === 'note' ? -2 : 0,
      z: getNextZIndex(),
      style: styles[type],
    });
    if (created) setSelectedElementId(created.id);
    notifySave();
  };

  const handleAddSticker = (emoji: string) => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'sticker',
      content: emoji,
      x: 42,
      y: 42,
      w: 12,
      h: 12,
      rotation: Math.floor(Math.random() * 20) - 10,
      z: getNextZIndex(),
    });
    if (created) setSelectedElementId(created.id);
    notifySave();
  };

  const handleAddShape = (shapeType: 'rect' | 'circle' | 'heart' | 'star' | 'line') => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const accent = currentPage.customTheme?.palette.accentColor || '#e07a5f';
    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'shape',
      content: shapeType,
      x: 30,
      y: 35,
      w: shapeType === 'line' ? 50 : 28,
      h: shapeType === 'line' ? 1 : shapeType === 'rect' ? 16 : 34,
      rotation: 0,
      z: getNextZIndex(),
      style: {
        shapeType,
        backgroundColor: shapeType === 'rect' ? (currentPage.customTheme?.palette.noteBgColor || '#ffffff') : accent,
        borderColor: accent,
        borderWidth: 2,
        borderRadius: shapeType === 'circle' ? 999 : 14,
        opacity: 0.9,
        shadow: shapeType === 'rect',
      },
    });
    if (created) setSelectedElementId(created.id);
    notifySave();
  };

  const handleAddPhoto = (url: string) => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const frame = currentPage.customTheme?.frameStyle || 'polaroid';
    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'photo',
      content: url,
      x: 18,
      y: 22,
      w: 50,
      h: 42,
      rotation: Math.floor(Math.random() * 8) - 4,
      z: getNextZIndex(),
      style: { frame, shadow: true },
    });
    if (created) setSelectedElementId(created.id);
    notifySave();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0 || !currentPage) return;

    const readAsDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve((event.target?.result as string) || '');
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

    try {
      const dataUrls = (await Promise.all(files.map(readAsDataUrl))).filter(Boolean);
      if (dataUrls.length === 0) return;

      pushUndoSnapshot();
      const frame = currentPage.customTheme?.frameStyle || 'polaroid';
      const baseZ = getNextZIndex();
      const columns = Math.ceil(Math.sqrt(dataUrls.length));
      const rows = Math.ceil(dataUrls.length / columns);
      const photoWidth = dataUrls.length === 1 ? 50 : Math.min(40, (84 - (columns - 1) * 4) / columns);
      const photoHeight = dataUrls.length === 1 ? 42 : Math.min(34, (78 - (rows - 1) * 5) / rows);
      let lastCreatedId: string | null = null;

      dataUrls.forEach((url, idx) => {
        const col = idx % columns;
        const row = Math.floor(idx / columns);
        const x = dataUrls.length === 1 ? 18 : 8 + col * (photoWidth + 4);
        const y = dataUrls.length === 1 ? 22 : 10 + row * (photoHeight + 5);
        const created = MemoraStore.addElement(album.id, currentPage.id, {
          kind: 'photo',
          content: url,
          x,
          y,
          w: photoWidth,
          h: photoHeight,
          rotation: dataUrls.length === 1 ? Math.floor(Math.random() * 8) - 4 : (idx % 2 === 0 ? -4 : 4),
          z: baseZ + idx,
          style: { frame, shadow: true },
        });
        if (created) lastCreatedId = created.id;
      });

      if (lastCreatedId) setSelectedElementId(lastCreatedId);
      notifySave();
      toast.success(
        dataUrls.length === 1
          ? 'Photo added to page!'
          : `Added ${dataUrls.length} photos to page!`
      );
    } catch {
      toast.error('Could not read one or more selected photos.');
    }
  };

  const handleAddCustomStickerToPage = (content: string, widthPct = 18) => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'sticker',
      content,
      x: 38,
      y: 38,
      w: widthPct,
      h: widthPct,
      rotation: Math.floor(Math.random() * 14) - 7,
      z: getNextZIndex(),
    });
    if (created) setSelectedElementId(created.id);
    notifySave();
  };

  const handleCustomStickerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl !== 'string' || !dataUrl) {
        toast.error('Could not read the selected sticker image.');
        return;
      }
      setStickerCropLabel(file.name.replace(/\.[^/.]+$/, '').slice(0, 20) || 'My Sticker');
      setStickerCropSource(dataUrl);
    };
    reader.onerror = () => toast.error('Could not read the selected sticker image.');
    reader.readAsDataURL(file);
  };

  const handleSaveCroppedSticker = (content: string) => {
    const saved = MemoraStore.addCustomSticker({
      label: stickerCropLabel || 'My Sticker',
      kind: 'image',
      content,
    });
    handleAddCustomStickerToPage(saved.content, 20);
    setStickerCropSource(null);
    setStickerCropLabel('');
    setStickerUrlInput('');
    setStickerCreatorOpen(false);
    toast.success('Cutout saved & added to your stickers!');
  };

  const handleShapeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedElement || selectedElement.kind !== 'shape' || !currentPage) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageFill = event.target?.result;
      if (typeof imageFill !== 'string' || !imageFill) {
        toast.error('Could not read the selected image.');
        return;
      }
      pushUndoSnapshot();
      MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
        style: { ...selectedElement.style, imageFill },
      });
      notifySave();
    };
    reader.onerror = () => toast.error('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  const handleRemoveShapeImage = () => {
    if (!selectedElement || selectedElement.kind !== 'shape' || !currentPage) return;
    pushUndoSnapshot();
    const style = { ...selectedElement.style };
    delete style.imageFill;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { style });
    notifySave();
  };

  const handleSaveUrlSticker = () => {
    const url = stickerUrlInput.trim();
    if (!/^https?:\/\/.+/i.test(url)) {
      toast.error('Please enter a valid http:// or https:// image URL.');
      return;
    }
    setStickerCropLabel('Web Sticker');
    setStickerCropSource(url);
  };

  const handleSaveBadgeSticker = () => {
    const text = badgeTextInput.trim();
    if (!text) {
      toast.error('Enter text or emoji for your custom sticker.');
      return;
    }
    const payload = `badge:${JSON.stringify({
      text,
      bgColor: badgeColor,
      textColor: '#ffffff',
    })}`;
    const saved = MemoraStore.addCustomSticker({
      label: text.slice(0, 18),
      kind: 'badge',
      content: payload,
      bgColor: badgeColor,
      textColor: '#ffffff',
    });
    handleAddCustomStickerToPage(saved.content, 26);
    setBadgeTextInput('');
    setStickerCreatorOpen(false);
    toast.success('Custom badge sticker created!');
  };

  const handleAddDrawing = (dataUrl: string) => {
    if (!currentPage) return;
    pushUndoSnapshot();
    const created = MemoraStore.addElement(album.id, currentPage.id, {
      kind: 'drawing',
      content: dataUrl,
      x: 10,
      y: 12,
      w: 78,
      h: 58,
      rotation: 0,
      z: getNextZIndex(),
    });
    if (created) setSelectedElementId(created.id);
    setIsDrawingOpen(false);
    notifySave();
  };

  // 60fps Dragging (local preview during move, commits once on mouseup)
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
    let latestX = startElX;
    let latestY = startElY;
    let hasMoved = false;

    const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in moveEvent ? moveEvent.touches[0]!.clientX : moveEvent.clientX;
      const clientY = 'touches' in moveEvent ? moveEvent.touches[0]!.clientY : moveEvent.clientY;

      const deltaX = ((clientX - startClientX) / rect.width) * 100;
      const deltaY = ((clientY - startClientY) / rect.height) * 100;

      if (Math.abs(deltaX) > 0.3 || Math.abs(deltaY) > 0.3) {
        hasMoved = true;
      }

      latestX = Math.round(Math.max(-5, Math.min(90, startElX + deltaX)) * 10) / 10;
      latestY = Math.round(Math.max(-5, Math.min(90, startElY + deltaY)) * 10) / 10;
      setDragPos({ id: elementId, x: latestX, y: latestY });
    };

    const handleEnd = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
      setDragPos(null);

      if (hasMoved) {
        pushUndoSnapshot();
        MemoraStore.updateElement(album.id, currentPage.id, elementId, {
          x: latestX,
          y: latestY,
        });
        notifySave();
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
  };

  // Actions on Selected Element
  const updateSelectedStyle = (stylePatch: Partial<NonNullable<PageElement['style']>>) => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      style: { ...selectedElement.style, ...stylePatch },
    });
    notifySave();
  };

  const handleRotate = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    const nextRot = (selectedElement.rotation + 15) % 360;
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { rotation: nextRot });
    notifySave();
  };

  const handleDuplicate = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    const dup = MemoraStore.addElement(album.id, currentPage.id, {
      ...selectedElement,
      x: Math.min(selectedElement.x + 4, 85),
      y: Math.min(selectedElement.y + 4, 85),
      z: getNextZIndex(),
    });
    if (dup) setSelectedElementId(dup.id);
    notifySave();
  };

  const handleDelete = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    MemoraStore.deleteElement(album.id, currentPage.id, selectedElement.id);
    setSelectedElementId(null);
    notifySave();
  };

  const handleToggleLock = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      isLocked: !selectedElement.isLocked,
    });
    notifySave();
  };

  const handleBringForward = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      z: getNextZIndex(),
    });
    notifySave();
  };

  const handleSelectElement = (e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    if (!currentPage) return;
    const element = currentPage.elements.find((item) => item.id === elementId);
    if (!element) return;

    const topElement = currentPage.elements.reduce(
      (top, item) => (item.z >= top.z ? item : top),
      currentPage.elements[0]!
    );
    if (topElement.id !== elementId) {
      pushUndoSnapshot();
      MemoraStore.updateElement(album.id, currentPage.id, elementId, {
        z: currentPage.elements.reduce((highest, item) => Math.max(highest, item.z), 0) + 1,
      });
      notifySave();
    }
    setSelectedElementId(elementId);
  };

  const handleSendBackward = () => {
    if (!selectedElement || !currentPage) return;
    pushUndoSnapshot();
    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
      z: Math.max(1, selectedElement.z - 1),
    });
    notifySave();
  };

  const renderPhotoFrame = (el: PageElement) => {
    const frame = el.style?.frame || 'polaroid';
    if (frame === 'polaroid') {
      return (
        <div className="h-full flex flex-col bg-white p-2 pb-6 shadow-md rounded-sm border border-stone-200 overflow-hidden">
          <div className="w-12 h-3 mx-auto -mt-3.5 mb-1 washi-tape opacity-85 shrink-0" />
          <div className="min-h-0 flex-1">
            <CroppedImage src={el.content} alt="Memory" element={el} />
          </div>
        </div>
      );
    }
    if (frame === 'filmstrip') {
      return (
        <div className="h-full flex flex-col bg-[#1b1815] p-2.5 shadow-xl rounded-md border border-stone-700 overflow-hidden">
          <div className="flex justify-between mb-1.5 px-1 opacity-55 shrink-0">
            {[0, 1, 2, 3, 4].map((d) => (
              <span key={d} className="w-2 h-1.5 rounded-[1px] bg-stone-300" />
            ))}
          </div>
          <div className="min-h-0 flex-1">
            <CroppedImage src={el.content} alt="Memory" element={el} />
          </div>
          <div className="flex justify-between mt-1.5 px-1 opacity-55 shrink-0">
            {[0, 1, 2, 3, 4].map((d) => (
              <span key={d} className="w-2 h-1.5 rounded-[1px] bg-stone-300" />
            ))}
          </div>
        </div>
      );
    }
    if (frame === 'tape-corners' || frame === 'tape-top') {
      return (
        <div className="relative h-full bg-white p-1.5 shadow-lg rounded-md border border-stone-200">
          <div className="absolute -top-2 left-3 w-10 h-3 washi-tape-coral opacity-85" />
          <div className="absolute -top-2 right-3 w-10 h-3 washi-tape-sage opacity-85" />
          <CroppedImage src={el.content} alt="Memory" element={el} />
        </div>
      );
    }
    if (frame === 'none') {
      return (
        <CroppedImage src={el.content} alt="Memory" element={el} />
      );
    }
    return (
      <div className="h-full rounded-2xl overflow-hidden shadow-lg border-2 border-white/80">
        <CroppedImage src={el.content} alt="Memory" element={el} />
      </div>
    );
  };

  const renderShape = (el: PageElement) => {
    return <ShapeArtwork element={el} />;
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#f4ece1] text-[#2b2118] overflow-hidden select-none font-sans">
      
      {/* 1. TOP HEADER / APP BAR */}
      <header className="h-14 bg-[#faf7f2] border-b border-[#e8dfd1] px-4 flex items-center justify-between shrink-0 shadow-sm z-30">
        
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 rounded-xl border border-[#e8dfd1] hover:bg-[#ebdccc] text-[#2b2118] transition-colors cursor-pointer"
            title="Back to Albums"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif font-bold text-base text-[#2b2118] truncate max-w-[140px] sm:max-w-md">
                {album.title}
              </h1>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e07a5f]/15 text-[#e07a5f] border border-[#e07a5f]/25">
                {album.type === 'two-person' ? '2-Person' : 'Group'}
              </span>
            </div>
            <p className="text-[10px] text-[#8c7b6f] flex items-center gap-1.5">
              <span>Page {currentPageIndex + 1} of {album.pages.length}</span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CloudCheck className="w-3 h-3" />
                {saveStatus === 'saved' ? 'Saved' : 'Saving...'}
              </span>
            </p>
          </div>
        </div>

        {/* Center/Right: Undo/Redo, Presence & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Undo / Redo */}
          <div className="hidden md:flex items-center gap-1 pr-2 border-r border-[#e8dfd1]">
            <button
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="p-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] disabled:opacity-35 text-[#2b2118] transition-colors cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] disabled:opacity-35 text-[#2b2118] transition-colors cursor-pointer"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Member Presence Avatars */}
          <div className="hidden lg:flex items-center -space-x-1.5 pr-2 border-r border-[#e8dfd1]">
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

          {/* Scene & Page Magic Button */}
          <button
            onClick={() => setIsAIOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white text-xs font-bold hover:brightness-110 transition-all shadow-md cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">Scene Magic</span>
          </button>

          {/* Flipbook Preview Button */}
          <button
            onClick={onOpenFlipbook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#e07a5f]" />
            <span className="hidden sm:inline">Flipbook</span>
          </button>

          {/* Share Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#2a9d8f]" />
            <span className="hidden sm:inline">Invite</span>
          </button>

          {/* Album Chat Button */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`p-2 rounded-xl border transition-colors relative cursor-pointer ${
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
          <button
            onClick={() => setIsAIOpen(true)}
            className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-white bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] shadow-md hover:scale-105 transition-all mb-1 cursor-pointer"
            title="Imagine Scene & Compose Page"
          >
            <Wand2 className="w-4 h-4 animate-pulse" />
            <span className="text-[9px] font-bold">Magic</span>
          </button>

          {[
            { id: 'text', label: 'Text', icon: Type },
            { id: 'photo', label: 'Photos', icon: ImageIcon },
            { id: 'shapes', label: 'Shapes', icon: Square },
            { id: 'stickers', label: 'Stickers', icon: Smile },
            { id: 'background', label: 'Backdrop', icon: Palette },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(isActive ? null : (item.id as any))}
                className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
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
            className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[#8c7b6f] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-colors cursor-pointer"
          >
            <Brush className="w-4 h-4" />
            <span className="text-[9px] font-semibold">Draw</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            multiple
            className="hidden"
          />
          <input
            type="file"
            ref={stickerFileInputRef}
            onChange={handleCustomStickerFileUpload}
            accept="image/*"
            className="hidden"
          />
          <input
            type="file"
            ref={shapeImageInputRef}
            onChange={handleShapeImageUpload}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* LEFT FLYOUT DRAWER */}
        {activeTab && (
          <div className="w-60 sm:w-64 bg-[#faf7f2] border-r border-[#e8dfd1] p-4 flex flex-col overflow-y-auto shrink-0 z-10 shadow-lg animate-in slide-in-from-left duration-200">
            
            {/* TEXT DRAWER */}
            {activeTab === 'text' && (
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Add Text</h3>
                <button
                  onClick={() => handleAddText('heading')}
                  className="w-full p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm group cursor-pointer"
                >
                  <span className="font-serif font-bold text-lg text-[#2b2118] group-hover:text-[#e07a5f]">Headline</span>
                  <p className="text-[10px] text-[#8c7b6f]">Playfair Display</p>
                </button>
                <button
                  onClick={() => handleAddText('note')}
                  className="w-full p-3 rounded-2xl bg-[#fff9eb] border border-[#f0e3c5] hover:border-[#e07a5f] text-center transition-all shadow-sm group cursor-pointer"
                >
                  <span className="font-hand font-bold text-xl text-[#6b4e28] group-hover:text-[#e07a5f]">Handwritten Note</span>
                  <p className="text-[10px] text-[#8c7b6f]">Caveat Script</p>
                </button>
                <button
                  onClick={() => handleAddText('body')}
                  className="w-full p-2.5 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm cursor-pointer"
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
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e07a5f] hover:underline cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                  </button>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 rounded-2xl border-2 border-dashed border-[#e07a5f]/40 bg-[#e07a5f]/5 hover:bg-[#e07a5f]/10 text-[#e07a5f] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-xs font-bold">Upload One or Multiple Photos</span>
                  <span className="text-[10px] text-[#8c7b6f]">Select multiple PNG, JPG, WebP</span>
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

            {/* SHAPES DRAWER */}
            {activeTab === 'shapes' && (
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Shapes &amp; Cards</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'rect', label: 'Note Card' },
                    { id: 'circle', label: 'Circle' },
                    { id: 'heart', label: 'Heart' },
                    { id: 'star', label: 'Star' },
                    { id: 'line', label: 'Divider' },
                  ].map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => handleAddShape(sh.id as any)}
                      className="p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#ebdccc]/40 text-xs font-semibold text-[#2b2118] transition-all cursor-pointer"
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STICKERS DRAWER */}
            {activeTab === 'stickers' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Sticker Pack</h3>
                  <span className="text-[10px] text-[#e07a5f] font-bold">
                    {MemoraStore.getUser().plan.toUpperCase()} Access
                  </span>
                </div>

                {/* Custom Sticker Studio Toggle */}
                <button
                  type="button"
                  onClick={() => setStickerCreatorOpen((prev) => !prev)}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:brightness-105 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{stickerCreatorOpen ? 'Close Sticker Creator' : 'Create / Add Custom Sticker'}</span>
                </button>

                {/* Custom Sticker Creator Panel */}
                {stickerCreatorOpen && (
                  <div className="p-3 rounded-2xl bg-white border border-[#e07a5f]/40 space-y-2.5 shadow-sm">
                    <div className="flex rounded-xl bg-[#f5ede0] p-0.5 text-[10px] font-bold">
                      {[
                        { id: 'upload', label: 'Upload' },
                        { id: 'url', label: 'Web URL' },
                        { id: 'badge', label: 'Text Badge' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStickerTab(tab.id as any)}
                          className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                            stickerTab === tab.id ? 'bg-white text-[#2b2118] shadow-xs' : 'text-[#8c7b6f]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {stickerTab === 'upload' && (
                      <button
                        type="button"
                        onClick={() => stickerFileInputRef.current?.click()}
                        className="w-full py-3 rounded-xl border-2 border-dashed border-[#e07a5f]/40 bg-[#faf7f2] hover:bg-[#e07a5f]/10 text-[#e07a5f] flex flex-col items-center gap-1 text-[11px] font-bold cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload &amp; Freehand Cutout</span>
                      </button>
                    )}

                    {stickerTab === 'url' && (
                      <div className="space-y-2">
                        <input
                          type="url"
                          value={stickerUrlInput}
                          onChange={(e) => setStickerUrlInput(e.target.value)}
                          placeholder="https://example.com/sticker.png"
                          className="w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-2.5 py-1.5 text-[11px] text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                        />
                        {/^https?:\/\/.+/i.test(stickerUrlInput.trim()) && (
                          <div className="p-2 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] flex justify-center">
                            <img
                              src={stickerUrlInput.trim()}
                              alt="Preview"
                              className="h-14 w-auto object-contain drop-shadow"
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={handleSaveUrlSticker}
                          className="w-full py-1.5 rounded-xl bg-[#2b2118] text-white text-[11px] font-bold hover:bg-black cursor-pointer"
                        >
                          Crop &amp; Continue
                        </button>
                      </div>
                    )}

                    {stickerTab === 'badge' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={badgeTextInput}
                          onChange={(e) => setBadgeTextInput(e.target.value)}
                          placeholder="e.g. GOA '26 ✨ or Besties"
                          className="w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-2.5 py-1.5 text-[11px] text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                        />
                        <div className="flex items-center gap-1.5">
                          {['#e07a5f', '#2a9d8f', '#3d5a80', '#2b2118', '#d97706', '#9333ea'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setBadgeColor(c)}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                badgeColor === c ? 'border-black scale-110' : 'border-white'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveBadgeSticker}
                          className="w-full py-1.5 rounded-xl bg-[#2b2118] text-white text-[11px] font-bold hover:bg-black cursor-pointer"
                        >
                          Create &amp; Add Sticker
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Saved Custom Stickers */}
                {customStickers.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]">
                      Your Custom Stickers ({customStickers.length})
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {customStickers.map((cs) => (
                        <div key={cs.id} className="relative group">
                          <button
                            type="button"
                            onClick={() =>
                              handleAddCustomStickerToPage(
                                cs.content,
                                cs.kind === 'badge' ? 26 : 20
                              )
                            }
                            className="w-full h-12 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] p-1 flex items-center justify-center overflow-hidden cursor-pointer"
                            title={cs.label}
                          >
                            {cs.kind === 'image' ? (
                              <img
                                src={cs.content}
                                alt={cs.label}
                                className="max-h-full max-w-full object-contain drop-shadow-xs"
                              />
                            ) : (
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[9px] font-bold truncate max-w-full"
                                style={{ backgroundColor: cs.bgColor || '#e07a5f', color: '#fff' }}
                              >
                                {cs.label}
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              MemoraStore.removeCustomSticker(cs.id);
                            }}
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] hidden group-hover:flex items-center justify-center shadow cursor-pointer"
                            title="Remove custom sticker"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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
                            toast.info(`The ${stk.label} sticker (${stk.emoji}) requires the ${stk.minPlan.toUpperCase()} plan.`);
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

            {/* BACKDROP & PAPER DRAWER */}
            {activeTab === 'background' && (
              <div className="space-y-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-[#e07a5f]/15 to-[#f4a261]/15 border border-[#e07a5f]/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e07a5f]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Custom Scenery Theme</span>
                  </div>
                  <p className="text-[11px] text-[#5a483c] leading-snug">
                    Paint any sky, weather, or landscape across this page or the entire album.
                  </p>
                  <button
                    onClick={() => setIsAIOpen(true)}
                    className="w-full py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    Imagine Scenery Theme
                  </button>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]">Classic Paper Textures</h3>
                  {BACKGROUND_OPTIONS.map((bg) => (
                    <div key={bg.id} className="space-y-1">
                      <button
                        onClick={() => {
                          if (currentPage) {
                            pushUndoSnapshot();
                            MemoraStore.updatePageBackground(album.id, currentPage.id, bg.id, true);
                            notifySave();
                          }
                        }}
                        className={`w-full p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          !currentPage?.customTheme && currentPage?.background === bg.id
                            ? 'border-[#2b2118] bg-white shadow-md font-bold'
                            : 'border-[#e8dfd1] bg-white/70 hover:border-[#b0a094]'
                        }`}
                      >
                        <span className="text-xs text-[#2b2118]">{bg.name}</span>
                        <span className={`w-5 h-5 rounded-lg border border-black/10 ${bg.class}`} />
                      </button>

                      {!currentPage?.customTheme && currentPage?.background === bg.id && (
                        <button
                          onClick={() => {
                            MemoraStore.applyThemeToAlbum(album.id, {
                              background: bg.id,
                              applyToAllPages: true,
                              clearCustomTheme: true,
                            });
                            notifySave();
                            toast.success(`Applied ${bg.name} to all ${album.pages.length} pages!`);
                          }}
                          className="w-full text-center text-[10px] font-bold text-[#e07a5f] hover:underline py-1 cursor-pointer"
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
              currentPage?.customTheme ? '' : (currentPage?.background || 'paper-cream')
            }`}
          >
            {/* Custom AI Scenery Backdrop */}
            {currentPage?.customTheme && (
              <SceneryBackdrop theme={currentPage.customTheme} />
            )}

            {/* Top washi tape decoration */}
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 washi-tape opacity-80 z-10 pointer-events-none"
              style={currentPage?.customTheme ? { backgroundColor: currentPage.customTheme.palette.tapeColor } : undefined}
            />

            {/* Page Title & Number Pill */}
            <div
              className="absolute top-3 left-4 text-[10px] font-mono z-10 pointer-events-none select-none opacity-75"
              style={{ color: currentPage?.customTheme?.palette.textColor || '#a09084' }}
            >
              {currentPage?.title || `Page ${currentPageIndex + 1}`}
            </div>

            {/* Elements Layer */}
            {currentPage?.elements.map((el) => {
              const isSelected = el.id === selectedElementId;
              const liveX = dragPos?.id === el.id ? dragPos.x : el.x;
              const liveY = dragPos?.id === el.id ? dragPos.y : el.y;

              return (
                <div
                  key={el.id}
                  onMouseDown={(e) => handleDragStart(e, el.id)}
                  onTouchStart={(e) => handleDragStart(e, el.id)}
                  onClick={(e) => handleSelectElement(e, el.id)}
                  className={`absolute cursor-move select-none ${
                    dragPos?.id === el.id ? '' : 'transition-shadow'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#e07a5f] ring-offset-2 ring-offset-transparent shadow-xl'
                      : 'hover:ring-1 hover:ring-black/20'
                  }`}
                  style={{
                    left: `${liveX}%`,
                    top: `${liveY}%`,
                    width: `${el.w}%`,
                    height: el.kind === 'text' ? undefined : `${el.h}%`,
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
                        if (newText !== el.content) {
                          pushUndoSnapshot();
                          MemoraStore.updateElement(album.id, currentPage.id, el.id, { content: newText });
                          notifySave();
                        }
                      }}
                      style={{
                        fontFamily: el.style?.fontFamily || 'Playfair Display',
                        fontSize: `${el.style?.fontSize || 20}px`,
                        fontWeight: el.style?.fontWeight || 'normal',
                        fontStyle: el.style?.fontStyle || 'normal',
                        textAlign: el.style?.textAlign || 'left',
                        color: el.style?.color || '#2b2118',
                        whiteSpace: 'pre-wrap',
                      }}
                      className="leading-snug p-1 outline-none min-h-[1.5em]"
                    >
                      {el.content}
                    </div>
                  )}

                  {/* PHOTO ELEMENT */}
                  {el.kind === 'photo' && renderPhotoFrame(el)}

                  {/* SHAPE ELEMENT */}
                  {el.kind === 'shape' && renderShape(el)}

                  {/* STICKER ELEMENT */}
                  {el.kind === 'sticker' && (() => {
                    if (
                      el.content.startsWith('http') ||
                      el.content.startsWith('data:image') ||
                      el.content.startsWith('/api/media/')
                    ) {
                      return (
                        <div className="w-full h-full drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] pointer-events-none">
                          <CroppedImage src={el.content} alt="Custom sticker" element={el} />
                        </div>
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
                            className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold text-center shadow-md border-2 border-white/90 whitespace-nowrap"
                            style={{
                              backgroundColor: badge.bgColor || '#e07a5f',
                              color: badge.textColor || '#ffffff',
                            }}
                          >
                            {badge.text}
                          </div>
                        );
                      } catch {
                        // fallback to text below
                      }
                    }
                    return (
                      <div className="text-3xl sm:text-5xl filter drop-shadow text-center">
                        {el.content}
                      </div>
                    );
                  })()}

                  {/* DRAWING ELEMENT */}
                  {el.kind === 'drawing' && (
                    <img
                      src={el.content}
                      alt="Drawing"
                      className="w-full h-full filter drop-shadow pointer-events-none object-contain"
                    />
                  )}
                </div>
              );
            })}

            {/* Empty Canvas Notice */}
            {(!currentPage?.elements || currentPage.elements.length === 0) && (
              <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]">
                <Sparkles className="w-8 h-8 text-[#e07a5f]/50 mb-2" />
                <p className="font-serif font-bold text-sm text-[#2b2118]">Start this page</p>
                <p className="text-xs text-[#8c7b6f] mt-1">
                  Use the left toolbar or Scene Magic to craft your spread.
                </p>
              </div>
            )}
          </div>

          {/* FLOATING ACTION TOOLBAR FOR SELECTED ELEMENT */}
          {selectedElement && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#2b2118] text-white px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-1.5 z-40 border border-white/20 animate-in fade-in zoom-in-95 duration-150"
            >
              <button
                onClick={handleRotate}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                title="Rotate 15°"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDuplicate}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                title="Duplicate"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleBringForward}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                title="Bring Forward"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleSendBackward}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                title="Send Backward"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleToggleLock}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                title={selectedElement.isLocked ? 'Unlock' : 'Lock'}
              >
                {selectedElement.isLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 hover:bg-red-500/80 rounded-full transition-colors text-red-300 hover:text-white cursor-pointer"
                title="Delete Element"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>

        {/* RIGHT CONTEXTUAL INSPECTOR PANEL (appears when an element is selected) */}
        {selectedElement && currentPage && (
          <aside className="absolute bottom-0 right-0 flex w-full max-h-[45%] md:relative md:bottom-auto md:right-auto md:w-60 md:max-h-full bg-[#faf7f2] border-l border-[#e8dfd1] p-4 flex-col gap-4 overflow-y-auto shrink-0 z-30 shadow-lg animate-in slide-in-from-right duration-150">
            <div className="flex items-center justify-between border-b border-[#e8dfd1] pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2b2118]">
                <Sliders className="w-3.5 h-3.5 text-[#e07a5f]" />
                <span>{selectedElement.kind} Style</span>
              </div>
              <button
                onClick={() => setSelectedElementId(null)}
                className="p-1 rounded-lg hover:bg-[#ebdccc] text-[#8c7b6f] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Size / Width Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-[#5a483c]">
                <span>Width</span>
                <span>{Math.round(selectedElement.w)}%</span>
              </div>
              <input
                type="range"
                min={8}
                max={92}
                value={selectedElement.w}
                onChange={(e) => {
                  MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
                    w: Number(e.target.value),
                  });
                  notifySave();
                }}
                className="w-full accent-[#e07a5f]"
              />
            </div>

            {selectedElement.kind !== 'text' && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#5a483c]">
                  <span>Height</span>
                  <span>{Math.round(selectedElement.h)}%</span>
                </div>
                <input
                  type="range"
                  min={
                    selectedElement.kind === 'shape' && selectedElement.style?.shapeType === 'line'
                      ? 1
                      : 4
                  }
                  max={90}
                  value={selectedElement.h}
                  aria-label="Element height"
                  onChange={(e) => {
                    MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
                      h: Number(e.target.value),
                    });
                    notifySave();
                  }}
                  className="w-full accent-[#e07a5f]"
                />
              </div>
            )}

            {/* Rotation Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-[#5a483c]">
                <span>Tilt / Rotation</span>
                <span>{Math.round(selectedElement.rotation)}°</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                value={selectedElement.rotation > 180 ? selectedElement.rotation - 360 : selectedElement.rotation}
                onChange={(e) => {
                  MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, {
                    rotation: Number(e.target.value),
                  });
                  notifySave();
                }}
                className="w-full accent-[#e07a5f]"
              />
            </div>

            {/* Opacity Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-[#5a483c]">
                <span>Opacity</span>
                <span>{Math.round((selectedElement.style?.opacity ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={Math.round((selectedElement.style?.opacity ?? 1) * 100)}
                onChange={(e) => updateSelectedStyle({ opacity: Number(e.target.value) / 100 })}
                className="w-full accent-[#e07a5f]"
              />
            </div>

            {selectedElementHasEditableImage && (
              <div className="space-y-3 pt-2 border-t border-[#e8dfd1]">
                <h3 className="text-[11px] font-semibold text-[#5a483c]">
                  {selectedElement.kind === 'shape' ? 'Crop Shape Photo' : 'Crop / Image Shape'}
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['cover', 'contain'] as const).map((fit) => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => updateSelectedStyle({ imageFit: fit })}
                      className={`py-1.5 rounded-lg border text-[11px] capitalize ${
                        (selectedElement.style?.imageFit ||
                          (selectedElement.kind === 'photo' || selectedElement.kind === 'shape'
                            ? 'cover'
                            : 'contain')) === fit
                          ? 'bg-[#2b2118] text-white border-[#2b2118]'
                          : 'bg-white border-[#e8dfd1]'
                      }`}
                    >
                      {fit === 'cover' ? 'Fill & Crop' : 'Fit Whole Image'}
                    </button>
                  ))}
                </div>
                {selectedElement.kind !== 'shape' && (
                  <div className="grid grid-cols-4 gap-1">
                    {(['none', 'circle', 'heart', 'star'] as const).map((shape) => (
                      <button
                        key={shape}
                        type="button"
                        onClick={() => updateSelectedStyle({ imageShape: shape })}
                        className={`py-1.5 rounded-lg border text-[10px] capitalize ${
                          (selectedElement.style?.imageShape || 'none') === shape
                            ? 'bg-[#2b2118] text-white border-[#2b2118]'
                            : 'bg-white border-[#e8dfd1]'
                        }`}
                      >
                        {shape}
                      </button>
                    ))}
                  </div>
                )}
                <label className="block text-[10px] font-semibold text-[#5a483c]">
                  Zoom {Math.round((selectedElement.style?.imageZoom ?? 1) * 100)}%
                  <input
                    type="range"
                    min={100}
                    max={300}
                    step={10}
                    value={Math.round((selectedElement.style?.imageZoom ?? 1) * 100)}
                    onChange={(e) => updateSelectedStyle({ imageZoom: Number(e.target.value) / 100 })}
                    className="w-full accent-[#e07a5f]"
                    aria-label="Image crop zoom"
                  />
                </label>
                {(selectedElement.style?.imageFit === 'cover' ||
                  ((selectedElement.kind === 'photo' || selectedElement.kind === 'shape') &&
                    !selectedElement.style?.imageFit)) && (
                  <>
                    <label className="block text-[10px] font-semibold text-[#5a483c]">
                      Horizontal crop
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedElement.style?.imagePositionX ?? 50}
                        onChange={(e) =>
                          updateSelectedStyle({ imagePositionX: Number(e.target.value) })
                        }
                        className="w-full accent-[#e07a5f]"
                        aria-label="Horizontal image crop"
                      />
                    </label>
                    <label className="block text-[10px] font-semibold text-[#5a483c]">
                      Vertical crop
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedElement.style?.imagePositionY ?? 50}
                        onChange={(e) =>
                          updateSelectedStyle({ imagePositionY: Number(e.target.value) })
                        }
                        className="w-full accent-[#e07a5f]"
                        aria-label="Vertical image crop"
                      />
                    </label>
                  </>
                )}
              </div>
            )}

            {/* TEXT-SPECIFIC CONTROLS */}
            {selectedElement.kind === 'text' && (
              <div className="space-y-3 pt-2 border-t border-[#e8dfd1]">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5a483c] mb-1">Font Family</label>
                  <div className="grid grid-cols-2 gap-1">
                    {FONT_OPTIONS.map((f) => (
                      <button
                        key={f.value}
                        onClick={() => updateSelectedStyle({ fontFamily: f.value })}
                        className={`px-2 py-1.5 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                          selectedElement.style?.fontFamily === f.value
                            ? 'bg-[#2b2118] text-white border-[#2b2118]'
                            : 'bg-white text-[#2b2118] border-[#e8dfd1] hover:border-[#e07a5f]'
                        }`}
                        style={{ fontFamily: f.value }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-[#5a483c] mb-1">
                    <span>Font Size</span>
                    <span>{selectedElement.style?.fontSize || 20}px</span>
                  </div>
                  <input
                    type="range"
                    min={11}
                    max={52}
                    value={selectedElement.style?.fontSize || 20}
                    onChange={(e) => updateSelectedStyle({ fontSize: Number(e.target.value) })}
                    className="w-full accent-[#e07a5f]"
                  />
                </div>

                <div className="flex gap-1.5">
                  <button
                    onClick={() =>
                      updateSelectedStyle({
                        fontWeight: selectedElement.style?.fontWeight === '700' ? '400' : '700',
                      })
                    }
                    className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      selectedElement.style?.fontWeight === '700'
                        ? 'bg-[#2b2118] text-white border-[#2b2118]'
                        : 'bg-white border-[#e8dfd1]'
                    }`}
                  >
                    B
                  </button>
                  <button
                    onClick={() =>
                      updateSelectedStyle({
                        fontStyle: selectedElement.style?.fontStyle === 'italic' ? 'normal' : 'italic',
                      })
                    }
                    className={`flex-1 py-1.5 rounded-lg border text-xs italic cursor-pointer ${
                      selectedElement.style?.fontStyle === 'italic'
                        ? 'bg-[#2b2118] text-white border-[#2b2118]'
                        : 'bg-white border-[#e8dfd1]'
                    }`}
                  >
                    I
                  </button>
                  {(['left', 'center', 'right'] as const).map((al) => (
                    <button
                      key={al}
                      onClick={() => updateSelectedStyle({ textAlign: al })}
                      className={`flex-1 py-1.5 rounded-lg border text-[10px] uppercase font-bold cursor-pointer ${
                        selectedElement.style?.textAlign === al
                          ? 'bg-[#2b2118] text-white border-[#2b2118]'
                          : 'bg-white border-[#e8dfd1]'
                      }`}
                    >
                      {al[0]}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5a483c] mb-1">Ink Color</label>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateSelectedStyle({ color: c })}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          selectedElement.style?.color === c ? 'border-[#e07a5f] scale-110' : 'border-stone-300'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PHOTO FRAME CONTROLS */}
            {selectedElement.kind === 'photo' && (
              <div className="space-y-2 pt-2 border-t border-[#e8dfd1]">
                <label className="block text-[11px] font-semibold text-[#5a483c]">Photo Frame</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'polaroid', label: 'Polaroid' },
                    { id: 'filmstrip', label: 'Filmstrip' },
                    { id: 'tape-corners', label: 'Washi Tape' },
                    { id: 'rounded', label: 'Rounded' },
                    { id: 'none', label: 'Clean Edge' },
                  ].map((fr) => (
                    <button
                      key={fr.id}
                      onClick={() => updateSelectedStyle({ frame: fr.id as any })}
                      className={`px-2 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                        (selectedElement.style?.frame || 'polaroid') === fr.id
                          ? 'bg-[#2b2118] text-white border-[#2b2118]'
                          : 'bg-white border-[#e8dfd1] hover:border-[#e07a5f]'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SHAPE COLOR CONTROLS */}
            {selectedElement.kind === 'shape' && (
              <div className="space-y-2 pt-2 border-t border-[#e8dfd1]">
                <label className="block text-[11px] font-semibold text-[#5a483c]">Fill Color</label>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateSelectedStyle({ backgroundColor: c })}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        selectedElement.style?.backgroundColor === c ? 'border-[#2b2118] scale-110' : 'border-stone-300'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                {selectedElement.style?.shapeType !== 'line' && (
                  <button
                    type="button"
                    onClick={() => shapeImageInputRef.current?.click()}
                    className="w-full py-2 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-[11px] font-semibold cursor-pointer"
                  >
                    {selectedElement.style?.imageFill ? 'Replace shape photo' : 'Fill shape with photo'}
                  </button>
                )}
                {selectedElement.style?.imageFill && (
                  <button
                    type="button"
                    onClick={handleRemoveShapeImage}
                    className="w-full py-1.5 text-[10px] text-[#8c7b6f] hover:text-[#e07a5f] cursor-pointer"
                  >
                    Remove photo fill
                  </button>
                )}
              </div>
            )}
          </aside>
        )}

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
                className={`group relative shrink-0 w-14 h-14 rounded-xl border-2 cursor-pointer transition-all p-1 flex flex-col justify-between overflow-hidden ${
                  isCurrent
                    ? 'border-[#e07a5f] bg-white shadow-md scale-105'
                    : 'border-[#e8dfd1] bg-[#f5ede0] hover:border-[#b0a094]'
                }`}
                style={
                  p.customTheme
                    ? {
                        background: `linear-gradient(160deg, ${p.customTheme.palette.skyTop}, ${p.customTheme.palette.skyBottom})`,
                        color: p.customTheme.palette.textColor,
                      }
                    : undefined
                }
              >
                <span className="text-[9px] font-mono font-bold">P.{idx + 1}</span>
                <span className="text-[8px] opacity-80 truncate">{p.title || `Page ${idx + 1}`}</span>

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
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] shadow cursor-pointer"
                    title="Delete page"
                  >
                    &times;
                  </button>
                )}
              </div>
            );
          })}

          {/* Magic Page Button */}
          <button
            onClick={() => setIsAIOpen(true)}
            className="shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-[#e07a5f]/60 hover:border-[#e07a5f] bg-[#e07a5f]/15 hover:bg-[#e07a5f]/25 text-[#e07a5f] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
            title="Compose Scenery & Page"
          >
            <Wand2 className="w-4 h-4 animate-pulse" />
            <span className="text-[9px] font-bold">Magic</span>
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
                toast.info(check.reason || 'Upgrade to add more pages.');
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

      {stickerCropSource && (
        <FreeformStickerCropper
          imageSrc={stickerCropSource}
          onCancel={() => {
            setStickerCropSource(null);
            setStickerCropLabel('');
          }}
          onSave={handleSaveCroppedSticker}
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
