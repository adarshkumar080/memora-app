// MEMORA Studio Smart Theme & Page Composition Client
import type { PageElement, Page } from './memora-store';
import type {
  CustomThemeStyle,
  GeneratedAlbumThemeData,
  GeneratedPagePlan,
} from './theme-types';

export type { CustomThemeStyle, GeneratedAlbumThemeData, GeneratedPagePlan } from './theme-types';

export interface AIPagePromptOptions {
  prompt: string;
  theme?: string;
}

const CURATED_PHOTOS_BY_CATEGORY: Record<string, string[]> = {
  mountains: [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
  ],
  ocean: [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80',
  ],
  blossom: [
    'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
  ],
  starry: [
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=800&q=80',
  ],
  cityrain: [
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80',
  ],
  sunset: [
    'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
  ],
  forest: [
    'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80',
  ],
  desert: [
    'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542401886-65d6c61db217?auto=format&fit=crop&w=800&q=80',
  ],
  coffee: [
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
  ],
  love: [
    'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
  ],
  party: [
    'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
  ],
  city: [
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80',
  ],
  winter: [
    'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=800&q=80',
  ],
  lavender: [
    'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
  ],
  retro: [
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  ],
};

export function getPhotosForCategory(category?: string): string[] {
  if (!category) return CURATED_PHOTOS_BY_CATEGORY.sunset!;
  return CURATED_PHOTOS_BY_CATEGORY[category.toLowerCase()] || CURATED_PHOTOS_BY_CATEGORY.sunset!;
}

export function composeSpreadElements(params: {
  albumId: string;
  pageId: string;
  title: string;
  subtitle?: string;
  note: string;
  theme: CustomThemeStyle;
  stickers: string[];
  photoCategory: string;
  layout?: 'hero-polaroid' | 'twin-postcards' | 'editorial-quote' | 'filmstrip-story';
  createdByUserId: string;
  pageIndexSeed?: number;
}): PageElement[] {
  const {
    albumId,
    pageId,
    title,
    subtitle,
    note,
    theme,
    stickers,
    photoCategory,
    layout = 'hero-polaroid',
    createdByUserId,
    pageIndexSeed = 0,
  } = params;

  const now = new Date().toISOString();
  const baseId = `${Date.now()}_${pageIndexSeed}`;
  const photos = getPhotosForCategory(photoCategory);
  const p1 = photos[pageIndexSeed % photos.length]!;
  const p2 = photos[(pageIndexSeed + 1) % photos.length]!;

  const { palette, headingFont, noteFont, frameStyle } = theme;
  const elements: PageElement[] = [];

  // Subtitle / Atmosphere Pill
  if (subtitle) {
    elements.push({
      id: `el_sub_${baseId}`,
      pageId,
      albumId,
      kind: 'text',
      content: subtitle.toUpperCase(),
      x: 10,
      y: 5,
      w: 80,
      h: 6,
      rotation: 0,
      z: 2,
      style: {
        fontFamily: 'Space Grotesk',
        fontSize: 11,
        fontWeight: '700',
        textAlign: 'center',
        color: palette.accentColor,
      },
      createdBy: createdByUserId,
      updatedAt: now,
    });
  }

  // Headline
  elements.push({
    id: `el_title_${baseId}`,
    pageId,
    albumId,
    kind: 'text',
    content: title,
    x: 8,
    y: subtitle ? 9 : 7,
    w: 84,
    h: 14,
    rotation: layout === 'editorial-quote' ? 0 : -1,
    z: 3,
    style: {
      fontFamily: headingFont,
      fontSize: 32,
      fontWeight: '700',
      textAlign: 'center',
      color: palette.textColor,
    },
    createdBy: createdByUserId,
    updatedAt: now,
  });

  if (layout === 'twin-postcards') {
    elements.push({
      id: `el_p1_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p1,
      x: 6,
      y: 23,
      w: 44,
      h: 40,
      rotation: -4,
      z: 4,
      style: { frame: frameStyle, shadow: true, borderRadius: 6 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
    elements.push({
      id: `el_p2_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p2,
      x: 50,
      y: 26,
      w: 44,
      h: 40,
      rotation: 4,
      z: 5,
      style: { frame: frameStyle, shadow: true, borderRadius: 6 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
  } else if (layout === 'filmstrip-story') {
    elements.push({
      id: `el_p1_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p1,
      x: 10,
      y: 22,
      w: 50,
      h: 44,
      rotation: -2,
      z: 4,
      style: { frame: 'filmstrip', shadow: true, borderRadius: 4 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
    elements.push({
      id: `el_p2_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p2,
      x: 55,
      y: 34,
      w: 36,
      h: 32,
      rotation: 5,
      z: 5,
      style: { frame: frameStyle, shadow: true, borderRadius: 4 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
  } else if (layout === 'editorial-quote') {
    elements.push({
      id: `el_p1_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p1,
      x: 24,
      y: 22,
      w: 52,
      h: 44,
      rotation: 1,
      z: 4,
      style: { frame: frameStyle, shadow: true, borderRadius: 10 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
  } else {
    // hero-polaroid default
    elements.push({
      id: `el_p1_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p1,
      x: 8,
      y: 23,
      w: 50,
      h: 44,
      rotation: -3,
      z: 4,
      style: { frame: frameStyle, shadow: true, borderRadius: 6 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
    elements.push({
      id: `el_p2_${baseId}`,
      pageId,
      albumId,
      kind: 'photo',
      content: p2,
      x: 54,
      y: 32,
      w: 38,
      h: 34,
      rotation: 4,
      z: 5,
      style: { frame: frameStyle, shadow: true, borderRadius: 6 },
      createdBy: createdByUserId,
      updatedAt: now,
    });
  }

  // Soft translucent note card behind quote for effortless legibility on vivid skies
  elements.push({
    id: `el_card_${baseId}`,
    pageId,
    albumId,
    kind: 'shape',
    content: 'rect',
    x: 9,
    y: 71,
    w: 82,
    h: 20,
    rotation: 0,
    z: 5,
    style: {
      shapeType: 'rect',
      backgroundColor: palette.noteBgColor,
      borderColor: palette.accentColor,
      borderWidth: 1,
      borderRadius: 16,
      opacity: 0.88,
      shadow: true,
    },
    createdBy: createdByUserId,
    updatedAt: now,
  });

  // Handwritten story note
  elements.push({
    id: `el_note_${baseId}`,
    pageId,
    albumId,
    kind: 'text',
    content: note,
    x: 12,
    y: 73,
    w: 76,
    h: 16,
    rotation: 0,
    z: 6,
    style: {
      fontFamily: noteFont,
      fontSize: noteFont === 'Caveat' ? 22 : 16,
      fontWeight: '600',
      textAlign: 'center',
      color: palette.textColor,
    },
    createdBy: createdByUserId,
    updatedAt: now,
  });

  // Scenery Stickers
  const stickerCoords = [
    { x: 82, y: 12, rot: 12 },
    { x: 8, y: 63, rot: -10 },
    { x: 85, y: 78, rot: 14 },
    { x: 46, y: 20, rot: -6 },
  ];

  (stickers.length > 0 ? stickers : theme.motifs).slice(0, 4).forEach((stk, idx) => {
    const coord = stickerCoords[idx] || { x: 50, y: 50, rot: 0 };
    elements.push({
      id: `el_stk_${baseId}_${idx}`,
      pageId,
      albumId,
      kind: 'sticker',
      content: stk,
      x: coord.x,
      y: coord.y,
      w: 10,
      h: 10,
      rotation: coord.rot,
      z: 7,
      createdBy: createdByUserId,
      updatedAt: now,
    });
  });

  return elements;
}

export class AIPageGenerator {
  static async generatePageAsync(
    albumId: string,
    pageId: string,
    options: AIPagePromptOptions,
    createdByUserId: string
  ): Promise<{
    title: string;
    background: Page['background'];
    customTheme: CustomThemeStyle;
    elements: PageElement[];
  }> {
    const response = await fetch('/api/studio/compose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'page',
        prompt: options.prompt,
      }),
    });

    if (!response.ok) {
      throw new Error('Unable to generate page layout');
    }

    const payload = (await response.json()) as { ok: boolean; data: GeneratedPagePlan };
    const plan = payload.data;

    const elements = composeSpreadElements({
      albumId,
      pageId,
      title: plan.title,
      subtitle: plan.subtitle,
      note: plan.storyNote,
      theme: plan.customTheme,
      stickers: plan.stickers,
      photoCategory: plan.photoCategory,
      layout: plan.layout,
      createdByUserId,
    });

    return {
      title: plan.title,
      background: plan.customTheme.defaultPaper,
      customTheme: plan.customTheme,
      elements,
    };
  }

  static async generateAlbumThemeAsync(
    prompt: string,
    preferences?: { scenery?: string; lighting?: string; mood?: string }
  ): Promise<GeneratedAlbumThemeData> {
    const response = await fetch('/api/studio/compose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'theme',
        prompt,
        preferences,
      }),
    });

    if (!response.ok) {
      throw new Error('Unable to compose custom theme');
    }

    const payload = (await response.json()) as { ok: boolean; data: GeneratedAlbumThemeData };
    return payload.data;
  }
}
