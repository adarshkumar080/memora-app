import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as startAlbumCloudSync, f as stopAlbumCloudSync, i as getMongoSession, n as MemoraStore, o as onMongoAuthStateChange, r as PLAN_CONFIG } from "./album-cloud-sync-D6mxGQyO.mjs";
import { $ as ArrowUpRight, C as Receipt, D as MessageCircle, G as Clock, H as Copy, I as GraduationCap, L as Gift, N as KeyRound, R as FolderHeart, V as CreditCard, Y as Check, Z as BookOpen, _ as Share2, a as User, et as ArrowRight, f as Sparkles, h as ShieldCheck, i as Users, n as X, q as ChevronRight, r as WandSparkles, t as Zap, tt as ArrowLeft, u as Ticket, w as Plus, x as RefreshCw } from "../_libs/lucide-react.mjs";
import { i as composeSpreadElements, n as JoinAlbumModal, r as SceneryBackdrop, t as AIPageGenerator } from "./JoinAlbumModal-DDwhY_YR.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as PricingModal, t as AuthModal } from "./AuthModal-BQygLk9O.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DQKTwMFG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var THEMES = [
	{
		id: "romantic",
		name: "Romantic & Sunset",
		color: "#e07a5f",
		desc: "Soft terracotta & blush parchment",
		bgClass: "paper-cream"
	},
	{
		id: "vintage",
		name: "Vintage & Kraft",
		color: "#9c6644",
		desc: "Rustic warm paper & antique borders",
		bgClass: "paper-kraft"
	},
	{
		id: "travel",
		name: "Travel & Explorer",
		color: "#2a9d8f",
		desc: "Deep ocean teal & grid textures",
		bgClass: "paper-grid"
	},
	{
		id: "friendship",
		name: "Friendship & Play",
		color: "#e76f51",
		desc: "Vibrant golden hour notes & stickers",
		bgClass: "paper-cream"
	},
	{
		id: "memories",
		name: "Timeless Memories",
		color: "#3d5a80",
		desc: "Classic navy & lined stationery",
		bgClass: "paper-lines"
	},
	{
		id: "family",
		name: "Family Heritage",
		color: "#606c38",
		desc: "Warm olive & botanical accents",
		bgClass: "paper-cream"
	},
	{
		id: "school",
		name: "College & School",
		color: "#457b9d",
		desc: "Bullet dots & campus memories",
		bgClass: "paper-dots"
	},
	{
		id: "polaroid",
		name: "Classic Polaroid",
		color: "#2b2d42",
		desc: "Pure white photo margins & tape",
		bgClass: "paper-cream"
	},
	{
		id: "minimal",
		name: "Minimalist Journal",
		color: "#6c757d",
		desc: "Clean, elegant whitespace",
		bgClass: "paper-cream"
	},
	{
		id: "dark",
		name: "Midnight Scrapbook",
		color: "#1e1b18",
		desc: "Dark kraft pages with gold gel accents",
		bgClass: "paper-dark"
	}
];
var SCENERY_QUICK_IDEAS = [
	"Emerald northern lights over a snowy mountain cabin",
	"Rainy midnight Tokyo street with warm neon reflections",
	"Kyoto cherry blossom garden at soft pastel dawn",
	"Sunlit turquoise island cove with ocean waves",
	"Starry desert camp under the Milky Way",
	"Twilight lavender fields in Provence with butterflies"
];
var LIGHTING_PREFS = [
	"Golden Hour",
	"Midnight Glow",
	"Misty Morning",
	"Pastel Dawn",
	"Candlelit Cozy"
];
var MOOD_PREFS = [
	"Dreamy & Poetic",
	"Warm & Nostalgic",
	"Serene Nature",
	"Vibrant Adventure",
	"Minimal & Calm"
];
function CreateAlbumModal({ isOpen, onClose, onAlbumCreated }) {
	const [step, setStep] = (0, import_react.useState)(1);
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [type, setType] = (0, import_react.useState)("two-person");
	const [theme, setTheme] = (0, import_react.useState)("romantic");
	const [invitedEmail, setInvitedEmail] = (0, import_react.useState)("");
	const [invitedEmails, setInvitedEmails] = (0, import_react.useState)([]);
	const [themeMode, setThemeMode] = (0, import_react.useState)("ai");
	const [aiThemePrompt, setAiThemePrompt] = (0, import_react.useState)("");
	const [lightingPref, setLightingPref] = (0, import_react.useState)("");
	const [moodPref, setMoodPref] = (0, import_react.useState)("");
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [customAITheme, setCustomAITheme] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	const handleAddEmail = () => {
		if (!invitedEmail.trim() || !invitedEmail.includes("@")) {
			toast.error("Please enter a valid email address.");
			return;
		}
		if (type === "two-person" && invitedEmails.length >= 1) {
			toast.error("A two-person album can only have 1 invited partner (total 2 members).");
			return;
		}
		setInvitedEmails([...invitedEmails, invitedEmail.trim()]);
		setInvitedEmail("");
	};
	const handleRemoveEmail = (index) => {
		setInvitedEmails(invitedEmails.filter((_, i) => i !== index));
	};
	const handleGenerateAITheme = async (overridePrompt) => {
		const promptText = (overridePrompt ?? aiThemePrompt).trim() || title.trim() || "Dreamy sunlit mountain lake memories";
		if (overridePrompt) setAiThemePrompt(overridePrompt);
		setAiLoading(true);
		try {
			const generated = await AIPageGenerator.generateAlbumThemeAsync(promptText, {
				lighting: lightingPref || void 0,
				mood: moodPref || void 0
			});
			setCustomAITheme(generated);
			setThemeMode("ai");
			toast.success(`Composed "${generated.theme.themeName}" scenery theme!`);
		} catch {
			toast.error("Could not compose custom theme right now. Please try again.");
		} finally {
			setAiLoading(false);
		}
	};
	const handleCreate = () => {
		if (!title.trim()) return;
		const check = MemoraStore.checkCanCreateAlbum();
		if (!check.allowed) {
			toast.error(check.reason || "Album limit reached for your current plan.");
			return;
		}
		const selectedPreset = THEMES.find((t) => t.id === theme) || THEMES[0];
		let coverColor = selectedPreset.color;
		let defaultPaper = selectedPreset.bgClass;
		let initialPages = void 0;
		let customTheme = void 0;
		if (themeMode === "ai" && customAITheme) {
			customTheme = customAITheme.theme;
			coverColor = customTheme.palette.coverColor;
			defaultPaper = customTheme.defaultPaper;
			const userId = MemoraStore.getUser().id;
			const tempAlbumId = `alb_${Date.now()}`;
			initialPages = customAITheme.starterPages.map((sp, idx) => {
				const pageId = `pg_${Date.now()}_${idx + 1}`;
				const pageTheme = {
					...customTheme,
					sceneryType: sp.sceneryType || customTheme.sceneryType
				};
				return {
					id: pageId,
					albumId: tempAlbumId,
					position: idx,
					title: sp.title,
					background: sp.background,
					customTheme: pageTheme,
					elements: composeSpreadElements({
						albumId: tempAlbumId,
						pageId,
						title: idx === 0 ? title.trim() : sp.title,
						subtitle: sp.subtitle,
						note: sp.quote,
						theme: pageTheme,
						stickers: sp.suggestedStickers,
						photoCategory: sp.photoCategory,
						layout: sp.layout,
						createdByUserId: userId,
						pageIndexSeed: idx
					}),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				};
			});
		}
		onAlbumCreated(MemoraStore.createAlbum({
			title: title.trim(),
			description: themeMode === "ai" && customAITheme ? customAITheme.theme.themeDescription : description.trim(),
			type,
			theme,
			coverColor,
			invitedEmails,
			initialPages,
			defaultPaper,
			customTheme
		}));
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-2xl rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118] transition-all max-h-[92vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2 mb-6 pr-8",
					children: [
						1,
						2,
						3,
						4
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-1.5 flex-1 rounded-full transition-all ${s <= step ? "bg-[#e07a5f]" : "bg-[#e8dfd1]"}` }, s))
				}),
				step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 animate-fade-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
								children: "Step 1 of 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl font-bold mt-1 text-[#2b2118]",
								children: "Name Your Scrapbook"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f] mt-1",
								children: "Give your memory album a meaningful name that captures your story."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-[#5a483c] mb-1.5",
								children: "Album Title *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								autoFocus: true,
								placeholder: "e.g. Northern Lights in Lapland, Midnight Tokyo...",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								className: "w-full rounded-2xl bg-white border border-[#e8dfd1] px-4 py-3 text-sm text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f] shadow-inner"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-[#5a483c] mb-1.5",
								children: "Short Note or Subtitle (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "e.g. A collection of days we never want to forget.",
								value: description,
								onChange: (e) => setDescription(e.target.value),
								className: "w-full rounded-2xl bg-white border border-[#e8dfd1] px-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-4 flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !title.trim(),
								onClick: () => setStep(2),
								className: "inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-3 text-xs font-bold text-white hover:bg-black transition-all disabled:opacity-40 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
							})
						})
					]
				}),
				step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 animate-fade-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
								children: "Step 2 of 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl font-bold mt-1 text-[#2b2118]",
								children: "Choose Album Type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f] mt-1",
								children: "Every scrapbook is strictly private. Choose who can create together."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setType("two-person"),
								className: `cursor-pointer rounded-2xl border-2 p-5 transition-all flex flex-col justify-between ${type === "two-person" ? "border-[#e07a5f] bg-[#e07a5f]/10 shadow-md" : "border-[#e8dfd1] bg-white hover:border-[#d5c7b5]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-xl bg-[#e07a5f]/15 text-[#e07a5f] flex items-center justify-center mb-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-5 h-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-bold text-sm text-[#2b2118]",
										children: "Private Two-Person"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#8c7b6f] mt-1 leading-relaxed",
										children: "Exclusively for you and one partner or best friend. Max 2 collaborators."
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 pt-3 border-t border-[#e8dfd1] flex items-center gap-1.5 text-[11px] font-semibold text-[#e07a5f]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Couples & Best Friends" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setType("group"),
								className: `cursor-pointer rounded-2xl border-2 p-5 transition-all flex flex-col justify-between ${type === "group" ? "border-[#2a9d8f] bg-[#2a9d8f]/10 shadow-md" : "border-[#e8dfd1] bg-white hover:border-[#d5c7b5]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-xl bg-[#2a9d8f]/15 text-[#2a9d8f] flex items-center justify-center mb-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-bold text-sm text-[#2b2118]",
										children: "Private Group Album"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#8c7b6f] mt-1 leading-relaxed",
										children: "Collaborate with a circle of close friends, a family group, or travel buddies."
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 pt-3 border-t border-[#e8dfd1] flex items-center gap-1.5 text-[11px] font-semibold text-[#2a9d8f]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Trips, Families, Squads" })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setStep(1),
								className: "inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc] cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setStep(3),
								className: "inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-2.5 text-xs font-bold text-white hover:bg-black transition-all cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
							})]
						})
					]
				}),
				step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 animate-fade-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
								children: "Step 3 of 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl font-bold mt-1 text-[#2b2118]",
								children: "Design Your Scrapbook World"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f] mt-0.5",
								children: "Imagine any scenery, atmosphere, or preference — or choose a classic template."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex rounded-2xl bg-[#ebdccc]/50 p-1 border border-[#e8dfd1]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setThemeMode("ai"),
								className: `flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${themeMode === "ai" ? "bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white shadow-sm" : "text-[#e07a5f] hover:text-[#cf6a4f]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom Scenery Studio" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setThemeMode("presets"),
								className: `flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${themeMode === "presets" ? "bg-white text-[#2b2118] shadow-sm" : "text-[#8c7b6f] hover:text-[#2b2118]"}`,
								children: "Classic Presets (10)"
							})]
						}),
						themeMode === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-2xl bg-white border border-[#e07a5f]/35 space-y-3.5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-[#e07a5f] flex items-center gap-1.5 uppercase tracking-wider",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Imagination Theme Composer" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-[#8c7b6f] font-medium",
										children: "Custom Scenery & Pages"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-semibold text-[#5a483c] mb-1",
									children: "Describe the scenery, place, or feeling you imagine:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: aiThemePrompt,
										onChange: (e) => setAiThemePrompt(e.target.value),
										onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), handleGenerateAITheme()),
										placeholder: "e.g. Rainy midnight walk in Tokyo with neon glow & warm lanterns...",
										className: "flex-1 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3.5 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: aiLoading,
										onClick: () => handleGenerateAITheme(),
										className: "px-4 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer",
										children: [aiLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: aiLoading ? "Painting..." : "Compose" })]
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f] mb-1",
										children: "Lighting Preference"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1",
										children: LIGHTING_PREFS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setLightingPref(lightingPref === l ? "" : l),
											className: `px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${lightingPref === l ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-[#faf7f2] text-[#6e5d50] border-[#e8dfd1] hover:border-[#e07a5f]"}`,
											children: l
										}, l))
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f] mb-1",
										children: "Emotional Mood"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1",
										children: MOOD_PREFS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setMoodPref(moodPref === m ? "" : m),
											className: `px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${moodPref === m ? "bg-[#e07a5f] text-white border-[#e07a5f]" : "bg-[#faf7f2] text-[#6e5d50] border-[#e8dfd1] hover:border-[#e07a5f]"}`,
											children: m
										}, m))
									})] })]
								}),
								customAITheme ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-2xl overflow-hidden border border-[#e8dfd1] shadow-md",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative h-44 w-full p-5 flex flex-col justify-between",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneryBackdrop, {
												theme: customAITheme.theme,
												compact: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative z-10 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md",
													style: {
														backgroundColor: customAITheme.theme.palette.noteBgColor,
														color: customAITheme.theme.palette.textColor
													},
													children: [
														customAITheme.theme.sceneryType,
														" • ",
														customAITheme.theme.atmosphere
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm drop-shadow",
													children: customAITheme.theme.motifs.slice(0, 4).join(" ")
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative z-10 text-center space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-xl font-bold drop-shadow-sm",
													style: {
														fontFamily: customAITheme.theme.headingFont,
														color: customAITheme.theme.palette.textColor
													},
													children: customAITheme.theme.themeName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs max-w-md mx-auto px-3 py-1.5 rounded-xl backdrop-blur-sm shadow-sm line-clamp-2",
													style: {
														fontFamily: customAITheme.theme.noteFont,
														backgroundColor: `${customAITheme.theme.palette.noteBgColor}d9`,
														color: customAITheme.theme.palette.textColor
													},
													children: customAITheme.theme.themeDescription
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative z-10 flex items-center justify-between text-[10px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-1.5",
													children: [
														customAITheme.theme.palette.skyTop,
														customAITheme.theme.palette.skyBottom,
														customAITheme.theme.palette.horizonColor,
														customAITheme.theme.palette.accentColor
													].map((hex, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-4 h-4 rounded-full border border-white/60 shadow-sm",
														style: { backgroundColor: hex },
														title: hex
													}, i))
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "px-2.5 py-0.5 rounded-full font-bold shadow-sm",
													style: {
														backgroundColor: customAITheme.theme.palette.accentColor,
														color: "#ffffff"
													},
													children: [customAITheme.starterPages.length, " Custom Spreads Ready"]
												})]
											})
										]
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]",
										children: "Or try an imaginative scene:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: SCENERY_QUICK_IDEAS.map((idea) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: aiLoading,
											onClick: () => handleGenerateAITheme(idea),
											className: "text-[11px] px-2.5 py-1 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#e07a5f]/10 text-[#5a483c] transition-colors cursor-pointer",
											children: idea
										}, idea))
									})]
								})
							]
						}),
						themeMode === "presets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1",
							children: THEMES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setTheme(t.id),
								className: `cursor-pointer rounded-2xl border-2 p-3 transition-all ${theme === t.id ? "border-[#2b2118] bg-white shadow-md" : "border-[#e8dfd1] bg-white/70 hover:border-[#d5c7b5]"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between mb-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-4 h-4 rounded-full border border-black/10",
											style: { backgroundColor: t.color }
										}), theme === t.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-[#2b2118]" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-xs text-[#2b2118]",
										children: t.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-[#8c7b6f] mt-0.5 line-clamp-1",
										children: t.desc
									})
								]
							}, t.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setStep(2),
								className: "inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc] cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setStep(4),
								className: "inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] px-6 py-2.5 text-xs font-bold text-white hover:bg-black transition-all cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
							})]
						})
					]
				}),
				step === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 animate-fade-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
								children: "Step 4 of 4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl font-bold mt-1 text-[#2b2118]",
								children: "Invite Your People"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f] mt-1",
								children: type === "two-person" ? "Invite your partner or friend by email (or share the invite link after creating)." : "Invite group members now or send them the invite code once created."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "email",
										placeholder: "friend@example.com",
										value: invitedEmail,
										onChange: (e) => setInvitedEmail(e.target.value),
										onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), handleAddEmail()),
										className: "flex-1 rounded-2xl bg-white border border-[#e8dfd1] px-4 py-2.5 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAddEmail,
										className: "rounded-2xl bg-[#ebdccc] hover:bg-[#e0cbba] px-4 py-2.5 text-xs font-bold text-[#2b2118] transition-colors cursor-pointer",
										children: "Add"
									})]
								}),
								invitedEmails.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1.5 pt-1",
									children: invitedEmails.map((email, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs text-[#2b2118]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: email }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleRemoveEmail(idx),
											className: "text-[#8c7b6f] hover:text-red-500 cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
										})]
									}, idx))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#ebdccc]/40 p-4 border border-[#e8dfd1]/80 text-xs text-[#6e5d50] space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold flex items-center gap-1.5 text-[#2b2118]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: themeMode === "ai" && customAITheme ? `Custom World Ready: ${customAITheme.theme.themeName}` : "Private Access Assurance" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: themeMode === "ai" && customAITheme ? `Your album will open with ${customAITheme.starterPages.length} bespoke ${customAITheme.theme.sceneryType} scenery spreads and custom palette.` : "A unique code will be assigned to this album. Only authenticated members can view or edit pages." })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setStep(3),
								className: "inline-flex items-center gap-2 rounded-2xl border border-[#e8dfd1] bg-white px-5 py-2.5 text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc] cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCreate,
								className: "inline-flex items-center gap-2 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] px-7 py-3 text-xs font-bold text-white transition-all shadow-md cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Scrapbook" })]
							})]
						})
					]
				})
			]
		})
	});
}
function StudentVerifyModal({ isOpen, onClose }) {
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "h-6 w-6 text-amber-700" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-full p-2 text-stone-500 hover:bg-stone-100",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-5 font-serif text-2xl font-bold text-[#2b2118]",
					children: "Student discount verification is unavailable"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-6 text-[#6e5d50]",
					children: "We haven't configured secure student-ID uploads and review yet, so this page will not collect or store your documents. Please check back later."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-800",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your student ID is not being requested or saved." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "mt-6 w-full rounded-2xl bg-[#2b2118] px-4 py-3 text-sm font-bold text-white hover:bg-[#44362c]",
					children: "Close"
				})
			]
		})
	});
}
function ReferralPanel() {
	const [summary, setSummary] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [promoCode, setPromoCode] = (0, import_react.useState)("");
	const [promoError, setPromoError] = (0, import_react.useState)("");
	const [promoSuccess, setPromoSuccess] = (0, import_react.useState)("");
	const [isRedeeming, setIsRedeeming] = (0, import_react.useState)(false);
	const [contactPickerAvailable, setContactPickerAvailable] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setContactPickerAvailable(typeof navigator !== "undefined" && window.isSecureContext && Boolean(navigator.contacts));
		let active = true;
		const loadReferralSummary = async () => {
			try {
				const { session } = await getMongoSession();
				if (!session?.access_token) throw new Error("Sign in with a verified email account to view referral rewards.");
				const response = await fetch("/api/referrals/me", { headers: { authorization: `Bearer ${session.access_token}` } });
				const result = await response.json();
				if (!response.ok) throw new Error(result.error || "Unable to load referral details.");
				if (active) {
					setSummary(result);
					const { planExpiresAt: _previousExpiry, ...profile } = MemoraStore.getUser();
					MemoraStore.setUser({
						...profile,
						plan: result.plan,
						...result.planExpiresAt ? { planExpiresAt: result.planExpiresAt } : {}
					});
				}
			} catch (loadError) {
				if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load referrals.");
			} finally {
				if (active) setLoading(false);
			}
		};
		loadReferralSummary();
		return () => {
			active = false;
		};
	}, []);
	const inviteUrl = summary ? `${window.location.origin}/dashboard?ref=${encodeURIComponent(summary.code)}` : "";
	const inviteText = "Join me on MEMORA to make private scrapbooks together!";
	const copyText = async (value, success) => {
		try {
			await navigator.clipboard.writeText(value);
			setPromoError("");
			setPromoSuccess(success);
		} catch (copyError) {
			setError(copyError instanceof Error ? copyError.message : "Could not copy to clipboard.");
		}
	};
	const handleShare = async () => {
		if (!summary) return;
		const shareData = {
			title: "Join me on MEMORA",
			text: inviteText,
			url: inviteUrl
		};
		try {
			if (navigator.share) await navigator.share(shareData);
			else await copyText(`${inviteText}\n${inviteUrl}`, "Invite link copied.");
		} catch (shareError) {
			if (shareError instanceof Error && shareError.name === "AbortError") return;
			setError(shareError instanceof Error ? shareError.message : "Unable to share the invite.");
		}
	};
	const handlePickContact = async () => {
		if (!summary) return;
		const contactPicker = navigator.contacts;
		if (!contactPicker) {
			setError("Contact selection is not supported in this browser. Use Share Invite to choose an app.");
			return;
		}
		try {
			const phone = (await contactPicker.select(["name", "tel"], { multiple: false }))[0]?.tel?.[0]?.replace(/[^\d]/g, "");
			if (!phone) {
				setError("The selected contact does not have a phone number.");
				return;
			}
			window.location.assign(`https://wa.me/${phone}?text=${encodeURIComponent(`${inviteText}\n${inviteUrl}`)}`);
		} catch (contactError) {
			if (contactError instanceof Error && contactError.name === "AbortError") return;
			setError(contactError instanceof Error ? contactError.message : "Could not open your contacts.");
		}
	};
	const redeemPromoCode = async (event) => {
		event.preventDefault();
		setPromoError("");
		setPromoSuccess("");
		setIsRedeeming(true);
		try {
			const { session } = await getMongoSession();
			const accessToken = session?.access_token;
			if (!accessToken) throw new Error("Sign in with a verified email account to redeem a code.");
			const response = await fetch("/api/promo/redeem", {
				method: "POST",
				headers: {
					authorization: `Bearer ${accessToken}`,
					"content-type": "application/json"
				},
				body: JSON.stringify({ code: promoCode })
			});
			const result = await response.json();
			if (!response.ok || !result.plan) throw new Error(result.error || "Unable to redeem this subscription code.");
			const { planExpiresAt: _previousExpiry, ...profile } = MemoraStore.getUser();
			MemoraStore.setUser({
				...profile,
				plan: result.plan,
				...result.expiresAt ? { planExpiresAt: result.expiresAt } : {}
			});
			setPromoSuccess(`${result.plan === "plus" ? "Plus" : "Premium"} is active on your account.`);
			setPromoCode("");
		} catch (redeemError) {
			setPromoError(redeemError instanceof Error ? redeemError.message : "Code redemption failed.");
		} finally {
			setIsRedeeming(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "font-serif font-bold text-lg text-[#2b2118] flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-5 h-5 text-[#e07a5f]" }), "Invite friends, earn rewards"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#8c7b6f] mt-1",
				children: "Each new account counts after its email is verified. Earn a one-use 5–10% discount for each referral."
			})] }),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#8c7b6f]",
				children: "Loading your referral link…"
			}) : summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-[#faf7f2] border border-[#e8dfd1] p-3 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[10px] uppercase tracking-wide text-[#8c7b6f]",
						children: "Your invite code"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "font-mono text-sm text-[#2b2118]",
						children: summary.code
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void copyText(inviteUrl, "Invite link copied."),
						className: "px-3 py-2 rounded-lg bg-[#2b2118] text-white text-xs font-semibold flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), "Copy link"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleShare(),
							className: "px-3 py-2 rounded-xl bg-[#e07a5f] text-white text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), "Share invite"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `https://wa.me/?text=${encodeURIComponent(`${inviteText}\n${inviteUrl}`)}`,
							target: "_blank",
							rel: "noreferrer",
							className: "px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-3.5 h-3.5" }), "WhatsApp"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !contactPickerAvailable,
							onClick: () => void handlePickContact(),
							title: contactPickerAvailable ? "Pick a contact and open a WhatsApp invite" : "Contact picker is supported only in some secure mobile browsers",
							className: "px-3 py-2 rounded-xl border border-[#e8dfd1] bg-white text-xs font-bold text-[#5a483c] disabled:opacity-50 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5" }), "Pick a contact"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center text-xs mb-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-[#5a483c]",
							children: "Verified referrals"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-bold text-[#2b2118]",
							children: [Math.min(summary.referralCount, 15), " / 15"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 rounded-full bg-stone-100 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-[#2a9d8f]",
							style: { width: `${Math.min(100, summary.referralCount / 15 * 100)}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#8c7b6f] mt-1.5",
						children: summary.milestoneClaimed ? "Your 3-month Premium reward has been added." : `${Math.max(0, 15 - summary.referralCount)} more verified referrals unlock 3 months of Premium.`
					})
				] }),
				summary.rewards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "text-xs font-bold text-[#2b2118]",
						children: "Your discount codes"
					}), summary.rewards.map((reward) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f2] p-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [reward.discount_percent, "% off"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 font-mono",
								children: reward.coupon_code
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 text-[#8c7b6f]",
								children: reward.redeemed_at ? "Used" : new Date(reward.expires_at).getTime() <= Date.now() ? "Expired" : "Available"
							})
						] }), !reward.redeemed_at && new Date(reward.expires_at).getTime() > Date.now() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void copyText(reward.coupon_code, "Discount code copied."),
							className: "text-[#e07a5f] font-bold",
							children: "Copy code"
						})]
					}, reward.id))]
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-red-700",
				children: error
			}),
			error && summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-red-700",
				children: error
			}),
			promoSuccess && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-emerald-700",
				children: promoSuccess
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void redeemPromoCode(event),
				className: "border-t border-[#e8dfd1] pt-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "subscription-code",
						className: "block text-xs font-semibold text-[#5a483c]",
						children: "Have an admin subscription code?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "subscription-code",
							value: promoCode,
							onChange: (event) => setPromoCode(event.target.value.toUpperCase()),
							placeholder: "Enter code",
							className: "min-w-0 flex-1 rounded-xl bg-white border border-[#e8dfd1] px-3 py-2 text-xs text-[#2b2118]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: isRedeeming || !promoCode.trim(),
							className: "px-4 rounded-xl bg-[#2b2118] text-white text-xs font-bold disabled:opacity-50",
							children: isRedeeming ? "Applying…" : "Redeem"
						})]
					}),
					promoError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-red-700",
						children: promoError
					})
				]
			})
		]
	});
}
function BillingModal({ isOpen, onClose, onOpenPricing }) {
	const user = MemoraStore.getUser();
	const planInfo = PLAN_CONFIG[user.plan];
	const myAlbums = MemoraStore.getAlbums().filter((a) => a.ownerId === user.id);
	const payments = MemoraStore.getPaymentRecords();
	if (!isOpen) return null;
	const calculateDaysRemaining = () => {
		if (!user.planExpiresAt) return null;
		const diff = new Date(user.planExpiresAt).getTime() - Date.now();
		return Math.max(0, Math.ceil(diff / 864e5));
	};
	const daysRemaining = calculateDaysRemaining();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: onClose,
				className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Account & Billing"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold mt-1 text-[#2b2118]",
							children: "Subscription & Usage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-0.5",
							children: "Manage your plan, limits, and view past Razorpay payment invoices."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]",
									children: "Active Plan"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-serif text-xl font-bold text-[#2b2118] flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: planInfo.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-[10px] px-2 py-0.5 rounded-full font-bold ${user.plan === "premium" ? "bg-purple-100 text-purple-800" : user.plan === "plus" ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-800"}`,
										children: user.plan.toUpperCase()
									})]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										onClose();
										onOpenPricing();
									},
									className: "px-4 py-2 rounded-xl bg-[#2b2118] text-white text-xs font-bold hover:bg-black transition-all flex items-center gap-1 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Change Plan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-3.5 h-3.5" })]
								})]
							}),
							user.plan !== "free" && daysRemaining !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center gap-2 text-amber-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-amber-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [daysRemaining, " days remaining"] }), " on this billing cycle. When it runs out, your existing scrapbooks and pages are permanently kept safe!"] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 pt-2 border-t border-[#e8dfd1]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs text-[#5a483c] mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scrapbook Albums" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold",
										children: [
											myAlbums.length,
											" / ",
											planInfo.albumLimit === 9999 ? "Unlimited" : planInfo.albumLimit
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-stone-100 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-[#e07a5f] rounded-full transition-all",
										style: { width: `${planInfo.albumLimit === 9999 ? Math.min(100, myAlbums.length * 10) : myAlbums.length / planInfo.albumLimit * 100}%` }
									})
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs text-[#5a483c] mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Max Pages Per Album" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold",
										children: [planInfo.pagesPerAlbum, " Pages"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-stone-100 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-[#2a9d8f] rounded-full transition-all",
										style: { width: `${planInfo.pagesPerAlbum / 20 * 100}%` }
									})
								})] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferralPanel, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "font-serif font-bold text-sm text-[#2b2118] mb-2 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-4 h-4 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Razorpay Payment History" })]
					}), payments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#8c7b6f] italic",
						children: "No payment records yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl bg-white border border-[#e8dfd1] flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-bold text-[#2b2118] flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [p.plan.toUpperCase(), " Plan"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono",
									children: p.status
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-[#8c7b6f] font-mono mt-0.5",
								children: [
									"ID: ",
									p.paymentId,
									" • ",
									new Date(p.createdAt).toLocaleDateString()
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-sm text-[#2b2118]",
									children: ["₹", p.amountINR]
								}), p.couponCode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-[#e07a5f] font-mono",
									children: p.couponCode
								})]
							})]
						}, p.id))
					})] })
				]
			})]
		})
	});
}
function AdminModal({ isOpen, onClose }) {
	const [promoCodes, setPromoCodes] = (0, import_react.useState)([]);
	const [promoValue, setPromoValue] = (0, import_react.useState)("");
	const [promoPlan, setPromoPlan] = (0, import_react.useState)("premium");
	const [promoDays, setPromoDays] = (0, import_react.useState)("90");
	const [promoLimit, setPromoLimit] = (0, import_react.useState)("15");
	const [promoExpiry, setPromoExpiry] = (0, import_react.useState)("");
	const [promoError, setPromoError] = (0, import_react.useState)("");
	const [isSavingPromo, setIsSavingPromo] = (0, import_react.useState)(false);
	const [updatingPromoCode, setUpdatingPromoCode] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		let active = true;
		const loadPromoCodes = async () => {
			try {
				const { session } = await getMongoSession();
				if (!session?.access_token) throw new Error("Sign in with the administrator account to manage codes.");
				const response = await fetch("/api/admin/promo-codes", { headers: { authorization: `Bearer ${session.access_token}` } });
				const result = await response.json();
				if (!response.ok) throw new Error(result.error || "Unable to load subscription codes.");
				if (active) {
					setPromoCodes(result.codes ?? []);
					setPromoError("");
				}
			} catch (loadError) {
				if (active) setPromoError(loadError instanceof Error ? loadError.message : "Unable to load subscription codes.");
			}
		};
		loadPromoCodes();
		return () => {
			active = false;
		};
	}, [isOpen]);
	if (!isOpen) return null;
	const handleCreatePromoCode = async (event) => {
		event.preventDefault();
		setPromoError("");
		setIsSavingPromo(true);
		try {
			const { session } = await getMongoSession();
			if (!session?.access_token) throw new Error("Sign in with the administrator account to create a code.");
			const expiry = promoExpiry ? (/* @__PURE__ */ new Date(`${promoExpiry}T23:59:59`)).toISOString() : null;
			const response = await fetch("/api/admin/promo-codes", {
				method: "POST",
				headers: {
					authorization: `Bearer ${session.access_token}`,
					"content-type": "application/json"
				},
				body: JSON.stringify({
					code: promoValue,
					plan: promoPlan,
					freeDays: Number(promoDays),
					maxRedemptions: Number(promoLimit),
					expiresAt: expiry
				})
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || "Unable to create subscription code.");
			setPromoValue("");
			const refreshResponse = await fetch("/api/admin/promo-codes", { headers: { authorization: `Bearer ${session.access_token}` } });
			const refreshed = await refreshResponse.json();
			if (!refreshResponse.ok) throw new Error(refreshed.error || "Code was created but the list could not refresh.");
			setPromoCodes(refreshed.codes ?? []);
		} catch (createError) {
			setPromoError(createError instanceof Error ? createError.message : "Unable to create subscription code.");
		} finally {
			setIsSavingPromo(false);
		}
	};
	const handleTogglePromoCode = async (promo) => {
		setPromoError("");
		setUpdatingPromoCode(promo.code);
		try {
			const { session } = await getMongoSession();
			if (!session?.access_token) throw new Error("Sign in with the administrator account to update codes.");
			const response = await fetch("/api/admin/promo-codes", {
				method: "PATCH",
				headers: {
					authorization: `Bearer ${session.access_token}`,
					"content-type": "application/json"
				},
				body: JSON.stringify({
					code: promo.code,
					active: !promo.active
				})
			});
			const result = await response.json();
			if (!response.ok || typeof result.active !== "boolean") throw new Error(result.error || "Unable to update subscription code.");
			const active = result.active;
			setPromoCodes((current) => current.map((item) => item.code === promo.code ? {
				...item,
				active
			} : item));
		} catch (updateError) {
			setPromoError(updateError instanceof Error ? updateError.message : "Unable to update subscription code.");
		} finally {
			setUpdatingPromoCode(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: onClose,
				className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full",
							children: "Admin Console"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-3xl font-bold mt-2 text-[#2b2118]",
						children: "Subscription Code Management"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#8c7b6f] mt-0.5",
						children: "Manage subscription codes through your authenticated administrator account."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-serif font-bold text-lg text-[#2b2118] flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-5 h-5 text-[#e07a5f]" }), "Free subscription codes"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: "Codes can grant lifetime access and stay active until an administrator deactivates them. Deactivating a lifetime code also removes its Premium access from redeemers."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (event) => void handleCreatePromoCode(event),
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-[#5a483c]",
									children: ["Code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: promoValue,
										onChange: (event) => setPromoValue(event.target.value.toUpperCase()),
										minLength: 4,
										maxLength: 32,
										pattern: "[A-Za-z0-9][A-Za-z0-9_<-]{3,31}",
										placeholder: "MEMORAFREE",
										className: "mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs font-mono"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-[#5a483c]",
									children: ["Subscription plan", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: promoPlan,
										onChange: (event) => setPromoPlan(event.target.value),
										className: "mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "plus",
											children: "Memora Plus"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "premium",
											children: "Memora Premium"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-[#5a483c]",
									children: ["Free days (1–365)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										required: true,
										min: 1,
										max: 365,
										value: promoDays,
										onChange: (event) => setPromoDays(event.target.value),
										className: "mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-[#5a483c]",
									children: ["Maximum redemptions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										required: true,
										min: 1,
										max: 1e4,
										value: promoLimit,
										onChange: (event) => setPromoLimit(event.target.value),
										className: "mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-semibold text-[#5a483c] sm:col-span-2",
									children: ["Expiry date (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: promoExpiry,
										onChange: (event) => setPromoExpiry(event.target.value),
										className: "mt-1 w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3 py-2 text-xs"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSavingPromo,
									className: "sm:col-span-2 w-full py-2.5 rounded-xl bg-[#2b2118] text-white text-xs font-bold disabled:opacity-60",
									children: isSavingPromo ? "Creating code…" : "Create subscription code"
								})
							]
						}),
						promoError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-red-700",
							children: promoError
						}),
						promoCodes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold text-[#2b2118]",
								children: "Existing codes"
							}), promoCodes.map((promo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f2] p-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono font-bold",
										children: promo.code
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										promo.plan_id.toUpperCase(),
										" •",
										" ",
										promo.free_days === null ? "Lifetime" : `${promo.free_days} days`,
										" •",
										" ",
										promo.max_redemptions === null ? "Unlimited redemptions" : `max ${promo.max_redemptions}`
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: promo.active ? "text-emerald-700" : "text-red-700",
											children: [promo.active ? "Active" : "Inactive", promo.expires_at ? ` until ${new Date(promo.expires_at).toLocaleDateString()}` : ""]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: updatingPromoCode === promo.code,
											onClick: () => void handleTogglePromoCode(promo),
											className: "px-2.5 py-1 rounded-lg border border-[#e8dfd1] bg-white font-semibold text-[#5a483c] disabled:opacity-50",
											children: updatingPromoCode === promo.code ? "Saving…" : promo.active ? "Deactivate" : "Activate"
										})]
									})
								]
							}, promo.code))]
						})
					]
				})]
			})]
		})
	});
}
function DashboardPage() {
	const navigate = useNavigate();
	const [albums, setAlbums] = (0, import_react.useState)([]);
	const [user, setUser] = (0, import_react.useState)(MemoraStore.getUser());
	const [authState, setAuthState] = (0, import_react.useState)("checking");
	const [authError, setAuthError] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [isCreateOpen, setIsCreateOpen] = (0, import_react.useState)(false);
	const [isJoinOpen, setIsJoinOpen] = (0, import_react.useState)(false);
	const [isAuthOpen, setIsAuthOpen] = (0, import_react.useState)(false);
	const [isPricingOpen, setIsPricingOpen] = (0, import_react.useState)(false);
	const [isStudentOpen, setIsStudentOpen] = (0, import_react.useState)(false);
	const [isBillingOpen, setIsBillingOpen] = (0, import_react.useState)(false);
	const [isAdminOpen, setIsAdminOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		MemoraStore.initialize();
		let active = true;
		let unsubscribeAuth = () => {};
		const applySession = (session) => {
			if (!active) return;
			if (!session) {
				stopAlbumCloudSync();
				MemoraStore.clearUser();
				setAuthState("signed-out");
				setIsAuthOpen(true);
				return;
			}
			MemoraStore.setUser(session.user);
			startAlbumCloudSync(session.user.id);
			setAlbums([...MemoraStore.getAlbums()]);
			setUser(MemoraStore.getUser());
			setAuthError("");
			setAuthState("signed-in");
			setIsAuthOpen(false);
		};
		try {
			const subscription = onMongoAuthStateChange((_event, session) => applySession(session));
			unsubscribeAuth = () => subscription.unsubscribe();
			getMongoSession().then(({ session }) => {
				applySession(session);
			}).catch((error) => {
				console.error("Unable to verify the MongoDB session:", error);
				if (!active) return;
				MemoraStore.clearUser();
				setAuthError(error instanceof Error ? error.message : "Unable to reach the database service. Check MONGODB_URI deployment settings.");
				setAuthState("unavailable");
			});
		} catch (error) {
			console.error("Unable to initialize MongoDB authentication:", error);
			setAuthError(error instanceof Error ? error.message : "Unable to reach the database service. Check MONGODB_URI deployment settings.");
			setAuthState("unavailable");
		}
		const unsubscribeStore = MemoraStore.subscribe(() => {
			setAlbums(MemoraStore.getAlbums());
			setUser(MemoraStore.getUser());
		});
		return () => {
			active = false;
			unsubscribeAuth();
			unsubscribeStore();
		};
	}, []);
	if (authState === "checking") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-[#faf7f2] flex items-center justify-center p-6 text-[#2b2118]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-[#6e5d50]",
			children: "Checking your secure account session…"
		})
	});
	if (authState !== "signed-in") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-[#faf7f2] flex items-center justify-center p-6 text-[#2b2118]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 text-center shadow-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-2xl bg-[#e07a5f]/15 text-[#e07a5f] flex items-center justify-center mx-auto font-serif font-black text-2xl",
					children: "M"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl font-bold mt-4",
					children: "Sign in to MEMORA"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#6e5d50] mt-2",
					children: "Your private albums are available after your account is verified."
				}),
				authError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-left text-xs text-red-700",
					children: authError
				}),
				!isAuthOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setIsAuthOpen(true),
					className: "mt-5 rounded-xl bg-[#2b2118] px-5 py-3 text-sm font-bold text-white",
					children: "Sign In or Create Account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModal, {
					isOpen: isAuthOpen,
					onClose: () => setIsAuthOpen(false),
					initialMode: "login",
					onSuccess: () => setAuthState("signed-in")
				})
			]
		})
	});
	const handleAttemptCreate = () => {
		const check = MemoraStore.checkCanCreateAlbum();
		if (!check.allowed) {
			toast.info(check.reason || "Upgrade to create unlimited scrapbooks.");
			setIsPricingOpen(true);
			return;
		}
		setIsCreateOpen(true);
	};
	const myAlbums = albums.filter((a) => a.ownerId === user.id);
	const sharedAlbums = albums.filter((a) => a.ownerId !== user.id);
	const displayedAlbums = filter === "my" ? myAlbums : filter === "shared" ? sharedAlbums : albums;
	const handleOpenAlbum = (albumId) => {
		navigate({
			to: "/album/$albumId",
			params: { albumId }
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#faf7f2] text-[#2b2118] flex flex-col md:flex-row font-sans",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "w-full md:w-64 bg-[#f5ede0] border-r border-[#e8dfd1] p-5 flex flex-col justify-between shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-2.5 no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-[#e07a5f] text-white flex items-center justify-center font-serif font-black text-xl shadow-md",
								children: "M"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-serif font-bold text-lg tracking-wide text-[#2b2118]",
								children: "MEMORA"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-[#8c7b6f] leading-none",
								children: "Private Scrapbooks"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => setIsAuthOpen(true),
							className: "cursor-pointer p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] flex items-center gap-3 transition-colors shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-full bg-[#e07a5f]/10 border border-[#e8dfd1] flex items-center justify-center overflow-hidden",
								children: user.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: user.avatarUrl,
									alt: "",
									className: "w-full h-full rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-5 h-5 text-[#e07a5f]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "truncate flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "font-bold text-xs text-[#2b2118] truncate",
									children: user.displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-[#8c7b6f] truncate",
									children: user.email || "Free Account"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl bg-white/80 border border-[#e8dfd1] flex items-center justify-between text-xs shadow-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-2 h-2 rounded-full ${user.plan === "premium" ? "bg-purple-500" : user.plan === "plus" ? "bg-emerald-500" : "bg-stone-400"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-[#2b2118] text-[11px]",
									children: [user.plan.toUpperCase(), " Plan"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setIsPricingOpen(true),
								className: "text-[10px] font-bold text-[#e07a5f] hover:underline cursor-pointer",
								children: user.plan === "free" ? "Upgrade" : "Manage"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setFilter("all"),
									className: `w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${filter === "all" ? "bg-[#2b2118] text-white shadow-sm" : "text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All Scrapbooks" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-auto text-[10px] opacity-70",
											children: albums.length
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setFilter("my"),
									className: `w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${filter === "my" ? "bg-[#2b2118] text-white shadow-sm" : "text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderHeart, { className: "w-4 h-4" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My Albums" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-auto text-[10px] opacity-70",
											children: myAlbums.length
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setFilter("shared"),
									className: `w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${filter === "shared" ? "bg-[#2b2118] text-white shadow-sm" : "text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118]"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shared With Me" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-auto text-[10px] opacity-70",
											children: sharedAlbums.length
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setIsPricingOpen(true),
									className: "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pricing & Plans" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setIsStudentOpen(true),
									className: "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Student discount info" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setIsBillingOpen(true),
									className: "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#6e5d50] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-all cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Billing & Limits" })]
								}),
								user.role === "admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setIsAdminOpen(true),
									className: "w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-all cursor-pointer mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-purple-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Console" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: handleAttemptCreate,
								className: "w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Scrapbook" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setIsJoinOpen(true),
								className: "w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] text-[#2b2118] text-xs font-bold transition-colors shadow-sm cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-3.5 h-3.5 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Join with Code" })]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-6 border-t border-[#e8dfd1]/80 text-[11px] text-[#8c7b6f] flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Memora Cloud • v2.0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setIsAuthOpen(true),
						className: "hover:text-[#e07a5f] transition-colors",
						children: "Settings"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "flex-1 p-6 sm:p-10 overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Private Memory Studio"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1",
							children: ["Welcome back, ", user.displayName.split(" ")[0]]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: "Create a private album and invite the people you want to share it with."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleAttemptCreate,
							className: "inline-flex items-center gap-2 rounded-2xl bg-[#2b2118] hover:bg-black text-white px-5 py-2.5 text-xs font-bold transition-all shadow cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Scrapbook" })]
						})
					})]
				}), displayedAlbums.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border-2 border-dashed border-[#e8dfd1] bg-white p-12 text-center max-w-xl mx-auto my-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] text-[#e07a5f] flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner",
							children: "📖"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif font-bold text-xl text-[#2b2118]",
							children: "You haven't created a scrapbook yet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-2 max-w-sm mx-auto leading-relaxed",
							children: "Start your first private digital notebook for a partner, your best friends, or a trip."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap justify-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setIsCreateOpen(true),
								className: "px-6 py-2.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow",
								children: "Create Your First Album"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setIsJoinOpen(true),
								className: "px-5 py-2.5 rounded-2xl border border-[#e8dfd1] bg-white text-xs font-semibold text-[#2b2118] hover:bg-[#ebdccc]",
								children: "Enter an Invite Code"
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
					children: displayedAlbums.map((album) => {
						album.pages.reduce((sum, p) => sum + p.elements.filter((el) => el.kind === "photo").length, 0);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => handleOpenAlbum(album.id),
							className: "group relative cursor-pointer rounded-3xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f]/60 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-[16/10] w-full overflow-hidden bg-[#ebdccc]",
								children: [
									album.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: album.coverImage,
										alt: album.title,
										className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500",
										loading: "lazy"
									}) : album.customTheme ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative w-full h-full flex flex-col items-center justify-center p-6 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneryBackdrop, {
												theme: album.customTheme,
												compact: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "relative z-10 text-2xl font-bold tracking-tight drop-shadow-sm",
												style: {
													fontFamily: album.customTheme.headingFont,
													color: album.customTheme.palette.textColor
												},
												children: album.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "relative z-10 text-[10px] mt-1.5 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-semibold shadow-xs",
												style: {
													backgroundColor: `${album.customTheme.palette.noteBgColor}cc`,
													color: album.customTheme.palette.textColor
												},
												children: album.customTheme.themeName
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full h-full flex flex-col items-center justify-center p-6 text-center text-white",
										style: { backgroundColor: album.coverColor || "#e07a5f" },
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-serif text-2xl font-bold tracking-tight drop-shadow",
											children: album.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs opacity-80 mt-1 uppercase tracking-widest font-mono",
											children: [album.theme, " edition"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border border-white/20",
										children: album.type === "two-person" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3 h-3 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "2-Person Album" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3 h-3 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Group Album" })] })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#2b2118] text-[10px] font-mono font-bold shadow",
										children: album.inviteCode
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-5 flex-1 flex flex-col justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif font-bold text-lg text-[#2b2118] group-hover:text-[#e07a5f] transition-colors truncate",
									children: album.title
								}), album.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#8c7b6f] mt-1 line-clamp-1",
									children: album.description
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 pt-3 border-t border-[#e8dfd1]/80 flex items-center justify-between text-xs text-[#8c7b6f]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [album.pages.length, " Pages"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [album.members.length, " Members"] })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 text-[11px] font-bold text-[#e07a5f] group-hover:translate-x-1 transition-transform",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
									})]
								})]
							})]
						}, album.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateAlbumModal, {
				isOpen: isCreateOpen,
				onClose: () => setIsCreateOpen(false),
				onAlbumCreated: (created) => handleOpenAlbum(created.id)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinAlbumModal, {
				isOpen: isJoinOpen,
				onClose: () => setIsJoinOpen(false),
				onJoined: (joined) => handleOpenAlbum(joined.id)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModal, {
				isOpen: isAuthOpen,
				onClose: () => setIsAuthOpen(false),
				initialMode: "profile"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingModal, {
				isOpen: isPricingOpen,
				onClose: () => setIsPricingOpen(false),
				onPlanChanged: () => setUser(MemoraStore.getUser())
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentVerifyModal, {
				isOpen: isStudentOpen,
				onClose: () => setIsStudentOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BillingModal, {
				isOpen: isBillingOpen,
				onClose: () => setIsBillingOpen(false),
				onOpenPricing: () => setIsPricingOpen(true)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminModal, {
				isOpen: isAdminOpen,
				onClose: () => setIsAdminOpen(false)
			})
		]
	});
}
//#endregion
export { DashboardPage as component };
