import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { a as joinCloudAlbumByCode, n as MemoraStore } from "./album-cloud-sync-D6mxGQyO.mjs";
import { K as CircleCheck, N as KeyRound, et as ArrowRight, n as X } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/JoinAlbumModal-DDwhY_YR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CURATED_PHOTOS_BY_CATEGORY = {
	mountains: [
		"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80"
	],
	ocean: [
		"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80"
	],
	blossom: [
		"https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80"
	],
	starry: [
		"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=800&q=80"
	],
	cityrain: [
		"https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80"
	],
	sunset: [
		"https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80"
	],
	forest: [
		"https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80"
	],
	desert: [
		"https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1542401886-65d6c61db217?auto=format&fit=crop&w=800&q=80"
	],
	coffee: [
		"https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80"
	],
	love: [
		"https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80"
	],
	party: [
		"https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80"
	],
	city: [
		"https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80"
	],
	winter: [
		"https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=800&q=80"
	],
	lavender: [
		"https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80"
	],
	retro: [
		"https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
		"https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
	]
};
function getPhotosForCategory(category) {
	if (!category) return CURATED_PHOTOS_BY_CATEGORY.sunset;
	return CURATED_PHOTOS_BY_CATEGORY[category.toLowerCase()] || CURATED_PHOTOS_BY_CATEGORY.sunset;
}
function composeSpreadElements(params) {
	const { albumId, pageId, title, subtitle, note, theme, stickers, photoCategory, layout = "hero-polaroid", createdByUserId, pageIndexSeed = 0 } = params;
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const baseId = `${Date.now()}_${pageIndexSeed}`;
	const photos = getPhotosForCategory(photoCategory);
	const p1 = photos[pageIndexSeed % photos.length];
	const p2 = photos[(pageIndexSeed + 1) % photos.length];
	const { palette, headingFont, noteFont, frameStyle } = theme;
	const elements = [];
	if (subtitle) elements.push({
		id: `el_sub_${baseId}`,
		pageId,
		albumId,
		kind: "text",
		content: subtitle.toUpperCase(),
		x: 10,
		y: 5,
		w: 80,
		h: 6,
		rotation: 0,
		z: 2,
		style: {
			fontFamily: "Space Grotesk",
			fontSize: 11,
			fontWeight: "700",
			textAlign: "center",
			color: palette.accentColor
		},
		createdBy: createdByUserId,
		updatedAt: now
	});
	elements.push({
		id: `el_title_${baseId}`,
		pageId,
		albumId,
		kind: "text",
		content: title,
		x: 8,
		y: subtitle ? 9 : 7,
		w: 84,
		h: 14,
		rotation: layout === "editorial-quote" ? 0 : -1,
		z: 3,
		style: {
			fontFamily: headingFont,
			fontSize: 32,
			fontWeight: "700",
			textAlign: "center",
			color: palette.textColor
		},
		createdBy: createdByUserId,
		updatedAt: now
	});
	if (layout === "twin-postcards") {
		elements.push({
			id: `el_p1_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p1,
			x: 6,
			y: 23,
			w: 44,
			h: 40,
			rotation: -4,
			z: 4,
			style: {
				frame: frameStyle,
				shadow: true,
				borderRadius: 6
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
		elements.push({
			id: `el_p2_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p2,
			x: 50,
			y: 26,
			w: 44,
			h: 40,
			rotation: 4,
			z: 5,
			style: {
				frame: frameStyle,
				shadow: true,
				borderRadius: 6
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
	} else if (layout === "filmstrip-story") {
		elements.push({
			id: `el_p1_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p1,
			x: 10,
			y: 22,
			w: 50,
			h: 44,
			rotation: -2,
			z: 4,
			style: {
				frame: "filmstrip",
				shadow: true,
				borderRadius: 4
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
		elements.push({
			id: `el_p2_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p2,
			x: 55,
			y: 34,
			w: 36,
			h: 32,
			rotation: 5,
			z: 5,
			style: {
				frame: frameStyle,
				shadow: true,
				borderRadius: 4
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
	} else if (layout === "editorial-quote") elements.push({
		id: `el_p1_${baseId}`,
		pageId,
		albumId,
		kind: "photo",
		content: p1,
		x: 24,
		y: 22,
		w: 52,
		h: 44,
		rotation: 1,
		z: 4,
		style: {
			frame: frameStyle,
			shadow: true,
			borderRadius: 10
		},
		createdBy: createdByUserId,
		updatedAt: now
	});
	else {
		elements.push({
			id: `el_p1_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p1,
			x: 8,
			y: 23,
			w: 50,
			h: 44,
			rotation: -3,
			z: 4,
			style: {
				frame: frameStyle,
				shadow: true,
				borderRadius: 6
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
		elements.push({
			id: `el_p2_${baseId}`,
			pageId,
			albumId,
			kind: "photo",
			content: p2,
			x: 54,
			y: 32,
			w: 38,
			h: 34,
			rotation: 4,
			z: 5,
			style: {
				frame: frameStyle,
				shadow: true,
				borderRadius: 6
			},
			createdBy: createdByUserId,
			updatedAt: now
		});
	}
	elements.push({
		id: `el_card_${baseId}`,
		pageId,
		albumId,
		kind: "shape",
		content: "rect",
		x: 9,
		y: 71,
		w: 82,
		h: 20,
		rotation: 0,
		z: 5,
		style: {
			shapeType: "rect",
			backgroundColor: palette.noteBgColor,
			borderColor: palette.accentColor,
			borderWidth: 1,
			borderRadius: 16,
			opacity: .88,
			shadow: true
		},
		createdBy: createdByUserId,
		updatedAt: now
	});
	elements.push({
		id: `el_note_${baseId}`,
		pageId,
		albumId,
		kind: "text",
		content: note,
		x: 12,
		y: 73,
		w: 76,
		h: 16,
		rotation: 0,
		z: 6,
		style: {
			fontFamily: noteFont,
			fontSize: noteFont === "Caveat" ? 22 : 16,
			fontWeight: "600",
			textAlign: "center",
			color: palette.textColor
		},
		createdBy: createdByUserId,
		updatedAt: now
	});
	const stickerCoords = [
		{
			x: 82,
			y: 12,
			rot: 12
		},
		{
			x: 8,
			y: 63,
			rot: -10
		},
		{
			x: 85,
			y: 78,
			rot: 14
		},
		{
			x: 46,
			y: 20,
			rot: -6
		}
	];
	(stickers.length > 0 ? stickers : theme.motifs).slice(0, 4).forEach((stk, idx) => {
		const coord = stickerCoords[idx] || {
			x: 50,
			y: 50,
			rot: 0
		};
		elements.push({
			id: `el_stk_${baseId}_${idx}`,
			pageId,
			albumId,
			kind: "sticker",
			content: stk,
			x: coord.x,
			y: coord.y,
			w: 10,
			h: 10,
			rotation: coord.rot,
			z: 7,
			createdBy: createdByUserId,
			updatedAt: now
		});
	});
	return elements;
}
var AIPageGenerator = class {
	static async generatePageAsync(albumId, pageId, options, createdByUserId) {
		const response = await fetch("/api/studio/compose", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				kind: "page",
				prompt: options.prompt
			})
		});
		if (!response.ok) throw new Error("Unable to generate page layout");
		const plan = (await response.json()).data;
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
			createdByUserId
		});
		return {
			title: plan.title,
			background: plan.customTheme.defaultPaper,
			customTheme: plan.customTheme,
			elements
		};
	}
	static async generateAlbumThemeAsync(prompt, preferences) {
		const response = await fetch("/api/studio/compose", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				kind: "theme",
				prompt,
				preferences
			})
		});
		if (!response.ok) throw new Error("Unable to compose custom theme");
		return (await response.json()).data;
	}
};
function SceneryBackdrop({ theme, compact = false, className = "" }) {
	const { palette, sceneryType, isDarkScene } = theme;
	const uid = import_react.useId().replace(/:/g, "");
	const gradientBg = `linear-gradient(165deg, ${palette.skyTop} 0%, ${palette.skyMid} 52%, ${palette.skyBottom} 100%)`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`,
		style: { background: gradientBg },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute -top-1/4 right-1/4 w-3/4 h-3/4 rounded-full blur-3xl opacity-45",
				style: { background: `radial-gradient(circle, ${palette.accentColor}66 0%, transparent 70%)` }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 800 600",
				preserveAspectRatio: "none",
				className: "absolute inset-0 w-full h-full",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
						id: `aurora-${uid}`,
						x1: "0%",
						y1: "0%",
						x2: "100%",
						y2: "100%",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: palette.accentColor,
								stopOpacity: "0.65"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "50%",
								stopColor: palette.skyBottom,
								stopOpacity: "0.4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: palette.accentColor,
								stopOpacity: "0.1"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
						id: `sun-${uid}`,
						x1: "0%",
						y1: "0%",
						x2: "0%",
						y2: "100%",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: palette.accentColor,
							stopOpacity: "0.9"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: palette.skyBottom,
							stopOpacity: "0.2"
						})]
					})] }),
					(isDarkScene || sceneryType === "starry" || sceneryType === "aurora" || sceneryType === "cityrain") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						fill: "#ffffff",
						opacity: "0.75",
						children: [
							[
								65,
								55,
								1.8
							],
							[
								140,
								95,
								1.2
							],
							[
								220,
								42,
								2.1
							],
							[
								310,
								88,
								1.4
							],
							[
								410,
								35,
								1.9
							],
							[
								490,
								105,
								1.3
							],
							[
								585,
								48,
								2.2
							],
							[
								670,
								82,
								1.5
							],
							[
								745,
								50,
								1.8
							],
							[
								105,
								160,
								1.1
							],
							[
								275,
								145,
								1.6
							],
							[
								530,
								155,
								1.3
							],
							[
								640,
								170,
								1.7
							],
							[
								760,
								130,
								1.2
							],
							[
								180,
								210,
								1
							],
							[
								450,
								185,
								1.4
							]
						].map(([cx, cy, r], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx,
							cy,
							r: compact ? Number(r) * 1.2 : r,
							opacity: .4 + idx % 5 * .14
						}, idx))
					}),
					sceneryType === "aurora" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M-20,180 C150,70 290,240 460,120 C610,15 710,170 830,90 L830,270 C670,310 530,190 360,260 C190,330 90,220 -20,280 Z",
							fill: `url(#aurora-${uid})`,
							opacity: "0.75"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,450 L130,360 L250,430 L390,340 L520,425 L660,350 L800,440 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.85"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,510 L90,465 L180,505 L290,445 L420,515 L560,455 L690,510 L800,470 L800,600 L0,600 Z",
							fill: palette.horizonColor
						})
					] }),
					sceneryType === "mountains" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "620",
							cy: "145",
							r: "56",
							fill: `url(#sun-${uid})`,
							opacity: "0.85"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,430 L120,310 L230,385 L370,265 L510,375 L640,295 L800,410 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,480 L95,415 L205,470 L325,380 L455,465 L590,390 L715,460 L800,420 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.85"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "220",
							cy: "400",
							rx: "180",
							ry: "18",
							fill: "#ffffff",
							opacity: "0.22"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "580",
							cy: "425",
							rx: "200",
							ry: "20",
							fill: "#ffffff",
							opacity: "0.2"
						})
					] }),
					sceneryType === "ocean" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "400",
							cy: "240",
							r: "68",
							fill: `url(#sun-${uid})`,
							opacity: "0.8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,410 Q120,385 240,410 T480,410 T720,410 T800,410 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,455 Q100,430 200,455 T400,455 T600,455 T800,455 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.72"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,508 Q150,485 300,508 T600,508 T800,508 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.92"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							stroke: "#ffffff",
							strokeWidth: "2",
							opacity: "0.35",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "340",
									y1: "435",
									x2: "460",
									y2: "435"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "365",
									y1: "455",
									x2: "435",
									y2: "455"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "380",
									y1: "475",
									x2: "420",
									y2: "475"
								})
							]
						})
					] }),
					sceneryType === "blossom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "600",
							cy: "160",
							r: "72",
							fill: palette.accentColor,
							opacity: "0.22"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,475 Q220,415 440,465 T800,445 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,520 Q280,475 560,515 T800,495 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M-10,90 Q140,120 260,70 Q320,48 390,82",
							stroke: palette.horizonColor,
							strokeWidth: "6",
							fill: "none",
							opacity: "0.55"
						}),
						[
							[
								90,
								95,
								18
							],
							[
								165,
								65,
								-20
							],
							[
								240,
								110,
								35
							],
							[
								310,
								80,
								-10
							],
							[
								370,
								130,
								45
							],
							[
								510,
								175,
								22
							],
							[
								650,
								120,
								-30
							],
							[
								720,
								210,
								15
							],
							[
								140,
								260,
								40
							],
							[
								440,
								300,
								-25
							],
							[
								610,
								320,
								18
							]
						].map(([x, y, rot], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: x,
							cy: y,
							rx: "9",
							ry: "5",
							transform: `rotate(${rot} ${x} ${y})`,
							fill: idx % 2 === 0 ? palette.accentColor : "#ffffff",
							opacity: "0.65"
						}, idx))
					] }),
					sceneryType === "starry" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "640",
							cy: "115",
							r: "42",
							fill: palette.accentColor,
							opacity: "0.9"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "658",
							cy: "105",
							r: "38",
							fill: palette.skyTop
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
							points: "120,120 190,95 255,140 330,110",
							stroke: palette.accentColor,
							strokeWidth: "1.2",
							strokeDasharray: "4 4",
							fill: "none",
							opacity: "0.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,475 Q220,425 460,470 T800,445 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.7"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,515 Q260,485 520,520 T800,490 L800,600 L0,600 Z",
							fill: palette.horizonColor
						})
					] }),
					sceneryType === "cityrain" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						[
							[
								140,
								260,
								34
							],
							[
								280,
								220,
								24
							],
							[
								520,
								250,
								38
							],
							[
								670,
								200,
								28
							]
						].map(([cx, cy, r], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx,
							cy,
							r,
							fill: palette.accentColor,
							opacity: "0.22"
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,600 L0,430 L55,430 L55,360 L115,360 L115,410 L165,410 L165,310 L235,310 L235,425 L295,425 L295,345 L360,345 L360,400 L420,400 L420,285 L495,285 L495,390 L555,390 L555,335 L625,335 L625,415 L685,415 L685,355 L750,355 L750,430 L800,430 L800,600 Z",
							fill: palette.horizonColor,
							opacity: "0.88"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
							stroke: "#ffffff",
							strokeWidth: "1.2",
							opacity: "0.24",
							children: [
								70,
								140,
								210,
								280,
								350,
								420,
								490,
								560,
								630,
								700,
								760
							].map((x, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: x,
								y1: idx * 45 % 220,
								x2: x - 24,
								y2: idx * 45 % 220 + 90
							}, idx))
						})
					] }),
					sceneryType === "sunset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "400",
							cy: "310",
							r: "95",
							fill: `url(#sun-${uid})`,
							opacity: "0.85"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,445 Q180,395 360,440 T800,420 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.55"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,495 Q240,460 480,500 T800,475 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.85"
						})
					] }),
					sceneryType === "forest" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: "120,0 240,0 420,600 220,600",
							fill: "#ffffff",
							opacity: "0.16"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: "360,0 450,0 640,600 470,600",
							fill: "#ffffff",
							opacity: "0.12"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,450 L60,360 L110,445 L175,335 L235,445 L305,355 L370,450 L440,340 L515,445 L580,365 L650,450 L720,345 L800,445 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.55"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,515 Q250,480 500,510 T800,490 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.8"
						}),
						[
							[190, 320],
							[340, 260],
							[510, 300],
							[640, 370]
						].map(([cx, cy], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx,
							cy,
							r: "5",
							fill: palette.accentColor,
							opacity: "0.65"
						}, idx))
					] }),
					sceneryType === "desert" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "560",
							cy: "185",
							r: "78",
							fill: `url(#sun-${uid})`,
							opacity: "0.85"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,420 Q200,345 410,415 T800,395 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.65"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,485 Q240,420 490,490 T800,465 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.9"
						})
					] }),
					sceneryType === "cafe" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "180",
							cy: "110",
							r: "65",
							fill: palette.accentColor,
							opacity: "0.24"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "620",
							cy: "90",
							r: "80",
							fill: palette.accentColor,
							opacity: "0.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,510 Q240,475 480,505 T800,485 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.35"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,545 Q300,520 600,545 T800,535 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.48"
						})
					] }),
					sceneryType === "retro" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "400",
							cy: "285",
							r: "115",
							fill: palette.accentColor,
							opacity: "0.65"
						}),
						[
							315,
							338,
							360
						].map((y, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "240",
							y,
							width: "320",
							height: 4 + idx * 2,
							fill: palette.skyMid,
							opacity: "0.85"
						}, idx)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,485 L180,410 L350,475 L540,400 L800,480 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.85"
						})
					] }),
					sceneryType === "lavender" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "200",
							cy: "145",
							r: "64",
							fill: palette.accentColor,
							opacity: "0.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,435 Q220,385 460,435 T800,410 L800,600 L0,600 Z",
							fill: palette.horizonSecondary,
							opacity: "0.45"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0,490 Q260,445 520,490 T800,465 L800,600 L0,600 Z",
							fill: palette.horizonColor,
							opacity: "0.72"
						}),
						[
							60,
							130,
							210,
							580,
							660,
							740
						].map((x, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
							stroke: palette.horizonColor,
							strokeWidth: "2.5",
							opacity: "0.6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: x,
									y1: "600",
									x2: x + (idx % 2 === 0 ? 8 : -8),
									y2: "495"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: x + (idx % 2 === 0 ? 6 : -6),
									cy: "495",
									r: "5",
									fill: palette.accentColor,
									stroke: "none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: x + (idx % 2 === 0 ? 5 : -5),
									cy: "510",
									r: "4.5",
									fill: palette.accentColor,
									stroke: "none"
								})
							]
						}, idx))
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-20",
				style: {
					backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 0.7px, transparent 0.7px)",
					backgroundSize: "14px 14px"
				}
			})
		]
	});
}
function JoinAlbumModal({ isOpen, onClose, onJoined }) {
	const [code, setCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const handleJoin = async (e) => {
		e.preventDefault();
		setError("");
		if (!code.trim()) {
			setError("Please enter an album invite code.");
			return;
		}
		setLoading(true);
		try {
			const cloudAlbum = await joinCloudAlbumByCode(code);
			const res = cloudAlbum ? {
				success: true,
				album: cloudAlbum
			} : MemoraStore.joinAlbumByCode(code);
			if (res.success && res.album) {
				onJoined(res.album);
				onClose();
			} else setError(res.message || "Unable to join album with this code.");
		} catch (joinError) {
			setError(joinError instanceof Error ? joinError.message : "Unable to join album with this code.");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-md rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-7 shadow-2xl text-[#2b2118] transition-all",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#2a9d8f]/15 border border-[#2a9d8f]/30 text-[#2a9d8f] mb-3 shadow-inner",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold tracking-tight text-[#2b2118]",
							children: "Join a Private Album"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: "Enter the unique invite code shared by the album owner."
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-4 rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleJoin,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-[#5a483c] mb-1.5",
							children: "Album Invite Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							autoFocus: true,
							placeholder: "MEM-XXXXX",
							value: code,
							onChange: (e) => setCode(e.target.value.toUpperCase()),
							className: "w-full text-center font-mono uppercase tracking-widest text-lg font-bold rounded-2xl bg-white border border-[#e8dfd1] px-4 py-3 text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#2a9d8f]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white border border-[#e8dfd1] p-3 text-[11px] text-[#6e5d50] flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-[#2a9d8f] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Codes are private and single-use for 2-person albums, or multi-use for group albums." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: loading || !code.trim(),
							className: "w-full py-3 rounded-xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md mt-2 flex items-center justify-center gap-2 disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? "Verifying Code..." : "Open Scrapbook" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
						})
					]
				})
			]
		})
	});
}
//#endregion
export { composeSpreadElements as i, JoinAlbumModal as n, SceneryBackdrop as r, AIPageGenerator as t };
