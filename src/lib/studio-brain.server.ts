import type {
  CustomThemeStyle,
  GeneratedAlbumThemeData,
  GeneratedPagePlan,
  PaperBackground,
  SceneryType,
  FrameVariant,
} from './theme-types';

const VALID_SCENERY: SceneryType[] = [
  'aurora',
  'mountains',
  'ocean',
  'blossom',
  'starry',
  'cityrain',
  'sunset',
  'forest',
  'desert',
  'cafe',
  'retro',
  'lavender',
];

const VALID_PAPERS: PaperBackground[] = [
  'paper-cream',
  'paper-grid',
  'paper-kraft',
  'paper-lines',
  'paper-dots',
  'paper-dark',
];

const VALID_FRAMES: FrameVariant[] = ['polaroid', 'filmstrip', 'rounded', 'tape-corners'];
const VALID_HEADING_FONTS = ['Playfair Display', 'Caveat', 'Space Grotesk', 'Anton'] as const;
const VALID_NOTE_FONTS = ['Caveat', 'Playfair Display', 'Plus Jakarta Sans'] as const;
const VALID_LAYOUTS = ['hero-polaroid', 'twin-postcards', 'editorial-quote', 'filmstrip-story'] as const;

const VALID_PHOTO_CATEGORIES = [
  'mountains',
  'ocean',
  'blossom',
  'starry',
  'cityrain',
  'sunset',
  'forest',
  'desert',
  'coffee',
  'love',
  'party',
  'city',
  'winter',
  'lavender',
  'retro',
];

function getInferenceEndpoint(): string {
  return process.env.MEMORA_BRAIN_URL || 'http://127.0.0.1:11434';
}

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

function pickFrom<T extends string>(value: unknown, list: readonly T[], fallback: T): T {
  if (typeof value === 'string') {
    const found = list.find((item) => item.toLowerCase() === value.trim().toLowerCase());
    if (found) return found;
  }
  return fallback;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  if (!raw) return null;
  const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function resolveActiveModel(baseUrl: string): Promise<string | null> {
  if (process.env.MEMORA_BRAIN_MODEL) {
    return process.env.MEMORA_BRAIN_MODEL;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const resp = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return null;
    const data = (await resp.json()) as { models?: Array<{ name: string }> };
    return data.models?.[0]?.name || null;
  } catch {
    return null;
  }
}

async function queryLocalBrain(systemPrompt: string, userPrompt: string): Promise<Record<string, unknown> | null> {
  const baseUrl = getInferenceEndpoint();
  const model = await resolveActiveModel(baseUrl);
  if (!model) return null;

  try {
    const controller = new AbortController();
    // Allow generous timeout for first cold load, fast when cached on GPU
    const timer = setTimeout(() => controller.abort(), 75000);
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        keep_alive: '30m',
        options: {
          temperature: 0.85,
          num_predict: 1800,
        },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    clearTimeout(timer);

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      message?: { content?: string; thinking?: string };
      response?: string;
    };
    const raw = payload.message?.content || payload.response || '';
    return extractJsonObject(raw);
  } catch {
    return null;
  }
}

interface ScenePreset {
  sceneryType: SceneryType;
  themeName: string;
  themeDescription: string;
  atmosphere: string;
  isDarkScene: boolean;
  defaultPaper: PaperBackground;
  headingFont: CustomThemeStyle['headingFont'];
  noteFont: CustomThemeStyle['noteFont'];
  frameStyle: FrameVariant;
  palette: CustomThemeStyle['palette'];
  motifs: string[];
  photoCategory: string;
}

function buildCreativePresetFromPrompt(prompt: string): ScenePreset {
  const q = prompt.toLowerCase();

  if (/aurora|northern light|iceland|lapland|arctic|glacier|snow|winter/.test(q)) {
    return {
      sceneryType: 'aurora',
      themeName: 'Emerald Aurora Borealis',
      themeDescription: 'Ribbons of emerald and violet light drifting above snow-dusted pine silhouettes and quiet winter stars.',
      atmosphere: 'serene nocturnal glow',
      isDarkScene: true,
      defaultPaper: 'paper-dark',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'polaroid',
      palette: {
        coverColor: '#0f293a',
        accentColor: '#34d399',
        skyTop: '#070b19',
        skyMid: '#0f293a',
        skyBottom: '#134e4a',
        horizonColor: '#050a14',
        horizonSecondary: '#0d1f2d',
        textColor: '#ecfdf5',
        noteBgColor: '#0f1d2e',
        tapeColor: 'rgba(52, 211, 153, 0.35)',
      },
      motifs: ['🌌', '❄️', '🏔️', '✨', '🕯️'],
      photoCategory: 'winter',
    };
  }

  if (/tokyo|cyber|neon|rain|night city|midnight|umbrella|shibuya|seoul|hong kong/.test(q)) {
    return {
      sceneryType: 'cityrain',
      themeName: 'Midnight Neon Drizzle',
      themeDescription: 'Shimmering rain streaks over glowing city reflections, indigo twilight skies, and warm streetlamp bokeh.',
      atmosphere: 'cinematic rainy twilight',
      isDarkScene: true,
      defaultPaper: 'paper-dark',
      headingFont: 'Space Grotesk',
      noteFont: 'Caveat',
      frameStyle: 'filmstrip',
      palette: {
        coverColor: '#1e1b4b',
        accentColor: '#f472b6',
        skyTop: '#090d1f',
        skyMid: '#1e1b4b',
        skyBottom: '#3b1d5e',
        horizonColor: '#070914',
        horizonSecondary: '#16133a',
        textColor: '#f8fafc',
        noteBgColor: '#171535',
        tapeColor: 'rgba(244, 114, 182, 0.4)',
      },
      motifs: ['🌧️', '🏮', '✨', '🍜', '☂️'],
      photoCategory: 'cityrain',
    };
  }

  if (/sakura|cherry|blossom|kyoto|japan|spring|petal|temple|matcha/.test(q)) {
    return {
      sceneryType: 'blossom',
      themeName: 'Kyoto Dawn Blossoms',
      themeDescription: 'Soft sakura petals floating across pastel rose skies, misty mountain ridges, and warm parchment notes.',
      atmosphere: 'dreamy spring morning',
      isDarkScene: false,
      defaultPaper: 'paper-cream',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'polaroid',
      palette: {
        coverColor: '#d97b93',
        accentColor: '#e07a5f',
        skyTop: '#fff1f5',
        skyMid: '#ffe4ec',
        skyBottom: '#fde2d0',
        horizonColor: '#8d5b6c',
        horizonSecondary: '#bc8897',
        textColor: '#3a2229',
        noteBgColor: '#fff9fb',
        tapeColor: 'rgba(244, 172, 194, 0.55)',
      },
      motifs: ['🌸', '🍵', '🎋', '✨', '🕊️'],
      photoCategory: 'blossom',
    };
  }

  if (/lavender|meadow|provence|violet|purple|garden|butterfly|flower/.test(q)) {
    return {
      sceneryType: 'lavender',
      themeName: 'Twilight Lavender Fields',
      themeDescription: 'Rolling violet hills bathed in lilac mist, sunlit wildflower air, and delicate handwritten keepsakes.',
      atmosphere: 'soft botanical breeze',
      isDarkScene: false,
      defaultPaper: 'paper-cream',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'tape-corners',
      palette: {
        coverColor: '#7c5cbf',
        accentColor: '#9f7aea',
        skyTop: '#f5f0ff',
        skyMid: '#e9ddff',
        skyBottom: '#fde8f3',
        horizonColor: '#5b3f8c',
        horizonSecondary: '#8669b8',
        textColor: '#2d1e46',
        noteBgColor: '#fcfaff',
        tapeColor: 'rgba(167, 139, 250, 0.45)',
      },
      motifs: ['🪻', '🦋', '✨', '🌿', '💌'],
      photoCategory: 'lavender',
    };
  }

  if (/star|galaxy|space|cosmos|nebula|moon|astro|camp|desert night/.test(q)) {
    return {
      sceneryType: 'starry',
      themeName: 'Velvet Starlight Camp',
      themeDescription: 'Deep celestial indigo sprinkled with golden constellations, crescent moonlight, and quiet fireside tales.',
      atmosphere: 'celestial midnight',
      isDarkScene: true,
      defaultPaper: 'paper-dark',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'polaroid',
      palette: {
        coverColor: '#1b264f',
        accentColor: '#fbbf24',
        skyTop: '#060918',
        skyMid: '#131d42',
        skyBottom: '#273063',
        horizonColor: '#080c1c',
        horizonSecondary: '#161e3d',
        textColor: '#fefce8',
        noteBgColor: '#111834',
        tapeColor: 'rgba(251, 191, 36, 0.35)',
      },
      motifs: ['🌙', '✨', '🪐', '🔭', '🔥'],
      photoCategory: 'starry',
    };
  }

  if (/ocean|sea|beach|island|surf|coastal|bali|maldives|goa|amalfi|wave/.test(q)) {
    return {
      sceneryType: 'ocean',
      themeName: 'Sunlit Turquoise Cove',
      themeDescription: 'Crystal turquoise waves rolling against warm seafoam mist, salty sunshine, and breezy coastal postcards.',
      atmosphere: 'breezy coastal daylight',
      isDarkScene: false,
      defaultPaper: 'paper-grid',
      headingFont: 'Space Grotesk',
      noteFont: 'Caveat',
      frameStyle: 'polaroid',
      palette: {
        coverColor: '#0e7490',
        accentColor: '#f59e0b',
        skyTop: '#e0f7fa',
        skyMid: '#bae6fd',
        skyBottom: '#fef3c7',
        horizonColor: '#0c5970',
        horizonSecondary: '#238ca6',
        textColor: '#0f2f3b',
        noteBgColor: '#ffffff',
        tapeColor: 'rgba(56, 189, 248, 0.4)',
      },
      motifs: ['🌊', '🐚', '☀️', '⛵', '🌴'],
      photoCategory: 'ocean',
    };
  }

  if (/mountain|alps|hike|trek|cabin|valley|peak|pine|mist|lak|kashmir|ladakh/.test(q)) {
    return {
      sceneryType: 'mountains',
      themeName: 'Misty Alpine Ridge',
      themeDescription: 'Crisp layered mountain peaks emerging from morning fog with amber sunbeams and pine-scented air.',
      atmosphere: 'crisp alpine dawn',
      isDarkScene: false,
      defaultPaper: 'paper-kraft',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'tape-corners',
      palette: {
        coverColor: '#2d5a4c',
        accentColor: '#d97706',
        skyTop: '#e7eef4',
        skyMid: '#f6ebd8',
        skyBottom: '#fde0c2',
        horizonColor: '#25433b',
        horizonSecondary: '#4c7065',
        textColor: '#1f2d27',
        noteBgColor: '#fdfaf3',
        tapeColor: 'rgba(217, 119, 6, 0.35)',
      },
      motifs: ['🏔️', '🌲', '🧭', '☕', '✨'],
      photoCategory: 'mountains',
    };
  }

  if (/desert|dune|sahara|canyon|morocco|rajasthan|golden sand/.test(q)) {
    return {
      sceneryType: 'desert',
      themeName: 'Saffron Dune Horizon',
      themeDescription: 'Sculpted terracotta sand dunes glowing under a molten amber sun and warm Moroccan spice tones.',
      atmosphere: 'warm golden mirage',
      isDarkScene: false,
      defaultPaper: 'paper-kraft',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'rounded',
      palette: {
        coverColor: '#b45309',
        accentColor: '#e07a5f',
        skyTop: '#fef3c7',
        skyMid: '#fed7aa',
        skyBottom: '#fdba74',
        horizonColor: '#7c2d12',
        horizonSecondary: '#b45309',
        textColor: '#431407',
        noteBgColor: '#fffbeb',
        tapeColor: 'rgba(245, 158, 11, 0.45)',
      },
      motifs: ['🐪', '☀️', '🏜️', '✨', '🧿'],
      photoCategory: 'desert',
    };
  }

  if (/forest|woods|jungle|botanical|emerald|moss|fern|firefl|cottage/.test(q)) {
    return {
      sceneryType: 'forest',
      themeName: 'Enchanted Moss Canopy',
      themeDescription: 'Dappled sunlight filtering through ancient emerald evergreens with glowing golden fireflies at dusk.',
      atmosphere: 'woodland sanctuary',
      isDarkScene: false,
      defaultPaper: 'paper-cream',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'tape-corners',
      palette: {
        coverColor: '#3a5a40',
        accentColor: '#a3b18a',
        skyTop: '#edf5ec',
        skyMid: '#dcead7',
        skyBottom: '#f4efe0',
        horizonColor: '#243b29',
        horizonSecondary: '#476b4c',
        textColor: '#1b2e1e',
        noteBgColor: '#fafcf8',
        tapeColor: 'rgba(132, 169, 140, 0.45)',
      },
      motifs: ['🌿', '🍄', '✨', '🦌', '🍃'],
      photoCategory: 'forest',
    };
  }

  if (/cafe|coffee|paris|bakery|autumn|bookshop|library|cozy|croissant/.test(q)) {
    return {
      sceneryType: 'cafe',
      themeName: 'Amber Café & Parchment',
      themeDescription: 'Warm amber pendant lights, roasted espresso aroma, crisp autumn paper, and handwritten café notes.',
      atmosphere: 'intimate café warmth',
      isDarkScene: false,
      defaultPaper: 'paper-kraft',
      headingFont: 'Playfair Display',
      noteFont: 'Caveat',
      frameStyle: 'polaroid',
      palette: {
        coverColor: '#7f5539',
        accentColor: '#b08968',
        skyTop: '#f8efe4',
        skyMid: '#efe0ce',
        skyBottom: '#e6ccb2',
        horizonColor: '#583101',
        horizonSecondary: '#8c5e3c',
        textColor: '#2f1b0c',
        noteBgColor: '#fffcf7',
        tapeColor: 'rgba(212, 163, 115, 0.5)',
      },
      motifs: ['☕', '🥐', '🍂', '📖', '✨'],
      photoCategory: 'coffee',
    };
  }

  if (/retro|vintage|90s|80s|vinyl|film|cassette|arcade|polaroid|nostalg/.test(q)) {
    return {
      sceneryType: 'retro',
      themeName: 'Kodak Filmstrip Memories',
      themeDescription: 'Warm analog sunset stripes, nostalgic 35mm film margins, and sun-faded mustard & coral tones.',
      atmosphere: 'analog 35mm nostalgia',
      isDarkScene: false,
      defaultPaper: 'paper-dots',
      headingFont: 'Anton',
      noteFont: 'Caveat',
      frameStyle: 'filmstrip',
      palette: {
        coverColor: '#c2410c',
        accentColor: '#eab308',
        skyTop: '#fef9c3',
        skyMid: '#fed7aa',
        skyBottom: '#fecaca',
        horizonColor: '#7c2d12',
        horizonSecondary: '#c2410c',
        textColor: '#29150b',
        noteBgColor: '#fffdf5',
        tapeColor: 'rgba(234, 179, 8, 0.45)',
      },
      motifs: ['🎞️', '📻', '🕶️', '✨', '💿'],
      photoCategory: 'retro',
    };
  }

  return {
    sceneryType: 'sunset',
    themeName: 'Golden Hour Horizon',
    themeDescription: 'Honeyed dusk light melting across warm coral clouds, gentle ridges, and timeless keepsake frames.',
    atmosphere: 'radiant golden dusk',
    isDarkScene: false,
    defaultPaper: 'paper-cream',
    headingFont: 'Playfair Display',
    noteFont: 'Caveat',
    frameStyle: 'polaroid',
    palette: {
      coverColor: '#c2593f',
      accentColor: '#f4a261',
      skyTop: '#fff0e5',
      skyMid: '#ffd6ba',
      skyBottom: '#ffb5a7',
      horizonColor: '#6d3b32',
      horizonSecondary: '#a45d4f',
      textColor: '#2b1915',
      noteBgColor: '#fffaf5',
      tapeColor: 'rgba(244, 162, 97, 0.48)',
    },
    motifs: ['☀️', '✨', '❤️', '📸', '🕊️'],
    photoCategory: 'sunset',
  };
}

function normalizeCustomTheme(rawTheme: Record<string, unknown> | null, fallback: ScenePreset): CustomThemeStyle {
  if (!rawTheme) {
    return {
      themeName: fallback.themeName,
      themeDescription: fallback.themeDescription,
      sceneryType: fallback.sceneryType,
      atmosphere: fallback.atmosphere,
      isDarkScene: fallback.isDarkScene,
      defaultPaper: fallback.defaultPaper,
      headingFont: fallback.headingFont,
      noteFont: fallback.noteFont,
      frameStyle: fallback.frameStyle,
      palette: fallback.palette,
      motifs: fallback.motifs,
    };
  }

  const rawPalette = (rawTheme.palette as Record<string, unknown>) || rawTheme;
  const sceneryType = pickFrom(rawTheme.sceneryType, VALID_SCENERY, fallback.sceneryType);
  const isDarkScene =
    typeof rawTheme.isDarkScene === 'boolean'
      ? rawTheme.isDarkScene
      : ['aurora', 'starry', 'cityrain'].includes(sceneryType);

  const motifsRaw = Array.isArray(rawTheme.motifs)
    ? rawTheme.motifs.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 6)
    : [];

  return {
    themeName:
      typeof rawTheme.themeName === 'string' && rawTheme.themeName.trim()
        ? rawTheme.themeName.trim().slice(0, 48)
        : fallback.themeName,
    themeDescription:
      typeof rawTheme.themeDescription === 'string' && rawTheme.themeDescription.trim()
        ? rawTheme.themeDescription.trim().slice(0, 220)
        : fallback.themeDescription,
    sceneryType,
    atmosphere:
      typeof rawTheme.atmosphere === 'string' && rawTheme.atmosphere.trim()
        ? rawTheme.atmosphere.trim().slice(0, 40)
        : fallback.atmosphere,
    isDarkScene,
    defaultPaper: pickFrom(rawTheme.defaultPaper, VALID_PAPERS, fallback.defaultPaper),
    headingFont: pickFrom(rawTheme.headingFont, VALID_HEADING_FONTS, fallback.headingFont),
    noteFont: pickFrom(rawTheme.noteFont, VALID_NOTE_FONTS, fallback.noteFont),
    frameStyle: pickFrom(rawTheme.frameStyle, VALID_FRAMES, fallback.frameStyle),
    palette: {
      coverColor: sanitizeHex(rawPalette.coverColor, fallback.palette.coverColor),
      accentColor: sanitizeHex(rawPalette.accentColor, fallback.palette.accentColor),
      skyTop: sanitizeHex(rawPalette.skyTop, fallback.palette.skyTop),
      skyMid: sanitizeHex(rawPalette.skyMid, fallback.palette.skyMid),
      skyBottom: sanitizeHex(rawPalette.skyBottom, fallback.palette.skyBottom),
      horizonColor: sanitizeHex(rawPalette.horizonColor, fallback.palette.horizonColor),
      horizonSecondary: sanitizeHex(rawPalette.horizonSecondary, fallback.palette.horizonSecondary),
      textColor: sanitizeHex(rawPalette.textColor, fallback.palette.textColor),
      noteBgColor: sanitizeHex(rawPalette.noteBgColor, fallback.palette.noteBgColor),
      tapeColor:
        typeof rawPalette.tapeColor === 'string' && rawPalette.tapeColor.trim()
          ? rawPalette.tapeColor.trim()
          : fallback.palette.tapeColor,
    },
    motifs: motifsRaw.length >= 2 ? motifsRaw : fallback.motifs,
  };
}

export async function composeAlbumThemeServer(
  prompt: string,
  preferences?: { scenery?: string; lighting?: string; mood?: string }
): Promise<GeneratedAlbumThemeData> {
  const fullBrief = [
    prompt.trim(),
    preferences?.scenery ? `Preferred scenery/setting: ${preferences.scenery}` : '',
    preferences?.lighting ? `Lighting/time of day: ${preferences.lighting}` : '',
    preferences?.mood ? `Emotional atmosphere: ${preferences.mood}` : '',
  ]
    .filter(Boolean)
    .join('. ');

  const fallback = buildCreativePresetFromPrompt(fullBrief || 'Warm golden memories');

  const systemPrompt =
    'You are an imaginative visual art director for a luxury digital scrapbook app called MEMORA. Output ONLY valid JSON adhering strictly to the requested schema.';

  const userPrompt = `Imagine and design a rich, custom scenery-driven scrapbook theme based on this person's imagination and preferences:
"${fullBrief}"

Create a deeply atmospheric visual world (custom sky gradients, horizon silhouettes, typography, frame style, and 3 cohesive story pages). Make sure textColor has strong contrast against skyTop/skyMid/noteBgColor!
Choose sceneryType from: ${VALID_SCENERY.join(' | ')}.
Choose defaultPaper from: ${VALID_PAPERS.join(' | ')}.
Choose headingFont from: ${VALID_HEADING_FONTS.join(' | ')}.
Choose noteFont from: ${VALID_NOTE_FONTS.join(' | ')}.
Choose frameStyle from: ${VALID_FRAMES.join(' | ')}.
Choose photoCategory from: ${VALID_PHOTO_CATEGORIES.join(' | ')}.
Choose layout from: ${VALID_LAYOUTS.join(' | ')}.

Return ONLY pure JSON matching this exact structure:
{
  "themeName": "2-4 evocative words",
  "themeDescription": "Poetic 1-2 sentence visual description of this imagined scenery",
  "sceneryType": "one of the sceneryType options",
  "atmosphere": "2-3 words e.g. 'misty neon dusk'",
  "isDarkScene": true or false,
  "defaultPaper": "one of defaultPaper",
  "headingFont": "one of headingFont",
  "noteFont": "one of noteFont",
  "frameStyle": "one of frameStyle",
  "palette": {
    "coverColor": "#RRGGBB",
    "accentColor": "#RRGGBB",
    "skyTop": "#RRGGBB",
    "skyMid": "#RRGGBB",
    "skyBottom": "#RRGGBB",
    "horizonColor": "#RRGGBB",
    "horizonSecondary": "#RRGGBB",
    "textColor": "#RRGGBB",
    "noteBgColor": "#RRGGBB",
    "tapeColor": "rgba(r,g,b,0.45)"
  },
  "motifs": ["emoji1", "emoji2", "emoji3", "emoji4", "emoji5"],
  "starterPages": [
    {
      "title": "Chapter I title tailored to prompt",
      "subtitle": "Short atmospheric subtitle e.g. 'Twilight Arrival'",
      "quote": "Evocative 1-2 sentence handwritten journal memory matching the exact prompt scenery",
      "sceneryType": "same or complementary sceneryType",
      "background": "matching defaultPaper",
      "layout": "hero-polaroid",
      "suggestedStickers": ["emoji1", "emoji2", "emoji3"],
      "photoCategory": "matching photoCategory"
    },
    {
      "title": "Chapter II title",
      "subtitle": "Short subtitle",
      "quote": "Second vivid sensory journal note matching the prompt",
      "sceneryType": "matching sceneryType",
      "background": "matching defaultPaper",
      "layout": "twin-postcards",
      "suggestedStickers": ["emoji1", "emoji2", "emoji3"],
      "photoCategory": "matching photoCategory"
    },
    {
      "title": "Chapter III title",
      "subtitle": "Keepsake reflection",
      "quote": "Warm closing note capturing the feeling of this imagined place",
      "sceneryType": "matching sceneryType",
      "background": "matching defaultPaper",
      "layout": "filmstrip-story",
      "suggestedStickers": ["emoji1", "emoji2", "emoji3"],
      "photoCategory": "matching photoCategory"
    }
  ]
}`;

  const raw = await queryLocalBrain(systemPrompt, userPrompt);
  const theme = normalizeCustomTheme(raw, fallback);

  const rawPages = Array.isArray(raw?.starterPages) ? raw!.starterPages : [];
  const defaultLayouts: Array<'hero-polaroid' | 'twin-postcards' | 'filmstrip-story'> = [
    'hero-polaroid',
    'twin-postcards',
    'filmstrip-story',
  ];

  const fallbackPages = [
    {
      title: theme.themeName,
      subtitle: 'Opening Scenery',
      quote: theme.themeDescription,
      layout: 'hero-polaroid' as const,
    },
    {
      title: 'Moments in the Glow',
      subtitle: 'Chapter II',
      quote: `Captured beneath ${theme.atmosphere} — every frame holding the warmth and wonder of "${prompt.slice(0, 48)}".`,
      layout: 'twin-postcards' as const,
    },
    {
      title: 'Keepsake Notes',
      subtitle: 'Forever Kept',
      quote: 'Little fragments of light, color, and laughter saved in our private notebook.',
      layout: 'filmstrip-story' as const,
    },
  ];

  const starterPages = [0, 1, 2].map((idx) => {
    const p = (rawPages[idx] as Record<string, unknown>) || {};
    const fb = fallbackPages[idx]!;
    const stickers = Array.isArray(p.suggestedStickers)
      ? p.suggestedStickers.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 4)
      : [];

    return {
      title: typeof p.title === 'string' && p.title.trim() ? p.title.trim().slice(0, 42) : fb.title,
      subtitle: typeof p.subtitle === 'string' && p.subtitle.trim() ? p.subtitle.trim().slice(0, 36) : fb.subtitle,
      quote: typeof p.quote === 'string' && p.quote.trim() ? p.quote.trim().slice(0, 240) : fb.quote,
      sceneryType: pickFrom(p.sceneryType, VALID_SCENERY, theme.sceneryType),
      background: pickFrom(p.background, VALID_PAPERS, theme.defaultPaper),
      layout: pickFrom(p.layout, VALID_LAYOUTS, defaultLayouts[idx]!),
      suggestedStickers: stickers.length > 0 ? stickers : theme.motifs.slice(0, 3),
      photoCategory: pickFrom(p.photoCategory, VALID_PHOTO_CATEGORIES, fallback.photoCategory),
    };
  });

  return { theme, starterPages };
}

export async function composeSinglePageServer(prompt: string): Promise<GeneratedPagePlan> {
  const fallback = buildCreativePresetFromPrompt(prompt);

  const systemPrompt =
    'You are a creative scrapbook page designer for MEMORA. Output ONLY valid JSON matching the exact schema.';

  const userPrompt = `Design a vivid single scrapbook page spread based on this memory or scene:
"${prompt}"

Choose sceneryType from: ${VALID_SCENERY.join(' | ')}.
Choose defaultPaper from: ${VALID_PAPERS.join(' | ')}.
Choose headingFont from: ${VALID_HEADING_FONTS.join(' | ')}.
Choose noteFont from: ${VALID_NOTE_FONTS.join(' | ')}.
Choose frameStyle from: ${VALID_FRAMES.join(' | ')}.
Choose photoCategory from: ${VALID_PHOTO_CATEGORIES.join(' | ')}.
Choose layout from: ${VALID_LAYOUTS.join(' | ')}.

Return ONLY pure JSON:
{
  "title": "Poetic 2-5 word headline",
  "subtitle": "Short date or scene caption e.g. 'Midnight Walk · Vol. 01'",
  "storyNote": "1-3 heartfelt sentences matching the imagined scene",
  "layout": "one of layout",
  "photoCategory": "one of photoCategory",
  "stickers": ["emoji1", "emoji2", "emoji3", "emoji4"],
  "themeName": "Short scenery theme name",
  "themeDescription": "1 sentence mood description",
  "sceneryType": "one of sceneryType",
  "atmosphere": "2-3 words",
  "isDarkScene": true or false,
  "defaultPaper": "one of defaultPaper",
  "headingFont": "one of headingFont",
  "noteFont": "one of noteFont",
  "frameStyle": "one of frameStyle",
  "palette": {
    "coverColor": "#RRGGBB",
    "accentColor": "#RRGGBB",
    "skyTop": "#RRGGBB",
    "skyMid": "#RRGGBB",
    "skyBottom": "#RRGGBB",
    "horizonColor": "#RRGGBB",
    "horizonSecondary": "#RRGGBB",
    "textColor": "#RRGGBB",
    "noteBgColor": "#RRGGBB",
    "tapeColor": "rgba(r,g,b,0.45)"
  },
  "motifs": ["emoji1", "emoji2", "emoji3", "emoji4"]
}`;

  const raw = await queryLocalBrain(systemPrompt, userPrompt);
  const customTheme = normalizeCustomTheme(raw, fallback);
  const stickers = Array.isArray(raw?.stickers)
    ? raw!.stickers.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 4)
    : [];

  return {
    title:
      typeof raw?.title === 'string' && raw.title.trim()
        ? raw.title.trim().slice(0, 48)
        : customTheme.themeName,
    subtitle:
      typeof raw?.subtitle === 'string' && raw.subtitle.trim()
        ? raw.subtitle.trim().slice(0, 40)
        : customTheme.atmosphere,
    storyNote:
      typeof raw?.storyNote === 'string' && raw.storyNote.trim()
        ? raw.storyNote.trim().slice(0, 260)
        : customTheme.themeDescription,
    customTheme,
    stickers: stickers.length > 0 ? stickers : customTheme.motifs.slice(0, 4),
    photoCategory: pickFrom(raw?.photoCategory, VALID_PHOTO_CATEGORIES, fallback.photoCategory),
    layout: pickFrom(raw?.layout, VALID_LAYOUTS, 'hero-polaroid'),
  };
}
