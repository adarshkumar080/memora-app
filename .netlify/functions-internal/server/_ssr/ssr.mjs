import { r as __exportAll } from "../_runtime.mjs";
import { t as require_lib } from "../_libs/mongodb.mjs";
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/index.js
var ssr_exports = /* @__PURE__ */ __exportAll({
	default: () => server_default,
	n: () => diffAlbumOperations,
	r: () => renderErrorPage,
	t: () => applyAlbumOperations
});
var import_lib = require_lib();
var lastCapturedError;
var TTL_MS = 5e3;
function record(error) {
	lastCapturedError = {
		error,
		at: Date.now()
	};
}
var CAUSE_DEPTH_LIMIT = 5;
var DESCRIPTION_LENGTH_LIMIT = 8e3;
function describeError(error) {
	const parts = [];
	let current = error;
	for (let depth = 0; depth < CAUSE_DEPTH_LIMIT && current != null; depth++) {
		if (!(current instanceof Error)) {
			parts.push(typeof current === "string" ? current : safeStringify(current));
			break;
		}
		const label = depth === 0 ? "" : "caused by: ";
		const status = describeStatus(current);
		parts.push(`${label}${current.stack ?? `${current.name}: ${current.message}`}${status}`);
		current = current.cause;
	}
	return parts.join("\n").slice(0, DESCRIPTION_LENGTH_LIMIT);
}
function describeStatus(error) {
	const { status, statusCode } = error;
	const value = status ?? statusCode;
	return typeof value === "number" ? ` (status ${value})` : "";
}
function safeStringify(value) {
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
function isErrorLike(value) {
	return value instanceof Error;
}
var originalConsoleError = console.error.bind(console);
console.error = (...args) => {
	originalConsoleError(...args.map((arg) => {
		if (!isErrorLike(arg)) return arg;
		record(arg);
		return describeError(arg);
	}));
};
if (typeof globalThis.addEventListener === "function") {
	globalThis.addEventListener("error", (event) => record(event.error ?? event));
	globalThis.addEventListener("unhandledrejection", (event) => record(event.reason));
}
function consumeLastCapturedError() {
	if (!lastCapturedError) return void 0;
	if (Date.now() - lastCapturedError.at > TTL_MS) {
		lastCapturedError = void 0;
		return;
	}
	const { error } = lastCapturedError;
	lastCapturedError = void 0;
	return error;
}
function renderErrorPage() {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
var VALID_SCENERY = [
	"aurora",
	"mountains",
	"ocean",
	"blossom",
	"starry",
	"cityrain",
	"sunset",
	"forest",
	"desert",
	"cafe",
	"retro",
	"lavender"
];
var VALID_PAPERS = [
	"paper-cream",
	"paper-grid",
	"paper-kraft",
	"paper-lines",
	"paper-dots",
	"paper-dark"
];
var VALID_FRAMES = [
	"polaroid",
	"filmstrip",
	"rounded",
	"tape-corners"
];
var VALID_HEADING_FONTS = [
	"Playfair Display",
	"Caveat",
	"Space Grotesk",
	"Anton"
];
var VALID_NOTE_FONTS = [
	"Caveat",
	"Playfair Display",
	"Plus Jakarta Sans"
];
var VALID_LAYOUTS = [
	"hero-polaroid",
	"twin-postcards",
	"editorial-quote",
	"filmstrip-story"
];
var VALID_PHOTO_CATEGORIES = [
	"mountains",
	"ocean",
	"blossom",
	"starry",
	"cityrain",
	"sunset",
	"forest",
	"desert",
	"coffee",
	"love",
	"party",
	"city",
	"winter",
	"lavender",
	"retro"
];
function getInferenceEndpoint() {
	return process.env.MEMORA_BRAIN_URL || "http://127.0.0.1:11434";
}
function sanitizeHex(value, fallback) {
	if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) return value.trim();
	return fallback;
}
function pickFrom(value, list, fallback) {
	if (typeof value === "string") {
		const found = list.find((item) => item.toLowerCase() === value.trim().toLowerCase());
		if (found) return found;
	}
	return fallback;
}
function extractJsonObject(raw) {
	if (!raw) return null;
	const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
	try {
		return JSON.parse(cleaned);
	} catch {
		const start = cleaned.indexOf("{");
		const end = cleaned.lastIndexOf("}");
		if (start !== -1 && end > start) try {
			return JSON.parse(cleaned.slice(start, end + 1));
		} catch {
			return null;
		}
		return null;
	}
}
async function resolveActiveModel(baseUrl) {
	if (process.env.MEMORA_BRAIN_MODEL) return process.env.MEMORA_BRAIN_MODEL;
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 2500);
		const resp = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
		clearTimeout(timer);
		if (!resp.ok) return null;
		return (await resp.json()).models?.[0]?.name || null;
	} catch {
		return null;
	}
}
async function queryLocalBrain(systemPrompt, userPrompt) {
	const baseUrl = getInferenceEndpoint();
	const model = await resolveActiveModel(baseUrl);
	if (!model) return null;
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 75e3);
		const response = await fetch(`${baseUrl}/api/chat`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			signal: controller.signal,
			body: JSON.stringify({
				model,
				stream: false,
				format: "json",
				keep_alive: "30m",
				options: {
					temperature: .85,
					num_predict: 1800
				},
				messages: [{
					role: "system",
					content: systemPrompt
				}, {
					role: "user",
					content: userPrompt
				}]
			})
		});
		clearTimeout(timer);
		if (!response.ok) return null;
		const payload = await response.json();
		return extractJsonObject(payload.message?.content || payload.response || "");
	} catch {
		return null;
	}
}
function buildCreativePresetFromPrompt(prompt) {
	const q = prompt.toLowerCase();
	if (/aurora|northern light|iceland|lapland|arctic|glacier|snow|winter/.test(q)) return {
		sceneryType: "aurora",
		themeName: "Emerald Aurora Borealis",
		themeDescription: "Ribbons of emerald and violet light drifting above snow-dusted pine silhouettes and quiet winter stars.",
		atmosphere: "serene nocturnal glow",
		isDarkScene: true,
		defaultPaper: "paper-dark",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#0f293a",
			accentColor: "#34d399",
			skyTop: "#070b19",
			skyMid: "#0f293a",
			skyBottom: "#134e4a",
			horizonColor: "#050a14",
			horizonSecondary: "#0d1f2d",
			textColor: "#ecfdf5",
			noteBgColor: "#0f1d2e",
			tapeColor: "rgba(52, 211, 153, 0.35)"
		},
		motifs: [
			"🌌",
			"❄️",
			"🏔️",
			"✨",
			"🕯️"
		],
		photoCategory: "winter"
	};
	if (/tokyo|cyber|neon|rain|night city|midnight|umbrella|shibuya|seoul|hong kong/.test(q)) return {
		sceneryType: "cityrain",
		themeName: "Midnight Neon Drizzle",
		themeDescription: "Shimmering rain streaks over glowing city reflections, indigo twilight skies, and warm streetlamp bokeh.",
		atmosphere: "cinematic rainy twilight",
		isDarkScene: true,
		defaultPaper: "paper-dark",
		headingFont: "Space Grotesk",
		noteFont: "Caveat",
		frameStyle: "filmstrip",
		palette: {
			coverColor: "#1e1b4b",
			accentColor: "#f472b6",
			skyTop: "#090d1f",
			skyMid: "#1e1b4b",
			skyBottom: "#3b1d5e",
			horizonColor: "#070914",
			horizonSecondary: "#16133a",
			textColor: "#f8fafc",
			noteBgColor: "#171535",
			tapeColor: "rgba(244, 114, 182, 0.4)"
		},
		motifs: [
			"🌧️",
			"🏮",
			"✨",
			"🍜",
			"☂️"
		],
		photoCategory: "cityrain"
	};
	if (/sakura|cherry|blossom|kyoto|japan|spring|petal|temple|matcha/.test(q)) return {
		sceneryType: "blossom",
		themeName: "Kyoto Dawn Blossoms",
		themeDescription: "Soft sakura petals floating across pastel rose skies, misty mountain ridges, and warm parchment notes.",
		atmosphere: "dreamy spring morning",
		isDarkScene: false,
		defaultPaper: "paper-cream",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#d97b93",
			accentColor: "#e07a5f",
			skyTop: "#fff1f5",
			skyMid: "#ffe4ec",
			skyBottom: "#fde2d0",
			horizonColor: "#8d5b6c",
			horizonSecondary: "#bc8897",
			textColor: "#3a2229",
			noteBgColor: "#fff9fb",
			tapeColor: "rgba(244, 172, 194, 0.55)"
		},
		motifs: [
			"🌸",
			"🍵",
			"🎋",
			"✨",
			"🕊️"
		],
		photoCategory: "blossom"
	};
	if (/lavender|meadow|provence|violet|purple|garden|butterfly|flower/.test(q)) return {
		sceneryType: "lavender",
		themeName: "Twilight Lavender Fields",
		themeDescription: "Rolling violet hills bathed in lilac mist, sunlit wildflower air, and delicate handwritten keepsakes.",
		atmosphere: "soft botanical breeze",
		isDarkScene: false,
		defaultPaper: "paper-cream",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "tape-corners",
		palette: {
			coverColor: "#7c5cbf",
			accentColor: "#9f7aea",
			skyTop: "#f5f0ff",
			skyMid: "#e9ddff",
			skyBottom: "#fde8f3",
			horizonColor: "#5b3f8c",
			horizonSecondary: "#8669b8",
			textColor: "#2d1e46",
			noteBgColor: "#fcfaff",
			tapeColor: "rgba(167, 139, 250, 0.45)"
		},
		motifs: [
			"🪻",
			"🦋",
			"✨",
			"🌿",
			"💌"
		],
		photoCategory: "lavender"
	};
	if (/star|galaxy|space|cosmos|nebula|moon|astro|camp|desert night/.test(q)) return {
		sceneryType: "starry",
		themeName: "Velvet Starlight Camp",
		themeDescription: "Deep celestial indigo sprinkled with golden constellations, crescent moonlight, and quiet fireside tales.",
		atmosphere: "celestial midnight",
		isDarkScene: true,
		defaultPaper: "paper-dark",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#1b264f",
			accentColor: "#fbbf24",
			skyTop: "#060918",
			skyMid: "#131d42",
			skyBottom: "#273063",
			horizonColor: "#080c1c",
			horizonSecondary: "#161e3d",
			textColor: "#fefce8",
			noteBgColor: "#111834",
			tapeColor: "rgba(251, 191, 36, 0.35)"
		},
		motifs: [
			"🌙",
			"✨",
			"🪐",
			"🔭",
			"🔥"
		],
		photoCategory: "starry"
	};
	if (/ocean|sea|beach|island|surf|coastal|bali|maldives|goa|amalfi|wave/.test(q)) return {
		sceneryType: "ocean",
		themeName: "Sunlit Turquoise Cove",
		themeDescription: "Crystal turquoise waves rolling against warm seafoam mist, salty sunshine, and breezy coastal postcards.",
		atmosphere: "breezy coastal daylight",
		isDarkScene: false,
		defaultPaper: "paper-grid",
		headingFont: "Space Grotesk",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#0e7490",
			accentColor: "#f59e0b",
			skyTop: "#e0f7fa",
			skyMid: "#bae6fd",
			skyBottom: "#fef3c7",
			horizonColor: "#0c5970",
			horizonSecondary: "#238ca6",
			textColor: "#0f2f3b",
			noteBgColor: "#ffffff",
			tapeColor: "rgba(56, 189, 248, 0.4)"
		},
		motifs: [
			"🌊",
			"🐚",
			"☀️",
			"⛵",
			"🌴"
		],
		photoCategory: "ocean"
	};
	if (/mountain|alps|hike|trek|cabin|valley|peak|pine|mist|lak|kashmir|ladakh/.test(q)) return {
		sceneryType: "mountains",
		themeName: "Misty Alpine Ridge",
		themeDescription: "Crisp layered mountain peaks emerging from morning fog with amber sunbeams and pine-scented air.",
		atmosphere: "crisp alpine dawn",
		isDarkScene: false,
		defaultPaper: "paper-kraft",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "tape-corners",
		palette: {
			coverColor: "#2d5a4c",
			accentColor: "#d97706",
			skyTop: "#e7eef4",
			skyMid: "#f6ebd8",
			skyBottom: "#fde0c2",
			horizonColor: "#25433b",
			horizonSecondary: "#4c7065",
			textColor: "#1f2d27",
			noteBgColor: "#fdfaf3",
			tapeColor: "rgba(217, 119, 6, 0.35)"
		},
		motifs: [
			"🏔️",
			"🌲",
			"🧭",
			"☕",
			"✨"
		],
		photoCategory: "mountains"
	};
	if (/desert|dune|sahara|canyon|morocco|rajasthan|golden sand/.test(q)) return {
		sceneryType: "desert",
		themeName: "Saffron Dune Horizon",
		themeDescription: "Sculpted terracotta sand dunes glowing under a molten amber sun and warm Moroccan spice tones.",
		atmosphere: "warm golden mirage",
		isDarkScene: false,
		defaultPaper: "paper-kraft",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "rounded",
		palette: {
			coverColor: "#b45309",
			accentColor: "#e07a5f",
			skyTop: "#fef3c7",
			skyMid: "#fed7aa",
			skyBottom: "#fdba74",
			horizonColor: "#7c2d12",
			horizonSecondary: "#b45309",
			textColor: "#431407",
			noteBgColor: "#fffbeb",
			tapeColor: "rgba(245, 158, 11, 0.45)"
		},
		motifs: [
			"🐪",
			"☀️",
			"🏜️",
			"✨",
			"🧿"
		],
		photoCategory: "desert"
	};
	if (/forest|woods|jungle|botanical|emerald|moss|fern|firefl|cottage/.test(q)) return {
		sceneryType: "forest",
		themeName: "Enchanted Moss Canopy",
		themeDescription: "Dappled sunlight filtering through ancient emerald evergreens with glowing golden fireflies at dusk.",
		atmosphere: "woodland sanctuary",
		isDarkScene: false,
		defaultPaper: "paper-cream",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "tape-corners",
		palette: {
			coverColor: "#3a5a40",
			accentColor: "#a3b18a",
			skyTop: "#edf5ec",
			skyMid: "#dcead7",
			skyBottom: "#f4efe0",
			horizonColor: "#243b29",
			horizonSecondary: "#476b4c",
			textColor: "#1b2e1e",
			noteBgColor: "#fafcf8",
			tapeColor: "rgba(132, 169, 140, 0.45)"
		},
		motifs: [
			"🌿",
			"🍄",
			"✨",
			"🦌",
			"🍃"
		],
		photoCategory: "forest"
	};
	if (/cafe|coffee|paris|bakery|autumn|bookshop|library|cozy|croissant/.test(q)) return {
		sceneryType: "cafe",
		themeName: "Amber Café & Parchment",
		themeDescription: "Warm amber pendant lights, roasted espresso aroma, crisp autumn paper, and handwritten café notes.",
		atmosphere: "intimate café warmth",
		isDarkScene: false,
		defaultPaper: "paper-kraft",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#7f5539",
			accentColor: "#b08968",
			skyTop: "#f8efe4",
			skyMid: "#efe0ce",
			skyBottom: "#e6ccb2",
			horizonColor: "#583101",
			horizonSecondary: "#8c5e3c",
			textColor: "#2f1b0c",
			noteBgColor: "#fffcf7",
			tapeColor: "rgba(212, 163, 115, 0.5)"
		},
		motifs: [
			"☕",
			"🥐",
			"🍂",
			"📖",
			"✨"
		],
		photoCategory: "coffee"
	};
	if (/retro|vintage|90s|80s|vinyl|film|cassette|arcade|polaroid|nostalg/.test(q)) return {
		sceneryType: "retro",
		themeName: "Kodak Filmstrip Memories",
		themeDescription: "Warm analog sunset stripes, nostalgic 35mm film margins, and sun-faded mustard & coral tones.",
		atmosphere: "analog 35mm nostalgia",
		isDarkScene: false,
		defaultPaper: "paper-dots",
		headingFont: "Anton",
		noteFont: "Caveat",
		frameStyle: "filmstrip",
		palette: {
			coverColor: "#c2410c",
			accentColor: "#eab308",
			skyTop: "#fef9c3",
			skyMid: "#fed7aa",
			skyBottom: "#fecaca",
			horizonColor: "#7c2d12",
			horizonSecondary: "#c2410c",
			textColor: "#29150b",
			noteBgColor: "#fffdf5",
			tapeColor: "rgba(234, 179, 8, 0.45)"
		},
		motifs: [
			"🎞️",
			"📻",
			"🕶️",
			"✨",
			"💿"
		],
		photoCategory: "retro"
	};
	return {
		sceneryType: "sunset",
		themeName: "Golden Hour Horizon",
		themeDescription: "Honeyed dusk light melting across warm coral clouds, gentle ridges, and timeless keepsake frames.",
		atmosphere: "radiant golden dusk",
		isDarkScene: false,
		defaultPaper: "paper-cream",
		headingFont: "Playfair Display",
		noteFont: "Caveat",
		frameStyle: "polaroid",
		palette: {
			coverColor: "#c2593f",
			accentColor: "#f4a261",
			skyTop: "#fff0e5",
			skyMid: "#ffd6ba",
			skyBottom: "#ffb5a7",
			horizonColor: "#6d3b32",
			horizonSecondary: "#a45d4f",
			textColor: "#2b1915",
			noteBgColor: "#fffaf5",
			tapeColor: "rgba(244, 162, 97, 0.48)"
		},
		motifs: [
			"☀️",
			"✨",
			"❤️",
			"📸",
			"🕊️"
		],
		photoCategory: "sunset"
	};
}
function normalizeCustomTheme(rawTheme, fallback) {
	if (!rawTheme) return {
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
		motifs: fallback.motifs
	};
	const rawPalette = rawTheme.palette || rawTheme;
	const sceneryType = pickFrom(rawTheme.sceneryType, VALID_SCENERY, fallback.sceneryType);
	const isDarkScene = typeof rawTheme.isDarkScene === "boolean" ? rawTheme.isDarkScene : [
		"aurora",
		"starry",
		"cityrain"
	].includes(sceneryType);
	const motifsRaw = Array.isArray(rawTheme.motifs) ? rawTheme.motifs.filter((x) => typeof x === "string" && x.trim().length > 0).slice(0, 6) : [];
	return {
		themeName: typeof rawTheme.themeName === "string" && rawTheme.themeName.trim() ? rawTheme.themeName.trim().slice(0, 48) : fallback.themeName,
		themeDescription: typeof rawTheme.themeDescription === "string" && rawTheme.themeDescription.trim() ? rawTheme.themeDescription.trim().slice(0, 220) : fallback.themeDescription,
		sceneryType,
		atmosphere: typeof rawTheme.atmosphere === "string" && rawTheme.atmosphere.trim() ? rawTheme.atmosphere.trim().slice(0, 40) : fallback.atmosphere,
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
			tapeColor: typeof rawPalette.tapeColor === "string" && rawPalette.tapeColor.trim() ? rawPalette.tapeColor.trim() : fallback.palette.tapeColor
		},
		motifs: motifsRaw.length >= 2 ? motifsRaw : fallback.motifs
	};
}
async function composeAlbumThemeServer(prompt, preferences) {
	const fullBrief = [
		prompt.trim(),
		preferences?.scenery ? `Preferred scenery/setting: ${preferences.scenery}` : "",
		preferences?.lighting ? `Lighting/time of day: ${preferences.lighting}` : "",
		preferences?.mood ? `Emotional atmosphere: ${preferences.mood}` : ""
	].filter(Boolean).join(". ");
	const fallback = buildCreativePresetFromPrompt(fullBrief || "Warm golden memories");
	const raw = await queryLocalBrain("You are an imaginative visual art director for a luxury digital scrapbook app called MEMORA. Output ONLY valid JSON adhering strictly to the requested schema.", `Imagine and design a rich, custom scenery-driven scrapbook theme based on this person's imagination and preferences:
"${fullBrief}"

Create a deeply atmospheric visual world (custom sky gradients, horizon silhouettes, typography, frame style, and 3 cohesive story pages). Make sure textColor has strong contrast against skyTop/skyMid/noteBgColor!
Choose sceneryType from: ${VALID_SCENERY.join(" | ")}.
Choose defaultPaper from: ${VALID_PAPERS.join(" | ")}.
Choose headingFont from: ${VALID_HEADING_FONTS.join(" | ")}.
Choose noteFont from: ${VALID_NOTE_FONTS.join(" | ")}.
Choose frameStyle from: ${VALID_FRAMES.join(" | ")}.
Choose photoCategory from: ${VALID_PHOTO_CATEGORIES.join(" | ")}.
Choose layout from: ${VALID_LAYOUTS.join(" | ")}.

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
}`);
	const theme = normalizeCustomTheme(raw, fallback);
	const rawPages = Array.isArray(raw?.starterPages) ? raw.starterPages : [];
	const defaultLayouts = [
		"hero-polaroid",
		"twin-postcards",
		"filmstrip-story"
	];
	const fallbackPages = [
		{
			title: theme.themeName,
			subtitle: "Opening Scenery",
			quote: theme.themeDescription,
			layout: "hero-polaroid"
		},
		{
			title: "Moments in the Glow",
			subtitle: "Chapter II",
			quote: `Captured beneath ${theme.atmosphere} — every frame holding the warmth and wonder of "${prompt.slice(0, 48)}".`,
			layout: "twin-postcards"
		},
		{
			title: "Keepsake Notes",
			subtitle: "Forever Kept",
			quote: "Little fragments of light, color, and laughter saved in our private notebook.",
			layout: "filmstrip-story"
		}
	];
	return {
		theme,
		starterPages: [
			0,
			1,
			2
		].map((idx) => {
			const p = rawPages[idx] || {};
			const fb = fallbackPages[idx];
			const stickers = Array.isArray(p.suggestedStickers) ? p.suggestedStickers.filter((s) => typeof s === "string" && s.trim().length > 0).slice(0, 4) : [];
			return {
				title: typeof p.title === "string" && p.title.trim() ? p.title.trim().slice(0, 42) : fb.title,
				subtitle: typeof p.subtitle === "string" && p.subtitle.trim() ? p.subtitle.trim().slice(0, 36) : fb.subtitle,
				quote: typeof p.quote === "string" && p.quote.trim() ? p.quote.trim().slice(0, 240) : fb.quote,
				sceneryType: pickFrom(p.sceneryType, VALID_SCENERY, theme.sceneryType),
				background: pickFrom(p.background, VALID_PAPERS, theme.defaultPaper),
				layout: pickFrom(p.layout, VALID_LAYOUTS, defaultLayouts[idx]),
				suggestedStickers: stickers.length > 0 ? stickers : theme.motifs.slice(0, 3),
				photoCategory: pickFrom(p.photoCategory, VALID_PHOTO_CATEGORIES, fallback.photoCategory)
			};
		})
	};
}
async function composeSinglePageServer(prompt) {
	const fallback = buildCreativePresetFromPrompt(prompt);
	const raw = await queryLocalBrain("You are a creative scrapbook page designer for MEMORA. Output ONLY valid JSON matching the exact schema.", `Design a vivid single scrapbook page spread based on this memory or scene:
"${prompt}"

Choose sceneryType from: ${VALID_SCENERY.join(" | ")}.
Choose defaultPaper from: ${VALID_PAPERS.join(" | ")}.
Choose headingFont from: ${VALID_HEADING_FONTS.join(" | ")}.
Choose noteFont from: ${VALID_NOTE_FONTS.join(" | ")}.
Choose frameStyle from: ${VALID_FRAMES.join(" | ")}.
Choose photoCategory from: ${VALID_PHOTO_CATEGORIES.join(" | ")}.
Choose layout from: ${VALID_LAYOUTS.join(" | ")}.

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
}`);
	const customTheme = normalizeCustomTheme(raw, fallback);
	const stickers = Array.isArray(raw?.stickers) ? raw.stickers.filter((s) => typeof s === "string" && s.trim().length > 0).slice(0, 4) : [];
	return {
		title: typeof raw?.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 48) : customTheme.themeName,
		subtitle: typeof raw?.subtitle === "string" && raw.subtitle.trim() ? raw.subtitle.trim().slice(0, 40) : customTheme.atmosphere,
		storyNote: typeof raw?.storyNote === "string" && raw.storyNote.trim() ? raw.storyNote.trim().slice(0, 260) : customTheme.themeDescription,
		customTheme,
		stickers: stickers.length > 0 ? stickers : customTheme.motifs.slice(0, 4),
		photoCategory: pickFrom(raw?.photoCategory, VALID_PHOTO_CATEGORIES, fallback.photoCategory),
		layout: pickFrom(raw?.layout, VALID_LAYOUTS, "hero-polaroid")
	};
}
var DEFAULT_DB_NAME = "memora";
var mongoGlobal = globalThis;
function readEnvValue(env, key) {
	if (env && typeof env === "object") {
		const val = env[key];
		if (typeof val === "string" && val.trim().length > 0) return val.trim();
	}
	const val = process.env[key];
	return typeof val === "string" && val.trim().length > 0 ? val.trim() : void 0;
}
function getMongoUri(env) {
	const uri = readEnvValue(env, "MONGODB_URI") ?? readEnvValue(env, "MEMORA_APP_MONGODB_URI");
	if (!uri) throw new Error("Missing MONGODB_URI environment variable. Set MONGODB_URI (or MEMORA_APP_MONGODB_URI) in .env or deployment settings.");
	return uri;
}
async function getMongoClient(env) {
	const uri = getMongoUri(env);
	if (!mongoGlobal.__memoraMongoClientPromise || mongoGlobal.__memoraMongoUri !== uri) {
		const client = new import_lib.MongoClient(uri, {
			maxPoolSize: 10,
			serverSelectionTimeoutMS: 8e3
		});
		mongoGlobal.__memoraMongoUri = uri;
		mongoGlobal.__memoraMongoIndexesReady = void 0;
		mongoGlobal.__memoraMongoClientPromise = client.connect().catch((err) => {
			mongoGlobal.__memoraMongoClientPromise = void 0;
			mongoGlobal.__memoraMongoIndexesReady = void 0;
			throw err;
		});
	}
	return mongoGlobal.__memoraMongoClientPromise;
}
var LEGACY_INDEX_DROPS = [
	{
		collection: "referral_codes",
		index: "userId_1"
	},
	{
		collection: "referral_conversions",
		index: "referredUserId_1"
	},
	{
		collection: "referral_conversions",
		index: "referrerUserId_1"
	},
	{
		collection: "referral_rewards",
		index: "referrerUserId_1_couponCode_1"
	},
	{
		collection: "referral_milestone_rewards",
		index: "userId_1_milestone_1"
	},
	{
		collection: "payments",
		index: "razorpayOrderId_1"
	},
	{
		collection: "payments",
		index: "userId_1"
	},
	{
		collection: "subscriptions",
		index: "userId_1_status_1"
	},
	{
		collection: "promo_redemptions",
		index: "userId_1_code_1"
	},
	{
		collection: "promo_redemptions",
		index: "code_1_userId_1"
	}
];
function autoIndexName(keys) {
	return Object.entries(keys).map(([field, direction]) => `${field}_${direction}`).join("_");
}
async function ensureIndex(collectionName, db, keys, options = {}) {
	const collection = db.collection(collectionName);
	try {
		await collection.createIndex(keys, options);
	} catch (error) {
		const code = error?.code;
		if (code === 85 || code === 86) try {
			await collection.dropIndex(autoIndexName(keys));
			await collection.createIndex(keys, options);
			return;
		} catch (retryError) {
			console.error(`[MongoDB] Unable to rebuild index on ${collectionName}:`, retryError);
			return;
		}
		console.error(`[MongoDB] Unable to create index on ${collectionName}:`, error);
	}
}
async function ensureIndexes(db) {
	for (const { collection, index } of LEGACY_INDEX_DROPS) await db.collection(collection).dropIndex(index).catch(() => void 0);
	await ensureIndex("users", db, { userId: 1 }, { unique: true });
	await ensureIndex("users", db, { email: 1 }, { unique: true });
	await ensureIndex("sessions", db, { tokenHash: 1 }, { unique: true });
	await ensureIndex("sessions", db, { expiresAt: 1 }, { expireAfterSeconds: 0 });
	await ensureIndex("user_roles", db, {
		userId: 1,
		role: 1
	}, { unique: true });
	await ensureIndex("albums", db, { id: 1 }, { unique: true });
	await ensureIndex("albums", db, { inviteCode: 1 });
	await ensureIndex("albums", db, { memberIds: 1 });
	await ensureIndex("custom_stickers", db, {
		userId: 1,
		id: 1
	}, { unique: true });
	await ensureIndex("album_messages", db, { id: 1 }, { unique: true });
	await ensureIndex("album_messages", db, {
		albumId: 1,
		createdAt: 1
	});
	await ensureIndex("media", db, { sha256: 1 }, {
		unique: true,
		sparse: true
	});
	await ensureIndex("referral_codes", db, { user_id: 1 }, { unique: true });
	await ensureIndex("referral_codes", db, { code: 1 }, { unique: true });
	await ensureIndex("referral_conversions", db, { referred_user_id: 1 }, { unique: true });
	await ensureIndex("referral_conversions", db, { referrer_user_id: 1 });
	await ensureIndex("referral_rewards", db, { id: 1 }, { unique: true });
	await ensureIndex("referral_rewards", db, {
		referrer_user_id: 1,
		coupon_code: 1
	}, { unique: true });
	await ensureIndex("referral_milestone_rewards", db, {
		user_id: 1,
		milestone: 1
	}, { unique: true });
	await ensureIndex("promo_codes", db, { code: 1 }, { unique: true });
	await ensureIndex("promo_redemptions", db, {
		user_id: 1,
		code: 1
	}, { unique: true });
	await ensureIndex("payments", db, { razorpay_order_id: 1 }, { unique: true });
	await ensureIndex("payments", db, { user_id: 1 });
	await ensureIndex("subscriptions", db, { id: 1 }, { unique: true });
	await ensureIndex("subscriptions", db, {
		user_id: 1,
		status: 1
	});
	await ensureIndex("student_verifications", db, {
		user_id: 1,
		status: 1
	});
	await ensureIndex("student_verifications", db, {
		userId: 1,
		status: 1
	});
	await ensureIndex("webhook_events", db, { id: 1 }, { unique: true });
}
async function getMongoDb(env) {
	const client = await getMongoClient(env);
	const defaultDb = client.db();
	const db = !defaultDb.databaseName || defaultDb.databaseName === "test" ? client.db(DEFAULT_DB_NAME) : defaultDb;
	if (!mongoGlobal.__memoraMongoIndexesReady) mongoGlobal.__memoraMongoIndexesReady = ensureIndexes(db).catch((err) => {
		mongoGlobal.__memoraMongoIndexesReady = void 0;
		throw err;
	});
	await mongoGlobal.__memoraMongoIndexesReady;
	return db;
}
var WINDOW_MS = 6e4;
var MAX_REQUESTS = 20;
var buckets = /* @__PURE__ */ new Map();
function isRateLimited(request, maxRequests = MAX_REQUESTS) {
	const ip = (request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown").slice(0, 64);
	const now = Date.now();
	const bucket = (buckets.get(ip) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
	if (bucket.length >= maxRequests) {
		buckets.set(ip, bucket);
		return true;
	}
	bucket.push(now);
	buckets.set(ip, bucket);
	if (buckets.size > 5e3) {
		for (const [key, stamps] of buckets) if (stamps.every((stamp) => now - stamp >= WINDOW_MS)) buckets.delete(key);
	}
	return false;
}
var SEEDED_LIFETIME_PROMO_CODE = "FOR-U<3";
function jsonResponse$2(body, status = 200) {
	return Response.json(body, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
function hashToken(token) {
	return createHash("sha256").update(token).digest("hex");
}
function hashPassword(password) {
	const salt = randomBytes(16).toString("hex");
	return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
function verifyPassword(password, storedHash) {
	const parts = storedHash.split(":");
	const salt = parts[0];
	const hexKey = parts[1];
	if (!salt || !hexKey) return false;
	try {
		const derived = scryptSync(password, salt, 64);
		const stored = Buffer.from(hexKey, "hex");
		if (derived.length !== stored.length) return false;
		return timingSafeEqual(derived, stored);
	} catch {
		return false;
	}
}
function getBearerTokenFromRequest(request) {
	return (request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i))?.[1]?.trim() || null;
}
async function seedDefaultPromoCodeIfNeeded(db) {
	const promoCol = db.collection("promo_codes");
	if (await promoCol.findOne({ code: SEEDED_LIFETIME_PROMO_CODE }, { projection: { _id: 1 } })) return;
	await promoCol.updateOne({ code: SEEDED_LIFETIME_PROMO_CODE }, { $setOnInsert: {
		code: SEEDED_LIFETIME_PROMO_CODE,
		plan_id: "premium",
		free_days: null,
		max_redemptions: null,
		starts_at: (/* @__PURE__ */ new Date()).toISOString(),
		expires_at: null,
		active: true,
		created_by: null,
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	} }, { upsert: true }).catch(() => void 0);
}
async function getPlanForUserMongo(db, userId) {
	const subsCol = db.collection("subscriptions");
	const redemptionsCol = db.collection("promo_redemptions");
	const promoCol = db.collection("promo_codes");
	const activeSubs = await subsCol.find({
		user_id: userId,
		status: "active"
	}).toArray();
	const nowMs = Date.now();
	const validSubs = [];
	for (const sub of activeSubs) {
		if (sub.expires_at !== null) {
			if (new Date(sub.expires_at).getTime() > nowMs) validSubs.push(sub);
			continue;
		}
		const redemption = await redemptionsCol.findOne({ subscription_id: sub.id });
		if (!redemption) {
			validSubs.push(sub);
			continue;
		}
		if ((await promoCol.findOne({ code: redemption.code }))?.active) validSubs.push(sub);
	}
	if (validSubs.length === 0) return {
		plan: "free",
		expires_at: null
	};
	validSubs.sort((a, b) => {
		const rankA = a.plan_id === "premium" ? 2 : 1;
		const rankB = b.plan_id === "premium" ? 2 : 1;
		if (rankA !== rankB) return rankB - rankA;
		if (a.expires_at === null && b.expires_at !== null) return -1;
		if (b.expires_at === null && a.expires_at !== null) return 1;
		if (a.expires_at === null && b.expires_at === null) return 0;
		return new Date(b.expires_at).getTime() - new Date(a.expires_at).getTime();
	});
	const best = validSubs[0];
	if (validSubs.some((s) => s.plan_id === best.plan_id && s.expires_at === null)) return {
		plan: best.plan_id,
		expires_at: null
	};
	const maxExpiry = validSubs.filter((s) => s.plan_id === best.plan_id && s.expires_at !== null).map((s) => s.expires_at).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;
	return {
		plan: best.plan_id,
		expires_at: maxExpiry
	};
}
async function recordVerifiedReferralMongo(db, newUserId, code) {
	const normalized = code.trim().toUpperCase();
	if (!normalized) return;
	const referralCodesCol = db.collection("referral_codes");
	const conversionsCol = db.collection("referral_conversions");
	const rewardsCol = db.collection("referral_rewards");
	const milestonesCol = db.collection("referral_milestone_rewards");
	const subsCol = db.collection("subscriptions");
	if (await conversionsCol.findOne({ referred_user_id: newUserId }, { projection: { _id: 1 } })) return;
	const codeDoc = await referralCodesCol.findOne({ code: normalized });
	if (!codeDoc || codeDoc.user_id === newUserId) return;
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	try {
		await conversionsCol.insertOne({
			referred_user_id: newUserId,
			referrer_user_id: codeDoc.user_id,
			referral_code: normalized,
			verified_at: nowIso
		});
	} catch (error) {
		if (error?.code === 11e3) return;
		throw error;
	}
	const discountPercent = Math.floor(Math.random() * 6) + 5;
	const expiresAt = new Date(Date.now() + 15552e6).toISOString();
	const couponCode = `REF-${randomBytes(4).toString("hex").toUpperCase()}`;
	await rewardsCol.insertOne({
		id: randomUUID(),
		referrer_user_id: codeDoc.user_id,
		conversion_user_id: newUserId,
		coupon_code: couponCode,
		discount_percent: discountPercent,
		expires_at: expiresAt,
		redeemed_at: null,
		reserved_order_id: null,
		reserved_until: null,
		created_at: nowIso
	}).catch(() => void 0);
	if (await conversionsCol.countDocuments({ referrer_user_id: codeDoc.user_id }) >= 15) {
		if (!await milestonesCol.findOne({
			user_id: codeDoc.user_id,
			milestone: 15
		})) {
			const subscriptionId = randomUUID();
			const milestoneExpiry = new Date(Date.now() + 2592e6).toISOString();
			await subsCol.insertOne({
				id: subscriptionId,
				user_id: codeDoc.user_id,
				plan_id: "premium",
				status: "active",
				amount: 0,
				original_amount: 0,
				currency: "INR",
				started_at: nowIso,
				expires_at: milestoneExpiry
			});
			await milestonesCol.insertOne({
				id: randomUUID(),
				user_id: codeDoc.user_id,
				milestone: 15,
				subscription_id: subscriptionId,
				created_at: nowIso
			}).catch(() => void 0);
		}
	}
}
async function buildClientUserProfile(db, user) {
	const [roleDocs, planInfo, studentDoc] = await Promise.all([
		db.collection("user_roles").find({ userId: user.userId }).toArray(),
		getPlanForUserMongo(db, user.userId),
		db.collection("student_verifications").findOne({
			userId: user.userId,
			status: "approved"
		})
	]);
	const isAdmin = roleDocs.some((r) => r.role === "admin");
	return {
		id: user.userId,
		email: user.email,
		displayName: user.displayName,
		...user.phoneNumber ? { phoneNumber: user.phoneNumber } : {},
		...user.bio ? { bio: user.bio } : {},
		...user.avatarUrl ? { avatarUrl: user.avatarUrl } : {},
		role: isAdmin ? "admin" : "user",
		plan: planInfo.plan,
		...planInfo.expires_at ? { planExpiresAt: planInfo.expires_at } : {},
		isStudentVerified: Boolean(studentDoc)
	};
}
async function authenticateMongoRequest(request, env) {
	const token = getBearerTokenFromRequest(request);
	if (!token) return null;
	const db = await getMongoDb(env);
	const tokenHash = hashToken(token);
	const session = await db.collection("sessions").findOne({ tokenHash });
	if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return null;
	const user = await db.collection("users").findOne({ userId: session.userId });
	if (!user) return null;
	return {
		id: user.userId,
		email: user.email,
		emailConfirmed: user.emailConfirmed,
		userMetadata: {
			display_name: user.displayName,
			...user.phoneNumber ? { phone_number: user.phoneNumber } : {},
			...user.bio ? { bio: user.bio } : {},
			...user.avatarUrl ? { avatar_url: user.avatarUrl } : {},
			...user.referralCodeUsed ? { referral_code: user.referralCodeUsed } : {}
		}
	};
}
async function createSessionForUser(db, userId) {
	const rawToken = randomBytes(32).toString("hex");
	const tokenHash = hashToken(rawToken);
	const now = /* @__PURE__ */ new Date();
	const expiresAt = new Date(now.getTime() + 2592e6);
	await db.collection("sessions").insertOne({
		tokenHash,
		userId,
		createdAt: now.toISOString(),
		expiresAt
	});
	return rawToken;
}
async function handleAuthRequest(request, env) {
	try {
		const url = new URL(request.url);
		if (request.method === "POST" && isRateLimited(request)) return jsonResponse$2({ error: "Too many attempts. Please wait a minute and try again." }, 429);
		const db = await getMongoDb(env);
		await seedDefaultPromoCodeIfNeeded(db);
		if (url.pathname === "/api/auth/session" && request.method === "GET") {
			const token = getBearerTokenFromRequest(request);
			if (!token) return jsonResponse$2({ session: null });
			const tokenHash = hashToken(token);
			const session = await db.collection("sessions").findOne({ tokenHash });
			if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return jsonResponse$2({ session: null });
			const user = await db.collection("users").findOne({ userId: session.userId });
			if (!user) return jsonResponse$2({ session: null });
			return jsonResponse$2({ session: {
				access_token: token,
				user: await buildClientUserProfile(db, user)
			} });
		}
		if (url.pathname === "/api/auth/signup" && request.method === "POST") {
			const body = await request.json();
			const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
			const password = typeof body.password === "string" ? body.password : "";
			const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
			const referralCode = typeof body.referralCode === "string" ? body.referralCode.trim().toUpperCase() : "";
			if (!email || !email.includes("@")) return jsonResponse$2({ error: "Please enter a valid email address." }, 400);
			if (password.length < 6) return jsonResponse$2({ error: "Password must be at least 6 characters." }, 400);
			if (!displayName) return jsonResponse$2({ error: "Please enter your name." }, 400);
			const usersCol = db.collection("users");
			if (await usersCol.findOne({ email })) return jsonResponse$2({ error: "An account with this email already exists." }, 409);
			const userId = randomUUID();
			const nowIso = (/* @__PURE__ */ new Date()).toISOString();
			const newUser = {
				userId,
				email,
				displayName,
				...referralCode ? { referralCodeUsed: referralCode } : {},
				passwordHash: hashPassword(password),
				emailConfirmed: true,
				createdAt: nowIso,
				updatedAt: nowIso
			};
			await usersCol.insertOne(newUser);
			if (referralCode) await recordVerifiedReferralMongo(db, userId, referralCode);
			return jsonResponse$2({ session: {
				access_token: await createSessionForUser(db, userId),
				user: await buildClientUserProfile(db, newUser)
			} }, 201);
		}
		if (url.pathname === "/api/auth/signin" && request.method === "POST") {
			const body = await request.json();
			const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
			const password = typeof body.password === "string" ? body.password : "";
			if (!email || !password) return jsonResponse$2({ error: "Please enter an email and password." }, 400);
			const user = await db.collection("users").findOne({ email });
			if (!user || !verifyPassword(password, user.passwordHash)) return jsonResponse$2({ error: "Invalid email or password." }, 401);
			return jsonResponse$2({ session: {
				access_token: await createSessionForUser(db, user.userId),
				user: await buildClientUserProfile(db, user)
			} });
		}
		if (url.pathname === "/api/auth/signout" && request.method === "POST") {
			const token = getBearerTokenFromRequest(request);
			if (token) await db.collection("sessions").deleteOne({ tokenHash: hashToken(token) });
			return jsonResponse$2({ ok: true });
		}
		if (url.pathname === "/api/auth/profile" && request.method === "PATCH") {
			const authUser = await authenticateMongoRequest(request, env);
			if (!authUser) return jsonResponse$2({ error: "Sign in again before updating your profile." }, 401);
			const body = await request.json();
			const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
			if (!displayName) return jsonResponse$2({ error: "Please enter your name." }, 400);
			const phoneNumber = typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
			const bio = typeof body.bio === "string" ? body.bio.trim() : "";
			const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : void 0;
			const usersCol = db.collection("users");
			await usersCol.updateOne({ userId: authUser.id }, { $set: {
				displayName,
				phoneNumber,
				bio,
				...avatarUrl !== void 0 ? { avatarUrl } : {},
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			} });
			const updated = await usersCol.findOne({ userId: authUser.id });
			if (!updated) return jsonResponse$2({ error: "Account not found." }, 404);
			return jsonResponse$2({ user: await buildClientUserProfile(db, updated) });
		}
		if (url.pathname === "/api/auth/forgot-password" && request.method === "POST") {
			const body = await request.json();
			if (!(typeof body.email === "string" ? body.email.trim().toLowerCase() : "")) return jsonResponse$2({ error: "Please enter your email address." }, 400);
			return jsonResponse$2({
				ok: true,
				message: "If an account matches this email, recovery instructions have been registered."
			});
		}
		return jsonResponse$2({ error: "Auth route not found." }, 404);
	} catch (error) {
		console.error("[MongoDB Auth API]", error);
		return jsonResponse$2({ error: "Authentication request failed. Please try again." }, 500);
	}
}
var PLAN_PRICES = {
	plus: 149,
	premium: 249
};
var CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function failure(status, message) {
	return Object.assign(new Error(message), { status });
}
function envValue(env, key) {
	if (env && typeof env === "object") {
		const value = env[key];
		if (typeof value === "string" && value.length > 0) return value;
	}
	const value = process.env[key];
	return value && value.length > 0 ? value : void 0;
}
function jsonResponse$1(body, status = 200) {
	return Response.json(body, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
async function readJson(request) {
	try {
		const value = await request.json();
		if (value && typeof value === "object" && !Array.isArray(value)) return value;
	} catch {
		throw failure(400, "Request body must be valid JSON.");
	}
	throw failure(400, "Request body must be a JSON object.");
}
async function requireConfirmedUser(request, env) {
	const user = await authenticateMongoRequest(request, env);
	if (!user) throw failure(401, "Please sign in to continue.");
	if (!user.emailConfirmed) throw failure(403, "Please verify your email address before using referrals or billing.");
	return user;
}
function randomCode(length) {
	const values = new Uint8Array(length);
	crypto.getRandomValues(values);
	return Array.from(values, (value) => CODE_CHARACTERS[value % 32]).join("");
}
async function hmacSha256Hex(secret, value) {
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
	return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function safeEqual(left, right) {
	if (left.length !== right.length) return false;
	let mismatch = 0;
	for (let index = 0; index < left.length; index += 1) mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
	return mismatch === 0;
}
async function createOrReadReferralCode(db, userId) {
	const col = db.collection("referral_codes");
	const existing = await col.findOne({ user_id: userId });
	if (existing?.code) return existing.code;
	const code = `MEM${randomCode(8)}`;
	try {
		await col.insertOne({
			user_id: userId,
			code,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		});
		return code;
	} catch (error) {
		if (error?.code === 11e3) {
			const raced = await col.findOne({ user_id: userId });
			if (raced?.code) return raced.code;
		}
		console.error("Unable to create referral code:", error);
		throw failure(503, "Unable to create a referral link right now.");
	}
}
async function getReferralDetails(db, user) {
	const code = await createOrReadReferralCode(db, user.id);
	const appliedCode = user.userMetadata["referral_code"];
	if (typeof appliedCode === "string" && appliedCode.trim()) await recordVerifiedReferralMongo(db, user.id, appliedCode);
	const [conversions, rewards, milestones, planDetails] = await Promise.all([
		db.collection("referral_conversions").find({ referrer_user_id: user.id }).toArray(),
		db.collection("referral_rewards").find({ referrer_user_id: user.id }).sort({ created_at: -1 }).toArray(),
		db.collection("referral_milestone_rewards").find({ user_id: user.id }).toArray(),
		getPlanForUserMongo(db, user.id)
	]);
	return jsonResponse$1({
		code,
		referralCount: conversions.length,
		milestoneClaimed: milestones.some((item) => item.milestone === 15),
		rewards: rewards.map((r) => ({
			id: r.id,
			coupon_code: r.coupon_code,
			discount_percent: r.discount_percent,
			expires_at: r.expires_at,
			redeemed_at: r.redeemed_at,
			created_at: r.created_at
		})),
		plan: planDetails.plan,
		planExpiresAt: planDetails.expires_at
	});
}
async function activatePaymentMongo(db, params) {
	const paymentsCol = db.collection("payments");
	const payment = await paymentsCol.findOne({ razorpay_order_id: params.orderId });
	if (!payment) return null;
	if (payment.status === "captured" && payment.subscription_id) return payment.subscription_id;
	const subsCol = db.collection("subscriptions");
	const existingActiveSubs = await subsCol.find({
		user_id: payment.user_id,
		plan_id: payment.plan_id,
		status: "active"
	}).toArray();
	const nowMs = Date.now();
	const startMs = existingActiveSubs.filter((s) => s.expires_at && new Date(s.expires_at).getTime() > nowMs).map((s) => new Date(s.expires_at).getTime()).sort((a, b) => b - a)[0] ?? nowMs;
	const startedAt = new Date(startMs).toISOString();
	const expiresAt = new Date(startMs + 2592e6).toISOString();
	const subscriptionId = randomUUID();
	await subsCol.insertOne({
		id: subscriptionId,
		user_id: payment.user_id,
		plan_id: payment.plan_id,
		status: "active",
		amount: payment.amount,
		original_amount: payment.original_amount,
		currency: payment.currency || "INR",
		started_at: startedAt,
		expires_at: expiresAt
	});
	await paymentsCol.updateOne({ razorpay_order_id: params.orderId }, { $set: {
		status: "captured",
		razorpay_payment_id: params.paymentId,
		method: params.method,
		subscription_id: subscriptionId,
		captured_at: (/* @__PURE__ */ new Date()).toISOString()
	} });
	if (payment.referral_reward_id) await db.collection("referral_rewards").updateOne({ id: payment.referral_reward_id }, { $set: {
		redeemed_at: (/* @__PURE__ */ new Date()).toISOString(),
		reserved_until: null
	} });
	return subscriptionId;
}
async function createRazorpayOrder(db, user, body, env) {
	const plan = body["plan"];
	if (plan !== "plus" && plan !== "premium") throw failure(400, "Choose a valid subscription plan.");
	const keyId = envValue(env, "RAZORPAY_KEY_ID");
	const keySecret = envValue(env, "RAZORPAY_KEY_SECRET");
	if (!keyId || !keySecret) throw failure(503, "Razorpay is not configured for this deployment.");
	const basePrice = PLAN_PRICES[plan];
	const coupon = typeof body["couponCode"] === "string" ? body["couponCode"].trim().toUpperCase() : "";
	let finalPrice = basePrice;
	let referralRewardId = null;
	let referralRewardCode = null;
	let studentDiscount = false;
	if (coupon === "STUDENT50") {
		if (!await db.collection("student_verifications").findOne({
			user_id: user.id,
			status: "approved"
		})) throw failure(400, "The student discount is available only after your student verification is approved.");
		finalPrice = Math.round(basePrice * .5);
		studentDiscount = true;
	} else if (coupon) {
		const reward = await db.collection("referral_rewards").findOne({
			referrer_user_id: user.id,
			coupon_code: coupon,
			redeemed_at: null
		});
		if (!reward || new Date(reward.expires_at).getTime() <= Date.now()) throw failure(400, "This referral discount code is invalid, expired, or already used.");
		if (reward.reserved_until && new Date(reward.reserved_until).getTime() > Date.now()) throw failure(409, "This referral discount is already being used in another checkout.");
		referralRewardCode = coupon;
		finalPrice = Math.max(1, Math.round(basePrice * (100 - reward.discount_percent) / 100));
	}
	const razorpayOrderResponse = await fetch("https://api.razorpay.com/v1/orders", {
		method: "POST",
		headers: {
			authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
			"content-type": "application/json"
		},
		body: JSON.stringify({
			amount: finalPrice * 100,
			currency: "INR",
			receipt: `memora_${randomUUID()}`,
			expire_by: Math.floor(Date.now() / 1e3) + 3600,
			notes: {
				user_id: user.id,
				plan_id: plan
			}
		})
	});
	if (!razorpayOrderResponse.ok) {
		const detail = await razorpayOrderResponse.text();
		console.error(`Razorpay order creation failed (${razorpayOrderResponse.status}): ${detail}`);
		throw failure(502, "Razorpay could not create the payment order. Please try again.");
	}
	const order = await razorpayOrderResponse.json();
	if (typeof order.id !== "string" || typeof order.amount !== "number") throw failure(502, "Razorpay returned an invalid payment order.");
	if (referralRewardCode) {
		const nowIso = (/* @__PURE__ */ new Date()).toISOString();
		const reserveUntil = new Date(Date.now() + 18e5).toISOString();
		const reserved = await db.collection("referral_rewards").findOneAndUpdate({
			referrer_user_id: user.id,
			coupon_code: referralRewardCode,
			redeemed_at: null,
			expires_at: { $gt: nowIso },
			$or: [{ reserved_until: null }, { reserved_until: { $lte: nowIso } }]
		}, { $set: {
			reserved_order_id: order.id,
			reserved_until: reserveUntil
		} }, { returnDocument: "after" });
		if (!reserved?.id) throw failure(409, "This referral discount is no longer available. Please retry checkout.");
		referralRewardId = reserved.id;
	}
	await db.collection("payments").insertOne({
		id: randomUUID(),
		user_id: user.id,
		plan_id: plan,
		razorpay_order_id: order.id,
		amount: finalPrice,
		original_amount: basePrice,
		currency: "INR",
		referral_reward_id: referralRewardId,
		student_discount: studentDiscount,
		status: "created",
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	return jsonResponse$1({
		keyId,
		orderId: order.id,
		amount: order.amount,
		currency: "INR",
		plan,
		originalPrice: basePrice,
		finalPrice
	});
}
async function verifyRazorpayPayment(db, user, body, env) {
	const orderId = body["orderId"];
	const paymentId = body["paymentId"];
	const signature = body["signature"];
	const method = typeof body["method"] === "string" ? body["method"] : null;
	if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") throw failure(400, "Payment verification details are incomplete.");
	const keyId = envValue(env, "RAZORPAY_KEY_ID");
	const keySecret = envValue(env, "RAZORPAY_KEY_SECRET");
	if (!keyId || !keySecret) throw failure(503, "Razorpay is not configured for this deployment.");
	const payment = await db.collection("payments").findOne({
		user_id: user.id,
		razorpay_order_id: orderId
	});
	if (!payment) throw failure(404, "Payment order was not found for this account.");
	if (!safeEqual(await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`), signature)) throw failure(400, "Razorpay payment signature could not be verified.");
	const capturedResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` } });
	if (!capturedResponse.ok) {
		const detail = await capturedResponse.text();
		console.error(`Razorpay payment lookup failed (${capturedResponse.status}): ${detail}`);
		throw failure(502, "Unable to confirm payment status with Razorpay.");
	}
	const captured = await capturedResponse.json();
	if (captured.order_id !== orderId || captured.amount !== payment.amount * 100 || captured.currency !== "INR" || captured.status !== "captured") throw failure(400, "Razorpay has not confirmed this payment as captured.");
	const subscriptionId = await activatePaymentMongo(db, {
		orderId,
		paymentId,
		method: method ?? (typeof captured.method === "string" ? captured.method : null)
	});
	if (!subscriptionId) throw failure(503, "Payment was captured, but plan activation could not be confirmed.");
	const subscription = await db.collection("subscriptions").findOne({
		id: subscriptionId,
		user_id: user.id
	});
	if (!subscription) throw failure(503, "Payment was captured, but plan activation could not be confirmed.");
	return jsonResponse$1({
		plan: subscription.plan_id,
		expiresAt: subscription.expires_at
	});
}
async function redeemPromoCode(db, user, body) {
	if (typeof body["code"] !== "string" || body["code"].trim().length === 0) throw failure(400, "Enter a promo code.");
	const normalizedCode = body["code"].trim().toUpperCase();
	const promo = await db.collection("promo_codes").findOne({ code: normalizedCode });
	const nowMs = Date.now();
	if (!promo || !promo.active || new Date(promo.starts_at).getTime() > nowMs || promo.expires_at !== null && new Date(promo.expires_at).getTime() <= nowMs) throw failure(400, "Promo code is invalid or expired.");
	const redemptionsCol = db.collection("promo_redemptions");
	if (await redemptionsCol.findOne({
		code: promo.code,
		user_id: user.id
	})) throw failure(409, "Promo code has already been used by this account.");
	if (promo.max_redemptions !== null) {
		if (await redemptionsCol.countDocuments({ code: promo.code }) >= promo.max_redemptions) throw failure(409, "Promo code redemption limit reached.");
	}
	const subsCol = db.collection("subscriptions");
	const startMs = (await subsCol.find({
		user_id: user.id,
		plan_id: promo.plan_id,
		status: "active"
	}).toArray()).filter((s) => s.expires_at !== null && new Date(s.expires_at).getTime() > nowMs).map((s) => new Date(s.expires_at).getTime()).sort((a, b) => b - a)[0] ?? nowMs;
	const startAt = new Date(startMs).toISOString();
	const endAt = promo.free_days === null ? null : new Date(startMs + promo.free_days * 24 * 60 * 60 * 1e3).toISOString();
	const subscriptionId = randomUUID();
	await subsCol.insertOne({
		id: subscriptionId,
		user_id: user.id,
		plan_id: promo.plan_id,
		status: "active",
		amount: 0,
		original_amount: 0,
		currency: "INR",
		started_at: startAt,
		expires_at: endAt
	});
	await redemptionsCol.insertOne({
		id: randomUUID(),
		code: promo.code,
		user_id: user.id,
		subscription_id: subscriptionId,
		redeemed_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	return jsonResponse$1({
		plan: promo.plan_id,
		expiresAt: endAt
	});
}
async function requireAdmin(db, user) {
	if (!await db.collection("user_roles").findOne({
		userId: user.id,
		role: "admin"
	})) throw failure(403, "Administrator access is required.");
}
async function adminPromoCodes(db, request, user) {
	await requireAdmin(db, user);
	const promoCol = db.collection("promo_codes");
	if (request.method === "GET") return jsonResponse$1({ codes: (await promoCol.find({}).sort({ created_at: -1 }).toArray()).map((c) => ({
		code: c.code,
		plan_id: c.plan_id,
		free_days: c.free_days,
		max_redemptions: c.max_redemptions,
		starts_at: c.starts_at,
		expires_at: c.expires_at,
		active: c.active,
		created_at: c.created_at
	})) });
	const body = await readJson(request);
	if (request.method === "PATCH") {
		const code = typeof body["code"] === "string" ? body["code"].trim().toUpperCase() : "";
		const active = body["active"];
		if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) throw failure(400, "Code must be 4–32 letters, numbers, underscores, dashes, or <.");
		if (typeof active !== "boolean") throw failure(400, "Choose whether this code should be active.");
		const updated = await promoCol.findOneAndUpdate({ code }, { $set: { active } }, { returnDocument: "after" });
		if (!updated) throw failure(404, "Subscription code was not found.");
		return jsonResponse$1({
			code: updated.code,
			active: updated.active
		});
	}
	const code = typeof body["code"] === "string" ? body["code"].trim().toUpperCase() : "";
	const plan = body["plan"];
	const freeDays = body["freeDays"];
	const maxRedemptions = body["maxRedemptions"];
	const expiresAt = body["expiresAt"];
	if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) throw failure(400, "Code must be 4–32 letters, numbers, underscores, dashes, or <.");
	if (plan !== "plus" && plan !== "premium") throw failure(400, "Choose a valid subscription plan.");
	if (freeDays !== null && (typeof freeDays !== "number" || !Number.isInteger(freeDays) || freeDays < 1 || freeDays > 365)) throw failure(400, "Free duration must be from 1 to 365 days.");
	if (maxRedemptions !== null && (typeof maxRedemptions !== "number" || !Number.isInteger(maxRedemptions) || maxRedemptions < 1 || maxRedemptions > 1e4)) throw failure(400, "Redemption limit must be from 1 to 10,000.");
	let expiry = null;
	if (typeof expiresAt === "string" && expiresAt) {
		const parsedDate = new Date(expiresAt);
		if (!Number.isFinite(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) throw failure(400, "Expiry must be a valid future date.");
		expiry = parsedDate.toISOString();
	} else if (expiresAt !== null && expiresAt !== void 0 && expiresAt !== "") throw failure(400, "Expiry must be a valid date or left blank.");
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	try {
		await promoCol.insertOne({
			code,
			plan_id: plan,
			free_days: freeDays,
			max_redemptions: maxRedemptions,
			starts_at: nowIso,
			expires_at: expiry,
			active: true,
			created_by: user.id,
			created_at: nowIso
		});
	} catch (error) {
		if (error?.code === 11e3) throw failure(409, "This subscription code already exists.");
		throw error;
	}
	return jsonResponse$1({ code }, 201);
}
async function handleWebhook(db, request, env) {
	const webhookSecret = envValue(env, "RAZORPAY_WEBHOOK_SECRET");
	if (!webhookSecret) throw failure(503, "Razorpay webhook is not configured.");
	const signature = request.headers.get("x-razorpay-signature");
	if (!signature) throw failure(400, "Razorpay webhook signature is missing.");
	const rawBody = await request.text();
	if (!safeEqual(await hmacSha256Hex(webhookSecret, rawBody), signature)) throw failure(400, "Razorpay webhook signature is invalid.");
	let payload;
	try {
		payload = JSON.parse(rawBody);
	} catch {
		throw failure(400, "Razorpay webhook body is not valid JSON.");
	}
	const event = typeof payload.event === "string" ? payload.event : "";
	const payment = payload.payload?.payment?.entity;
	if (event !== "payment.captured" || !payment || payment.status !== "captured") return jsonResponse$1({ received: true });
	if (typeof payment.id !== "string" || typeof payment.order_id !== "string") throw failure(400, "Razorpay webhook payment details are incomplete.");
	await activatePaymentMongo(db, {
		orderId: payment.order_id,
		paymentId: payment.id,
		method: typeof payment.method === "string" ? payment.method : null
	});
	const eventId = typeof payload.id === "string" ? payload.id : `${event}_${payment.id}`;
	await db.collection("webhook_events").updateOne({ id: eventId }, { $setOnInsert: {
		id: eventId,
		event,
		received_at: (/* @__PURE__ */ new Date()).toISOString()
	} }, { upsert: true });
	return jsonResponse$1({ received: true });
}
async function handleCommerceRequest(request, env) {
	try {
		const { pathname } = new URL(request.url);
		const db = await getMongoDb(env);
		await seedDefaultPromoCodeIfNeeded(db);
		if (pathname === "/api/razorpay/webhook" && request.method === "POST") return await handleWebhook(db, request, env);
		if (pathname === "/api/referrals/me" && request.method === "GET") return await getReferralDetails(db, await requireConfirmedUser(request, env));
		if (pathname === "/api/billing/orders" && request.method === "POST") return await createRazorpayOrder(db, await requireConfirmedUser(request, env), await readJson(request), env);
		if (pathname === "/api/billing/verify" && request.method === "POST") return await verifyRazorpayPayment(db, await requireConfirmedUser(request, env), await readJson(request), env);
		if (pathname === "/api/promo/redeem" && request.method === "POST") return await redeemPromoCode(db, await requireConfirmedUser(request, env), await readJson(request));
		if (pathname === "/api/admin/promo-codes" && (request.method === "GET" || request.method === "POST" || request.method === "PATCH")) return await adminPromoCodes(db, request, await requireConfirmedUser(request, env));
		return jsonResponse$1({ error: "Not found." }, 404);
	} catch (error) {
		if (error && typeof error === "object" && "status" in error) {
			const apiError = error;
			return jsonResponse$1({ error: apiError.message }, apiError.status);
		}
		console.error("Commerce API error:", error);
		return jsonResponse$1({ error: "The request could not be completed. Please try again." }, 500);
	}
}
function cloneValue(value) {
	return structuredClone(value);
}
function sameValue(left, right) {
	return JSON.stringify(left) === JSON.stringify(right);
}
function diffAlbumOperations(previous, next) {
	const operations = [];
	const metaPatch = {};
	if (previous.title !== next.title) metaPatch.title = next.title;
	if (previous.description !== next.description) metaPatch.description = next.description;
	if (previous.coverColor !== next.coverColor) metaPatch.coverColor = next.coverColor;
	if (previous.coverImage !== next.coverImage) metaPatch.coverImage = next.coverImage;
	if (!sameValue(previous.customTheme, next.customTheme)) metaPatch.customTheme = cloneValue(next.customTheme);
	if (!sameValue(previous.members, next.members)) metaPatch.members = cloneValue(next.members);
	if (previous.updatedAt !== next.updatedAt) metaPatch.updatedAt = next.updatedAt;
	if (Object.keys(metaPatch).length > 0) operations.push({
		type: "update_meta",
		patch: metaPatch
	});
	const previousPages = new Map(previous.pages.map((page) => [page.id, page]));
	const nextPages = new Map(next.pages.map((page) => [page.id, page]));
	for (const prevPage of previous.pages) if (!nextPages.has(prevPage.id)) operations.push({
		type: "delete_page",
		pageId: prevPage.id
	});
	for (const nextPage of next.pages) {
		const prevPage = previousPages.get(nextPage.id);
		if (!prevPage) {
			operations.push({
				type: "upsert_page",
				page: cloneValue(nextPage)
			});
			continue;
		}
		const pagePatch = {};
		if (prevPage.title !== nextPage.title) pagePatch.title = nextPage.title;
		if (prevPage.background !== nextPage.background) pagePatch.background = nextPage.background;
		if (prevPage.position !== nextPage.position) pagePatch.position = nextPage.position;
		if (!sameValue(prevPage.customTheme, nextPage.customTheme)) pagePatch.customTheme = cloneValue(nextPage.customTheme);
		if (Object.keys(pagePatch).length > 0) operations.push({
			type: "update_page",
			pageId: nextPage.id,
			patch: pagePatch
		});
		const prevElements = new Map(prevPage.elements.map((element) => [element.id, element]));
		const nextElementIds = new Set(nextPage.elements.map((element) => element.id));
		for (const prevElement of prevPage.elements) if (!nextElementIds.has(prevElement.id)) operations.push({
			type: "delete_element",
			pageId: nextPage.id,
			elementId: prevElement.id
		});
		for (const nextElement of nextPage.elements) {
			const prevElement = prevElements.get(nextElement.id);
			if (!prevElement || !sameValue(prevElement, nextElement)) operations.push({
				type: "upsert_element",
				pageId: nextPage.id,
				element: cloneValue(nextElement)
			});
		}
	}
	const prevOrder = previous.pages.map((page) => page.id);
	const nextOrder = next.pages.map((page) => page.id);
	if (!sameValue(prevOrder, nextOrder)) operations.push({
		type: "reorder_pages",
		pageIds: nextOrder
	});
	return operations;
}
function applyAlbumOperations(album, operations) {
	const next = cloneValue(album);
	for (const op of operations) {
		if (op.type === "update_meta") {
			Object.assign(next, op.patch);
			continue;
		}
		if (op.type === "delete_page") {
			next.pages = next.pages.filter((page) => page.id !== op.pageId);
			next.pages.forEach((page, index) => {
				page.position = index;
			});
			continue;
		}
		if (op.type === "upsert_page") {
			const existingIndex = next.pages.findIndex((page) => page.id === op.page.id);
			if (existingIndex >= 0) next.pages[existingIndex] = cloneValue(op.page);
			else next.pages.push(cloneValue(op.page));
			continue;
		}
		if (op.type === "reorder_pages") {
			const byId = new Map(next.pages.map((page) => [page.id, page]));
			const reordered = [];
			for (const id of op.pageIds) {
				const page = byId.get(id);
				if (page) {
					reordered.push(page);
					byId.delete(id);
				}
			}
			for (const remaining of byId.values()) reordered.push(remaining);
			reordered.forEach((page, index) => {
				page.position = index;
			});
			next.pages = reordered;
			continue;
		}
		if (op.type === "update_page") {
			const page = next.pages.find((item) => item.id === op.pageId);
			if (page) Object.assign(page, op.patch);
			continue;
		}
		if (op.type === "delete_element") {
			const page = next.pages.find((item) => item.id === op.pageId);
			if (page) page.elements = page.elements.filter((element) => element.id !== op.elementId);
			continue;
		}
		if (op.type === "upsert_element") {
			const page = next.pages.find((item) => item.id === op.pageId);
			if (page) {
				const existingIndex = page.elements.findIndex((element) => element.id === op.element.id);
				if (existingIndex >= 0) page.elements[existingIndex] = cloneValue(op.element);
				else page.elements.push(cloneValue(op.element));
			}
		}
	}
	return next;
}
var MAX_MEDIA_BYTES = 10485760;
function jsonResponse(payload, status = 200) {
	return Response.json(payload, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
function parseDataUrl(dataUrl) {
	const match = /^data:(image\/(?:png|jpe?g|webp|gif|avif));base64,([\s\S]+)$/i.exec(dataUrl.trim());
	const rawMime = match?.[1];
	const rawBase64 = match?.[2];
	if (!rawMime || !rawBase64) return null;
	const mimeType = rawMime.toLowerCase();
	const base64Payload = rawBase64.replace(/\s+/g, "");
	const buffer = Buffer.from(base64Payload, "base64");
	if (buffer.length === 0) return null;
	return {
		mimeType,
		buffer
	};
}
function extractBinaryBytes(data) {
	if (Buffer.isBuffer(data)) return new Uint8Array(data);
	if (data instanceof Uint8Array) return data;
	if (data && typeof data === "object" && "buffer" in data) {
		const bin = data;
		const len = typeof bin.position === "number" ? bin.position : bin.buffer.byteLength;
		return new Uint8Array(bin.buffer.buffer, bin.buffer.byteOffset, len);
	}
	return /* @__PURE__ */ new Uint8Array(0);
}
async function handleMediaApiRequest(request, env) {
	try {
		const path = new URL(request.url).pathname;
		if (path === "/api/media" && request.method === "POST") {
			const authUser = await authenticateMongoRequest(request, env);
			const body = await request.json();
			if (!body.dataUrl || typeof body.dataUrl !== "string") return jsonResponse({ error: "Missing image data payload." }, 400);
			const parsed = parseDataUrl(body.dataUrl);
			if (!parsed) return jsonResponse({ error: "Invalid base64 image data." }, 400);
			if (parsed.buffer.length > MAX_MEDIA_BYTES) return jsonResponse({ error: "Image exceeds the 10MB upload limit." }, 413);
			const sha256 = createHash("sha256").update(parsed.buffer).digest("hex");
			const mediaCol = (await getMongoDb(env)).collection("media");
			const existing = await mediaCol.findOne({ sha256 }, { projection: {
				_id: 1,
				mimeType: 1,
				size: 1
			} });
			if (existing) return jsonResponse({
				id: existing._id,
				url: `/api/media/${existing._id}`,
				mimeType: existing.mimeType,
				size: existing.size
			});
			const id = `med_${sha256.slice(0, 24)}`;
			const ownerId = authUser?.id || body.ownerId;
			try {
				await mediaCol.insertOne({
					_id: id,
					mimeType: parsed.mimeType,
					sha256,
					data: new import_lib.Binary(parsed.buffer),
					size: parsed.buffer.length,
					...ownerId ? { ownerId } : {},
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch (error) {
				if (error?.code === 11e3) {
					const raced = await mediaCol.findOne({ sha256 }, { projection: {
						_id: 1,
						mimeType: 1,
						size: 1
					} });
					if (raced) return jsonResponse({
						id: raced._id,
						url: `/api/media/${raced._id}`,
						mimeType: raced.mimeType,
						size: raced.size
					});
				}
				throw error;
			}
			return jsonResponse({
				id,
				url: `/api/media/${id}`,
				mimeType: parsed.mimeType,
				size: parsed.buffer.length
			}, 201);
		}
		const mediaId = /^\/api\/media\/([a-zA-Z0-9_-]+)$/.exec(path)?.[1];
		if (mediaId && request.method === "GET") {
			const doc = await (await getMongoDb(env)).collection("media").findOne({ _id: mediaId });
			if (!doc) return jsonResponse({ error: "Media not found." }, 404);
			const bytes = extractBinaryBytes(doc.data);
			return new Response(Buffer.from(bytes), {
				status: 200,
				headers: {
					"Content-Type": doc.mimeType || "image/png",
					"Content-Length": String(bytes.byteLength),
					"Cache-Control": "public, max-age=31536000, immutable"
				}
			});
		}
		return jsonResponse({ error: "Media route not found." }, 404);
	} catch (error) {
		console.error("[MongoDB Media API]", error);
		return jsonResponse({ error: "Media storage request failed. Please try again." }, 500);
	}
}
async function handleDbApiRequest(request, env) {
	try {
		const path = new URL(request.url).pathname;
		const db = await getMongoDb(env);
		if (path === "/api/db/health" && request.method === "GET") {
			await db.command({ ping: 1 });
			return jsonResponse({
				ok: true,
				database: db.databaseName
			});
		}
		const authUser = await authenticateMongoRequest(request, env);
		if (!authUser) return jsonResponse({ error: "Please sign in to sync your albums, photos, and stickers." }, 401);
		const userId = authUser.id;
		const albumsCol = db.collection("albums");
		const stickersCol = db.collection("custom_stickers");
		const messagesCol = db.collection("album_messages");
		if (path === "/api/db/sync" && request.method === "GET") {
			const [albumRows, stickerRows] = await Promise.all([albumsCol.find({ memberIds: userId }).sort({ updatedAt: -1 }).toArray(), stickersCol.find({ userId }).sort({ createdAt: -1 }).toArray()]);
			const albumIds = albumRows.map((row) => row.id);
			const messagesByAlbum = {};
			if (albumIds.length > 0) {
				const msgRows = await messagesCol.find({ albumId: { $in: albumIds } }).sort({ createdAt: 1 }).toArray();
				for (const row of msgRows) (messagesByAlbum[row.albumId] ??= []).push(row.message);
			}
			return jsonResponse({
				albums: albumRows.map((row) => row.document),
				stickers: stickerRows.map((row) => row.sticker),
				messages: messagesByAlbum
			});
		}
		if (path === "/api/db/albums" && request.method === "POST") {
			const album = (await request.json()).album;
			if (!album || typeof album.id !== "string") return jsonResponse({ error: "Invalid album payload." }, 400);
			const normalizedCode = (album.inviteCode || "").trim().toUpperCase();
			const existing = await albumsCol.findOne({ id: album.id });
			if (existing) {
				if (existing.memberIds.includes(userId)) return jsonResponse({ album: existing.document });
				return jsonResponse({
					conflict: true,
					error: "Album already exists."
				}, 409);
			}
			const memberIds = Array.from(/* @__PURE__ */ new Set([userId, ...Array.isArray(album.members) ? album.members.map((m) => m.userId) : []]));
			const safeAlbum = {
				...album,
				ownerId: userId,
				inviteCode: normalizedCode
			};
			const record = {
				id: album.id,
				inviteCode: normalizedCode,
				ownerId: userId,
				memberIds,
				updatedAt: album.updatedAt || (/* @__PURE__ */ new Date()).toISOString(),
				document: safeAlbum
			};
			try {
				await albumsCol.insertOne(record);
			} catch (error) {
				if (error?.code === 11e3) {
					const raced = await albumsCol.findOne({ id: album.id });
					if (raced && raced.memberIds.includes(userId)) return jsonResponse({ album: raced.document });
					return jsonResponse({ conflict: true }, 409);
				}
				throw error;
			}
			return jsonResponse({ album: safeAlbum }, 201);
		}
		if (path === "/api/db/albums/join" && request.method === "POST") {
			if (isRateLimited(request)) return jsonResponse({ error: "Too many attempts. Please wait a minute and try again." }, 429);
			const body = await request.json();
			const inviteCode = body.inviteCode?.trim().toUpperCase();
			if (!inviteCode) return jsonResponse({ error: "Please enter an album invite code." }, 400);
			const target = await albumsCol.findOne({ inviteCode });
			if (!target) return jsonResponse({ error: "Invalid or expired invite code. Please check and try again." }, 404);
			if (target.memberIds.includes(userId)) return jsonResponse({ album: target.document });
			const doc = structuredClone(target.document);
			if (doc.type === "two-person" && doc.members.length >= 2) return jsonResponse({ error: "This private two-person album already has its maximum 2 members." }, 403);
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const avatarUrl = body.member?.avatarUrl ?? (typeof authUser.userMetadata["avatar_url"] === "string" ? authUser.userMetadata["avatar_url"] : void 0);
			const displayName = body.member?.displayName?.trim() || (typeof authUser.userMetadata["display_name"] === "string" ? authUser.userMetadata["display_name"] : authUser.email.split("@")[0] || "Friend");
			if (!doc.members.some((m) => m.userId === userId)) doc.members.push({
				userId,
				displayName,
				email: authUser.email,
				...avatarUrl ? { avatarUrl } : {},
				role: "editor",
				joinedAt: now,
				isOnline: true,
				color: "#2a9d8f"
			});
			doc.updatedAt = now;
			const updatedMemberIds = Array.from(/* @__PURE__ */ new Set([...target.memberIds, userId]));
			await albumsCol.updateOne({ id: target.id }, { $set: {
				memberIds: updatedMemberIds,
				updatedAt: now,
				document: doc
			} });
			return jsonResponse({ album: doc });
		}
		const rawAlbumId = /^\/api\/db\/albums\/([^/]+)$/.exec(path)?.[1];
		if (rawAlbumId) {
			const albumId = decodeURIComponent(rawAlbumId);
			if (request.method === "PATCH") {
				const body = await request.json();
				const operations = Array.isArray(body.operations) ? body.operations : [];
				const existing = await albumsCol.findOne({
					id: albumId,
					memberIds: userId
				});
				if (!existing) return jsonResponse({ error: "Album not found or access denied." }, 404);
				const updatedAlbum = applyAlbumOperations(existing.document, operations);
				const memberIds = Array.from(/* @__PURE__ */ new Set([existing.ownerId, ...updatedAlbum.members.map((m) => m.userId)]));
				await albumsCol.updateOne({ id: existing.id }, { $set: {
					document: updatedAlbum,
					inviteCode: (updatedAlbum.inviteCode || existing.inviteCode).toUpperCase(),
					updatedAt: updatedAlbum.updatedAt || (/* @__PURE__ */ new Date()).toISOString(),
					memberIds
				} });
				return jsonResponse({ album: updatedAlbum });
			}
			if (request.method === "DELETE") {
				if ((await albumsCol.deleteOne({
					id: albumId,
					ownerId: userId
				})).deletedCount === 0) return jsonResponse({ deleted: false });
				await messagesCol.deleteMany({ albumId });
				return jsonResponse({ deleted: true });
			}
		}
		if (path === "/api/db/stickers" && request.method === "PUT") {
			const body = await request.json();
			const stickers = Array.isArray(body.stickers) ? body.stickers : null;
			if (!stickers) return jsonResponse({ error: "Invalid stickers payload." }, 400);
			const keepIds = stickers.map((s) => s.id);
			if (keepIds.length === 0) {
				await stickersCol.deleteMany({ userId });
				return jsonResponse({ stickers: [] });
			}
			await stickersCol.deleteMany({
				userId,
				id: { $nin: keepIds }
			});
			await stickersCol.bulkWrite(stickers.map((sticker) => ({ updateOne: {
				filter: {
					userId,
					id: sticker.id
				},
				update: { $set: {
					userId,
					id: sticker.id,
					sticker,
					createdAt: sticker.createdAt || (/* @__PURE__ */ new Date()).toISOString()
				} },
				upsert: true
			} })));
			return jsonResponse({ stickers });
		}
		if (path === "/api/db/messages" && request.method === "POST") {
			const body = await request.json();
			const albumId = body.albumId?.trim();
			const message = body.message;
			if (!albumId || !message || typeof message.id !== "string") return jsonResponse({ error: "Invalid chat message payload." }, 400);
			if (!await albumsCol.findOne({
				id: albumId,
				memberIds: userId
			}, { projection: { _id: 1 } })) return jsonResponse({ error: "Not authorized to post to this album." }, 403);
			await messagesCol.updateOne({ id: message.id }, { $set: {
				id: message.id,
				albumId,
				userId,
				message,
				createdAt: message.createdAt || (/* @__PURE__ */ new Date()).toISOString()
			} }, { upsert: true });
			return jsonResponse({ message }, 201);
		}
		return jsonResponse({ error: "Database route not found." }, 404);
	} catch (error) {
		console.error("[MongoDB DB API]", error);
		return jsonResponse({ error: "Database request failed. Please try again." }, 500);
	}
}
var serverEntryPromise;
async function getServerEntry() {
	if (!serverEntryPromise) serverEntryPromise = import("./server-DgaHfjrR.mjs").then((m) => m.default ?? m);
	return serverEntryPromise;
}
async function handleStudioCompose(request) {
	try {
		const body = await request.json();
		const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
		if (!prompt) return Response.json({ error: "Please enter a theme or memory description." }, { status: 400 });
		if (body.kind === "page") {
			const result = await composeSinglePageServer(prompt);
			return Response.json({
				ok: true,
				data: result
			});
		}
		const result = await composeAlbumThemeServer(prompt, body.preferences);
		return Response.json({
			ok: true,
			data: result
		});
	} catch (err) {
		console.error("Studio compose error:", err);
		return Response.json({ error: "Unable to compose design right now." }, { status: 500 });
	}
}
async function normalizeCatastrophicSsrResponse(response) {
	if (response.status < 500) return response;
	if (!(response.headers.get("content-type") ?? "").includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	console.error(consumeLastCapturedError() ?? /* @__PURE__ */ new Error(`h3 swallowed SSR error: ${body}`));
	return new Response(renderErrorPage(), {
		status: 500,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
}
function isH3SwallowedErrorBody(body) {
	try {
		const payload = JSON.parse(body);
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}
function withSecurityHeaders(response) {
	const secured = new Response(response.body, response);
	secured.headers.set("X-Content-Type-Options", "nosniff");
	secured.headers.set("X-Frame-Options", "SAMEORIGIN");
	secured.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
	return secured;
}
var server_default = { async fetch(request, env, ctx) {
	return withSecurityHeaders(await handleRequest(request, env, ctx));
} };
async function handleRequest(request, env, ctx) {
	try {
		const url = new URL(request.url);
		if (url.pathname.startsWith("/api/auth/")) return await handleAuthRequest(request, env);
		if (url.pathname.startsWith("/api/media")) return await handleMediaApiRequest(request, env);
		if (url.pathname.startsWith("/api/db/")) return await handleDbApiRequest(request, env);
		if (url.pathname.startsWith("/api/referrals/") || url.pathname.startsWith("/api/billing/") || url.pathname.startsWith("/api/promo/") || url.pathname.startsWith("/api/admin/promo-codes") || url.pathname === "/api/razorpay/webhook") return await handleCommerceRequest(request, env);
		if (url.pathname === "/api/studio/compose" && request.method === "POST") return await handleStudioCompose(request);
		return await normalizeCatastrophicSsrResponse(await (await getServerEntry()).fetch(request, env, ctx));
	} catch (error) {
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
}
//#endregion
export { ssr_exports as i, diffAlbumOperations as n, renderErrorPage as r, applyAlbumOperations as t };
