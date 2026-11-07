// AI Scrapbook Page Generation Engine powered by Google Gemini API
import { PageElement, Page } from './memora-store';

export interface AIPagePromptOptions {
  prompt: string;
  apiKey?: string;
  theme?: string;
}

export interface GeneratedGeminiPageData {
  title: string;
  storyNote: string;
  background: Page['background'];
  stickers: string[];
  photoSearchTheme?: string;
}

export interface GeneratedAlbumThemeData {
  themeName: string;
  themeDescription: string;
  coverColor: string;
  accentColor: string;
  defaultPaper: Page['background'];
  starterPages: {
    title: string;
    background: Page['background'];
    quote: string;
    suggestedStickers: string[];
    photoTheme?: string;
  }[];
}

const DEFAULT_GEMINI_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) ||
  'AQ.Ab8RN6L-eoofqCXaRZnNKL7zhEY8XWL2x3NFOlr5J2zUgCEpbg';

const CURATED_PHOTOS_BY_THEME: Record<string, string[]> = {
  coffee: [
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80',
  ],
  beach: [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
  ],
  love: [
    'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  ],
  party: [
    'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80',
  ],
  city: [
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
  ],
};

export class AIPageGenerator {
  /**
   * Calls Gemini API to generate intelligent, tailored scrapbook content
   */
  static async fetchGeminiPlan(prompt: string, apiKey?: string): Promise<GeneratedGeminiPageData> {
    const key = apiKey?.trim() || DEFAULT_GEMINI_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`;

    const promptText = `You are an expert digital scrapbook designer for the app MEMORA.
A user wants to create a digital scrapbook page spread based on this memory prompt:
"${prompt}"

Generate a valid JSON object strictly adhering to this schema:
{
  "title": "An evocative, poetic scrapbook headline (2-5 words)",
  "storyNote": "A heartfelt handwritten memory note / journal entry (1-3 sentences) capturing the personal memory",
  "background": "paper-cream" | "paper-kraft" | "paper-grid" | "paper-lines" | "paper-dots" | "paper-dark",
  "stickers": ["emoji1", "emoji2", "emoji3", "emoji4"],
  "photoSearchTheme": "coffee" | "beach" | "love" | "party" | "city"
}
Return ONLY pure JSON.`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const json = await response.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response from Gemini');

      const parsed: GeneratedGeminiPageData = JSON.parse(rawText);
      return parsed;
    } catch (err) {
      console.warn('Gemini live fetch failed, using smart local creative fallback:', err);
      return this.getLocalCreativeFallback(prompt);
    }
  }

  /**
   * Generates a complete scrapbook page with layout, fonts, and photos
   */
  static async generatePageAsync(
    albumId: string,
    pageId: string,
    options: AIPagePromptOptions,
    createdByUserId: string
  ): Promise<{ title: string; background: Page['background']; elements: PageElement[] }> {
    const plan = await this.fetchGeminiPlan(options.prompt, options.apiKey);

    const now = new Date().toISOString();
    const elements: PageElement[] = [];

    // 1. Title Element
    elements.push({
      id: `el_gemini_title_${Date.now()}`,
      pageId,
      albumId,
      kind: 'text',
      content: plan.title,
      x: 10,
      y: 8,
      w: 80,
      h: 14,
      rotation: -1,
      z: 2,
      style: {
        fontFamily: 'Playfair Display',
        fontSize: 34,
        fontWeight: '700',
        textAlign: 'center',
        color: plan.background === 'paper-dark' ? '#f5ede0' : '#2b2118',
      },
      createdBy: createdByUserId,
      updatedAt: now,
    });

    // 2. Curate Photos based on Gemini's recommendation
    const themeKey = plan.photoSearchTheme || 'coffee';
    const photoList = CURATED_PHOTOS_BY_THEME[themeKey] || CURATED_PHOTOS_BY_THEME['coffee']!;

    // Polaroid 1
    elements.push({
      id: `el_gemini_p1_${Date.now()}`,
      pageId,
      albumId,
      kind: 'photo',
      content: photoList[0]!,
      x: 8,
      y: 22,
      w: 52,
      h: 44,
      rotation: -3,
      z: 3,
      style: {
        frame: 'polaroid',
        shadow: true,
        borderRadius: 4,
      },
      createdBy: createdByUserId,
      updatedAt: now,
    });

    // Polaroid 2
    if (photoList[1]) {
      elements.push({
        id: `el_gemini_p2_${Date.now()}`,
        pageId,
        albumId,
        kind: 'photo',
        content: photoList[1]!,
        x: 52,
        y: 36,
        w: 42,
        h: 38,
        rotation: 3,
        z: 4,
        style: {
          frame: 'polaroid',
          shadow: true,
          borderRadius: 4,
        },
        createdBy: createdByUserId,
        updatedAt: now,
      });
    }

    // 3. Handwritten Memory Note
    elements.push({
      id: `el_gemini_note_${Date.now()}`,
      pageId,
      albumId,
      kind: 'text',
      content: plan.storyNote,
      x: 10,
      y: 72,
      w: 80,
      h: 20,
      rotation: 0.5,
      z: 5,
      style: {
        fontFamily: 'Caveat',
        fontSize: 24,
        fontWeight: '600',
        textAlign: 'center',
        color: plan.background === 'paper-dark' ? '#e8dfd1' : '#4a382c',
      },
      createdBy: createdByUserId,
      updatedAt: now,
    });

    // 4. Stickers Scatter
    const stickers = plan.stickers && plan.stickers.length > 0 ? plan.stickers : ['✨', '❤️', '📸'];
    const stickerCoords = [
      { x: 78, y: 14, rot: 12 },
      { x: 12, y: 64, rot: -8 },
      { x: 84, y: 74, rot: 15 },
      { x: 48, y: 20, rot: -5 },
    ];

    stickers.slice(0, 4).forEach((stk, idx) => {
      const coord = stickerCoords[idx] || { x: 50, y: 50, rot: 0 };
      elements.push({
        id: `el_gemini_stk_${Date.now()}_${idx}`,
        pageId,
        albumId,
        kind: 'sticker',
        content: stk,
        x: coord.x,
        y: coord.y,
        w: 12,
        h: 10,
        rotation: coord.rot,
        z: 6,
        createdBy: createdByUserId,
        updatedAt: now,
      });
    });

    return {
      title: plan.title,
      background: plan.background || 'paper-cream',
      elements,
    };
  }

  private static getLocalCreativeFallback(prompt: string): GeneratedGeminiPageData {
    const raw = prompt.toLowerCase();
    if (raw.includes('autumn') || raw.includes('coffee')) {
      return {
        title: 'Autumn in Paris',
        storyNote: 'Sipping steaming café au lait while golden leaves fell softly along the Seine. Every polaroid captured the warmth of your smile against the chilly air.',
        background: 'paper-kraft',
        stickers: ['☕', '🍂', '🥐', '✨'],
        photoSearchTheme: 'coffee',
      };
    }
    if (raw.includes('beach') || raw.includes('sunset')) {
      return {
        title: 'Golden Sunset Waves',
        storyNote: 'Salt in our hair, warm sand beneath our toes, and watching the sun melt into the horizon.',
        background: 'paper-cream',
        stickers: ['🌊', '☀️', '🏖️', '🌴'],
        photoSearchTheme: 'beach',
      };
    }
    if (raw.includes('love') || raw.includes('anniversary')) {
      return {
        title: 'Forever & Always',
        storyNote: '365 days of laughter, spontaneous road trips, and building our dream together.',
        background: 'paper-cream',
        stickers: ['❤️', '✨', '🌹', '🥂'],
        photoSearchTheme: 'love',
      };
    }
    return {
      title: 'Cherished Moments',
      storyNote: 'The little moments that turned into the biggest memories we never want to forget.',
      background: 'paper-grid',
      stickers: ['✨', '📷', '⭐', '💌'],
      photoSearchTheme: 'city',
    };
  }

  /**
   * Generates a complete Album Theme (cover palette, paper texture, and starter pages) using Gemini
   */
  static async generateAlbumThemeAsync(prompt: string, apiKey?: string): Promise<GeneratedAlbumThemeData> {
    const key = apiKey?.trim() || DEFAULT_GEMINI_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`;

    const promptText = `You are a world-class creative scrapbook artist for the app MEMORA.
A user wants to create a digital scrapbook album based on this concept / vision:
"${prompt}"

Generate a cohesive, aesthetic scrapbook album theme adhering to this JSON schema:
{
  "themeName": "An inspiring 2-4 word theme name (e.g. 'Cherry Blossom & Matcha' or 'Vintage Alpine Roadtrip')",
  "themeDescription": "A poetic 1-2 sentence description of the scrapbook's visual mood and aesthetic",
  "coverColor": "A beautiful hex color for the album cover (e.g. '#e07a5f', '#2a9d8f', '#9c6644', '#3d5a80', '#e76f51', '#606c38')",
  "accentColor": "A matching complementary hex color",
  "defaultPaper": "paper-cream" | "paper-kraft" | "paper-grid" | "paper-lines" | "paper-dots" | "paper-dark",
  "starterPages": [
    {
      "title": "Page 1 Title",
      "background": "paper-cream" | "paper-kraft" | "paper-grid" | "paper-lines" | "paper-dots",
      "quote": "A short, beautiful handwritten memory caption",
      "suggestedStickers": ["emoji1", "emoji2", "emoji3"],
      "photoTheme": "coffee" | "beach" | "love" | "party" | "city"
    },
    {
      "title": "Page 2 Title",
      "background": "paper-cream" | "paper-kraft" | "paper-grid" | "paper-lines" | "paper-dots",
      "quote": "A second memory caption",
      "suggestedStickers": ["emoji1", "emoji2"],
      "photoTheme": "coffee" | "beach" | "love" | "party" | "city"
    }
  ]
}
Return ONLY pure JSON.`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      });

      if (!response.ok) throw new Error(`Gemini API error: ${response.statusText}`);
      const json = await response.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response from Gemini');

      const parsed: GeneratedAlbumThemeData = JSON.parse(rawText);
      return parsed;
    } catch (err) {
      console.warn('Gemini theme fetch fallback:', err);
      return {
        themeName: 'Custom Memory Journey',
        themeDescription: 'A personalized digital scrapbook crafted for your unique memories and stories.',
        coverColor: '#e07a5f',
        accentColor: '#2a9d8f',
        defaultPaper: 'paper-cream',
        starterPages: [
          {
            title: 'The Journey Begins',
            background: 'paper-cream',
            quote: 'Every great adventure begins with a single step.',
            suggestedStickers: ['✨', '📷', '🌸'],
            photoTheme: 'coffee',
          },
          {
            title: 'Golden Moments',
            background: 'paper-kraft',
            quote: 'Holding onto the memories we never want to lose.',
            suggestedStickers: ['☀️', '❤️', '🌴'],
            photoTheme: 'beach',
          },
        ],
      };
    }
  }
}
