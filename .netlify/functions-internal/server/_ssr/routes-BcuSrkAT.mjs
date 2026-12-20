import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as MessageCircle, E as Palette, F as Heart, U as Cloud, Z as BookOpen, et as ArrowRight, f as Sparkles, i as Users, k as Lock } from "../_libs/lucide-react.mjs";
import { n as PricingModal, t as AuthModal } from "./AuthModal-BQygLk9O.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BcuSrkAT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var postcard_default = "/assets/postcard-DoM_Vr6m.jpg";
var polaroid_default = "/assets/polaroid-H0ikmlCu.jpg";
var family_default = "/assets/family-C3G7CEM8.jpg";
var couple_default = "/assets/couple-t3dOJfzl.jpg";
var group_default = "/assets/group-kaxvrCiX.jpg";
var features = [
	{
		title: "Beautiful Scrapbook Pages",
		desc: "Compose spreads with a simple, Canva-like freeform editor.",
		icon: Palette
	},
	{
		title: "Flexible Scrapbook Editing",
		desc: "Arrange photos, notes, shapes, and stickers on every page.",
		icon: Sparkles
	},
	{
		title: "Private Album Access",
		desc: "Keep personal albums separate from public social feeds.",
		icon: Lock
	},
	{
		title: "Couple & Group Layouts",
		desc: "Choose a scrapbook style that fits your memories.",
		icon: Users
	},
	{
		title: "Notes Alongside Photos",
		desc: "Add captions and messages beside the memories they describe.",
		icon: MessageCircle
	},
	{
		title: "Keep Your Work Together",
		desc: "Organize your scrapbook pages in one place.",
		icon: Cloud
	},
	{
		title: "Realistic Page Flipping",
		desc: "Turn spreads and watch pages curl like a real physical notebook.",
		icon: BookOpen
	},
	{
		title: "Photos, Notes & Text",
		desc: "Handwritten notes, polaroids, captions, and heartfelt quotes.",
		icon: Heart
	},
	{
		title: "Drawings & Stickers",
		desc: "Doodle freehand, sketch memories, and place expressive stickers.",
		icon: Sparkles
	}
];
var templates = [
	{
		name: "Romantic & Sunset",
		theme: "For couples, anniversaries & love stories",
		color: "#e07a5f"
	},
	{
		name: "Vintage & Kraft",
		theme: "Antique paper textures & botanical dried flowers",
		color: "#9c6644"
	},
	{
		name: "Travel & Explorer",
		theme: "Road trips, postcards, maps & adventure notes",
		color: "#2a9d8f"
	},
	{
		name: "Friendship & Play",
		theme: "Golden hour polaroids & inside joke stickers",
		color: "#e76f51"
	},
	{
		name: "Family Heritage",
		theme: "Generations of recipes, holiday tables & reunions",
		color: "#606c38"
	},
	{
		name: "Midnight Scrapbook",
		theme: "Dark leather covers with gold gel ink accents",
		color: "#2b2118"
	}
];
function Index() {
	const navigate = useNavigate();
	const [isAuthOpen, setIsAuthOpen] = (0, import_react.useState)(false);
	const [isPricingOpen, setIsPricingOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "font-sans bg-[#faf7f2] text-[#2b2118] min-h-screen selection:bg-[#e07a5f]/20 selection:text-[#e07a5f]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-40 bg-[#faf7f2]/90 backdrop-blur-md border-b border-[#e8dfd1]/80",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-2.5 no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-[#e07a5f] text-white flex items-center justify-center font-serif font-black text-xl shadow-md",
								children: "M"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-serif font-black text-xl tracking-wider text-[#2b2118]",
									children: "MEMORA"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase tracking-widest text-[#8c7b6f] -mt-1 font-semibold",
									children: "Private Scrapbooks"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden md:flex items-center gap-8 text-xs font-semibold text-[#6e5d50]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "#how",
									className: "hover:text-[#e07a5f] transition-colors",
									children: "How it works"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "#features",
									className: "hover:text-[#e07a5f] transition-colors",
									children: "Features"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "#albums",
									className: "hover:text-[#e07a5f] transition-colors",
									children: "Albums"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "#templates",
									className: "hover:text-[#e07a5f] transition-colors",
									children: "Templates"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setIsPricingOpen(true),
									className: "hover:text-[#e07a5f] transition-colors font-semibold cursor-pointer",
									children: "Plans & Pricing"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setIsAuthOpen(true),
								className: "text-xs font-semibold text-[#5a483c] hover:text-[#2b2118] px-3 py-2 cursor-pointer",
								children: "Sign In"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/dashboard",
								className: "rounded-full bg-[#2b2118] hover:bg-black text-white px-5 py-2.5 text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Launch Studio" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "relative overflow-hidden pt-12 pb-24 sm:pt-20 sm:pb-32 px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl grid items-center gap-12 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] text-xs font-bold uppercase tracking-wider",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Private • Collaborative • Yours" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#2b2118] leading-[1.05]",
								children: [
									"Create ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#e07a5f] italic",
										children: "Memories."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"Together."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base sm:text-lg text-[#6e5d50] max-w-lg leading-relaxed",
								children: "A private digital scrapbook where you and the people you love can create, edit, and keep memories together like a real physical notebook."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex flex-wrap gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/dashboard",
									className: "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] px-7 py-3.5 text-sm font-bold text-white transition-all shadow-lg hover:shadow-[#e07a5f]/25 hover:-translate-y-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Your Scrapbook" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/join",
									className: "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#e8dfd1] bg-white hover:bg-[#ebdccc] px-7 py-3.5 text-sm font-bold text-[#2b2118] transition-all shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Join an Album" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f]",
								children: "Create an account • Design private scrapbook pages • Start for free"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mx-auto w-full max-w-lg aspect-[4/3] rounded-3xl bg-[#4a3b32] p-4 shadow-2xl border-4 border-[#3a2c24] flex items-center justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full h-full flex rounded-2xl overflow-hidden shadow-inner bg-stone-100 paper-cream",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 p-5 flex flex-col justify-between border-r border-stone-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-12 h-3 mx-auto -mt-3 mb-2 washi-tape opacity-85" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-serif font-bold text-lg text-[#2b2118]",
											children: "Favorite Moment"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-hand text-base text-[#6b4e28] mt-1 leading-snug",
											children: "\"Add a note to remember this moment...\""
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full aspect-[4/3] rounded-lg overflow-hidden shadow-sm border-2 border-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: postcard_default,
											alt: "Scrapbook photo example",
											className: "w-full h-full object-cover"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3 h-full notebook-spine shrink-0 z-20" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 p-5 flex flex-col justify-between border-l border-stone-300 paper-kraft animate-page-turn",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-2xl",
												children: "✨"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full aspect-square rounded-sm bg-white p-2 pb-5 shadow border border-stone-200",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: polaroid_default,
												alt: "Polaroid scrapbook photo example",
												className: "w-full h-full object-cover"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-hand text-sm text-[#3d2b1f] text-center",
											children: "A memory to keep"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute -bottom-3 -right-3 rounded-2xl bg-[#2b2118] text-white px-4 py-2 text-xs font-bold shadow-xl border border-white/20 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your scrapbook" })]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				id: "how",
				className: "py-20 bg-[#f5ede0] px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-14 text-center max-w-2xl mx-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Simple & Intuitive"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1",
							children: "A scrapbook that feels like yours, not an algorithm."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-6 md:grid-cols-3",
						children: [
							{
								num: "01",
								title: "Start your scrapbook",
								desc: "Pick an artistic theme, name your album, and select a private 2-person or group layout."
							},
							{
								num: "02",
								title: "Invite your people",
								desc: "Share a secret invite code or private link. Nobody enters without your direct invitation."
							},
							{
								num: "03",
								title: "Create & flip together",
								desc: "Place photos, notes, drawings, and stickers live — then turn pages like a genuine physical notebook."
							}
						].map((step, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-sm hover:shadow-md transition-shadow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-serif font-black text-4xl text-[#e07a5f]/40",
									children: step.num
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif font-bold text-xl text-[#2b2118] mt-3",
									children: step.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#6e5d50] mt-2 leading-relaxed",
									children: step.desc
								})
							]
						}, idx))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				id: "features",
				className: "py-24 px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-14 text-center max-w-2xl mx-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Crafted for Emotion"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1",
							children: "Everything you need to keep what matters."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: features.map((f, i) => {
							const Icon = f.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-white border border-[#e8dfd1] p-6 shadow-sm hover:border-[#e07a5f] hover:shadow-md transition-all group",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] text-[#e07a5f] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-serif font-bold text-lg text-[#2b2118]",
										children: f.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6e5d50] mt-1.5 leading-relaxed",
										children: f.desc
									})
								]
							}, i);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				id: "albums",
				className: "py-20 bg-[#f5ede0] px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Private Modes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1",
							children: "Built for couples and close friend circles."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/dashboard",
							className: "text-xs font-bold text-[#e07a5f] hover:underline flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Explore Studio Albums" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-6 sm:grid-cols-3",
						children: [
							{
								title: "Scrapbook for Two",
								desc: "A private layout for shared memories",
								img: couple_default,
								tag: "2-Person"
							},
							{
								title: "Family Scrapbook",
								desc: "A place to collect family stories",
								img: family_default,
								tag: "Family"
							},
							{
								title: "Travel Journal",
								desc: "Keep photos and notes from a trip",
								img: group_default,
								tag: "Travel"
							}
						].map((alb, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => navigate({ to: "/dashboard" }),
							className: "cursor-pointer rounded-3xl bg-white border border-[#e8dfd1] p-4 shadow-sm hover:shadow-lg transition-all group",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative aspect-[4/3] rounded-2xl overflow-hidden mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: alb.img,
										alt: alb.title,
										className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold",
										children: alb.tag
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif font-bold text-base text-[#2b2118] group-hover:text-[#e07a5f] transition-colors",
									children: alb.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-[#8c7b6f] mt-0.5",
									children: alb.desc
								})
							]
						}, idx))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				id: "templates",
				className: "py-24 px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-14 text-center max-w-2xl mx-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold uppercase tracking-wider text-[#e07a5f]",
							children: "Artistic Themes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-3xl sm:text-4xl font-bold text-[#2b2118] mt-1",
							children: "Start from beautiful designer templates."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: templates.map((tpl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-white border border-[#e8dfd1] p-5 flex items-start gap-3 shadow-sm hover:border-[#e07a5f] transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-8 h-8 rounded-xl shrink-0 mt-0.5 shadow-sm border border-black/10",
								style: { backgroundColor: tpl.color }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-serif font-bold text-base text-[#2b2118]",
								children: tpl.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#8c7b6f] mt-0.5",
								children: tpl.theme
							})] })]
						}, i))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "py-24 px-6 bg-[#2b2118] text-white text-center relative overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 max-w-2xl mx-auto space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-4xl sm:text-5xl font-bold leading-tight",
							children: "Start collecting what matters."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm sm:text-base text-stone-300 max-w-md mx-auto",
							children: "Free starter album. No ads, no public feeds, no data brokers. Only private memories."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 flex flex-wrap justify-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								className: "rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white px-8 py-3.5 text-sm font-bold shadow-lg transition-all",
								children: "Open Your Scrapbook"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/join",
								className: "rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 text-white px-7 py-3.5 text-sm font-bold transition-all",
								children: "Join an Album"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "py-10 bg-[#1e1713] text-stone-400 px-6 border-t border-stone-800 text-xs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-serif font-bold text-white text-sm",
								children: "MEMORA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Private collaborative digital scrapbooks" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#how",
								className: "hover:text-white transition-colors",
								children: "How it works"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#features",
								className: "hover:text-white transition-colors",
								children: "Features"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/join",
								className: "hover:text-white transition-colors",
								children: "Join Album"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								className: "text-[#e07a5f] hover:underline font-bold",
								children: "Studio"
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModal, {
				isOpen: isAuthOpen,
				onClose: () => setIsAuthOpen(false),
				onSuccess: () => navigate({ to: "/dashboard" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingModal, {
				isOpen: isPricingOpen,
				onClose: () => setIsPricingOpen(false)
			})
		]
	});
}
//#endregion
export { Index as component };
