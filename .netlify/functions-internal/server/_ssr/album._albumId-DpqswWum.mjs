import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Route } from "./album._albumId-D2O2zxi8.mjs";
import { d as startAlbumCloudSync, f as stopAlbumCloudSync, i as getMongoSession, n as MemoraStore, o as onMongoAuthStateChange, t as ALL_STICKERS } from "./album-cloud-sync-D6mxGQyO.mjs";
import { A as LockOpen, B as Crop, D as MessageCircle, E as Palette, H as Copy, J as ChevronLeft, M as Layers, N as KeyRound, P as Image$1, Q as ArrowUp, S as Redo2, T as PenLine, W as CloudCheck, X as Brush, Y as Check, Z as BookOpen, _ as Share2, b as RotateCcw, c as Type, d as Square, f as Sparkles, g as ShieldAlert, h as ShieldCheck, j as Link$1, k as Lock, l as Trash2, m as SlidersVertical, n as X, nt as ArrowDown, o as Upload, p as Smile, q as ChevronRight, r as WandSparkles, s as Undo2, tt as ArrowLeft, v as Send, w as Plus, y as RotateCw, z as Eraser } from "../_libs/lucide-react.mjs";
import { n as JoinAlbumModal, r as SceneryBackdrop, t as AIPageGenerator } from "./JoinAlbumModal-DDwhY_YR.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as PricingModal, t as AuthModal } from "./AuthModal-BQygLk9O.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/album._albumId-DpqswWum.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DrawingCanvas({ onSave, onCancel }) {
	const canvasRef = (0, import_react.useRef)(null);
	const [isDrawing, setIsDrawing] = (0, import_react.useState)(false);
	const [mode, setMode] = (0, import_react.useState)("brush");
	const [color, setColor] = (0, import_react.useState)("#2b2118");
	const [size, setSize] = (0, import_react.useState)(4);
	const [hasContent, setHasContent] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
	}, []);
	const startDrawing = (e) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
		const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
		const x = clientX - rect.left;
		const y = clientY - rect.top;
		ctx.beginPath();
		ctx.moveTo(x, y);
		setIsDrawing(true);
	};
	const draw = (e) => {
		if (!isDrawing) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
		const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
		const x = clientX - rect.left;
		const y = clientY - rect.top;
		if (mode === "eraser") {
			ctx.globalCompositeOperation = "destination-out";
			ctx.lineWidth = size * 3;
		} else {
			ctx.globalCompositeOperation = "source-over";
			ctx.strokeStyle = color;
			ctx.lineWidth = size;
		}
		ctx.lineTo(x, y);
		ctx.stroke();
		setHasContent(true);
	};
	const stopDrawing = () => {
		setIsDrawing(false);
	};
	const clearCanvas = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		setHasContent(false);
	};
	const handleFinish = () => {
		const canvas = canvasRef.current;
		if (!canvas || !hasContent) {
			onCancel();
			return;
		}
		onSave(canvas.toDataURL("image/png"));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#faf7f2] border border-[#e8dfd1] rounded-3xl p-5 shadow-2xl flex flex-col items-center max-w-2xl w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full flex items-center justify-between pb-3 mb-3 border-b border-[#e8dfd1]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMode("brush"),
									className: `p-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold ${mode === "brush" ? "bg-[#2b2118] text-white" : "bg-white text-[#2b2118] border border-[#e8dfd1]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brush, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pen" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMode("eraser"),
									className: `p-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold ${mode === "eraser" ? "bg-[#2b2118] text-white" : "bg-white text-[#2b2118] border border-[#e8dfd1]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eraser, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Eraser" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: clearCanvas,
									className: "p-2 rounded-xl bg-white border border-[#e8dfd1] text-xs font-semibold text-[#8c7b6f] hover:text-red-600 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5",
							children: [
								"#2b2118",
								"#e07a5f",
								"#3d5a80",
								"#2a9d8f",
								"#e76f51",
								"#c77dff"
							].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setColor(c);
									setMode("brush");
								},
								className: `w-6 h-6 rounded-full border-2 transition-transform ${color === c && mode === "brush" ? "scale-125 border-black shadow" : "border-white"}`,
								style: { backgroundColor: c }
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-[#5a483c]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Size" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: "2",
								max: "20",
								value: size,
								onChange: (e) => setSize(Number(e.target.value)),
								className: "w-20 accent-[#e07a5f]"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative rounded-2xl bg-white border border-[#e8dfd1] shadow-inner overflow-hidden cursor-crosshair",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: 600,
						height: 400,
						onMouseDown: startDrawing,
						onMouseMove: draw,
						onMouseUp: stopDrawing,
						onMouseLeave: stopDrawing,
						onTouchStart: startDrawing,
						onTouchMove: draw,
						onTouchEnd: stopDrawing,
						className: "touch-none w-[340px] sm:w-[580px] h-[340px]"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full flex items-center justify-between pt-4 mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onCancel,
						className: "px-5 py-2.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-bold text-[#5a483c] hover:bg-[#ebdccc] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleFinish,
						disabled: !hasContent,
						className: "px-6 py-2.5 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Drawing to Page" })]
					})]
				})
			]
		})
	});
}
function AlbumChat({ album, isOpen, onClose }) {
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [inputText, setInputText] = (0, import_react.useState)("");
	const messagesEndRef = (0, import_react.useRef)(null);
	const currentUser = MemoraStore.getUser();
	(0, import_react.useEffect)(() => {
		setMessages(MemoraStore.getChatMessages(album.id));
		return MemoraStore.subscribe(() => {
			setMessages(MemoraStore.getChatMessages(album.id));
		});
	}, [album.id]);
	(0, import_react.useEffect)(() => {
		if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isOpen]);
	const handleSend = (e) => {
		e.preventDefault();
		if (!inputText.trim()) return;
		MemoraStore.sendChatMessage(album.id, inputText.trim());
		setInputText("");
	};
	const handleAddQuickEmoji = (emoji) => {
		setInputText((prev) => prev + emoji);
	};
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-y-0 right-0 z-40 w-full sm:w-96 bg-[#faf7f2] border-l border-[#e8dfd1] shadow-2xl flex flex-col text-[#2b2118] animate-in slide-in-from-right duration-300",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 border-b border-[#e8dfd1] bg-[#f5ede0] flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-2 rounded-xl bg-white border border-[#e8dfd1] text-[#e07a5f]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-serif font-bold text-sm text-[#2b2118]",
						children: "Album Chat"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-[#8c7b6f] flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }),
							album.members.length,
							" members • private"
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "p-1.5 rounded-lg text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2.5 bg-white border-b border-[#e8dfd1] flex items-center gap-2 overflow-x-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]",
					children: "Members:"
				}), album.members.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0 px-2 py-0.5 rounded-full bg-[#faf7f2] border border-[#e8dfd1] text-[11px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-2 h-2 rounded-full",
						style: { backgroundColor: m.color || "#e07a5f" }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-[#2b2118]",
						children: m.displayName.split(" ")[0]
					})]
				}, m.userId))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-3.5",
				children: [messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-2xl bg-[#ebdccc]/50 flex items-center justify-center text-xl mb-2",
							children: "💌"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif font-bold text-sm text-[#2b2118]",
							children: "Start the conversation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs mt-1",
							children: "Talk about memories, suggest photos, and plan spreads together."
						})
					]
				}) : messages.map((msg) => {
					const isMe = msg.userId === currentUser.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col ${isMe ? "items-end" : "items-start"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 mb-1 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold",
								style: { color: msg.userColor || "#e07a5f" },
								children: isMe ? "You" : msg.userName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-[#a09084]",
								children: new Date(msg.createdAt).toLocaleTimeString([], {
									hour: "2-digit",
									minute: "2-digit"
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${isMe ? "bg-[#2b2118] text-white rounded-br-none" : "bg-white border border-[#e8dfd1] text-[#2b2118] rounded-bl-none"}`,
							children: [msg.body, msg.photoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: msg.photoUrl,
								alt: "Attachment",
								className: "mt-2 rounded-lg max-h-40 w-auto object-cover"
							})]
						})]
					}, msg.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 py-1.5 bg-[#f5ede0]/60 border-t border-[#e8dfd1] flex items-center gap-2 text-sm",
				children: [
					"❤️",
					"✨",
					"📸",
					"🍦",
					"🏖️",
					"😂",
					"🎉"
				].map((emoji) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => handleAddQuickEmoji(emoji),
					className: "hover:scale-125 transition-transform",
					children: emoji
				}, emoji))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSend,
				className: "p-3 border-t border-[#e8dfd1] bg-white flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					value: inputText,
					onChange: (e) => setInputText(e.target.value),
					placeholder: "Write a memory note...",
					className: "flex-1 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-3.5 py-2 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: !inputText.trim(),
					className: "p-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white transition-colors disabled:opacity-40",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
				})]
			})
		]
	});
}
function AlbumShareModal({ album, isOpen, onClose }) {
	const [copiedCode, setCopiedCode] = (0, import_react.useState)(false);
	const [copiedLink, setCopiedLink] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/join?code=${album.inviteCode}` : `https://memora.app/join?code=${album.inviteCode}`;
	const copyToClipboard = (text, type) => {
		navigator.clipboard.writeText(text);
		if (type === "code") {
			setCopiedCode(true);
			setTimeout(() => setCopiedCode(false), 2e3);
		} else {
			setCopiedLink(true);
			setTimeout(() => setCopiedLink(false), 2e3);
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
							className: "inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e07a5f]/15 border border-[#e07a5f]/30 text-[#e07a5f] mb-3 shadow-inner",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold tracking-tight text-[#2b2118]",
							children: "Invite Collaborators"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: ["Share access to ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-[#2b2118]",
								children: [
									"\"",
									album.title,
									"\""
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white border border-[#e8dfd1] p-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]",
								children: "Private Invite Code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex items-center justify-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-2xl font-black text-[#e07a5f] tracking-widest",
									children: album.inviteCode
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => copyToClipboard(album.inviteCode, "code"),
									className: "p-2 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] text-[#2b2118] hover:bg-[#ebdccc] transition-colors",
									title: "Copy code",
									children: copiedCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-4 h-4" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-semibold text-[#5a483c] mb-1.5",
							children: "Direct Invite Link"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								readOnly: true,
								value: shareUrl,
								className: "flex-1 rounded-xl bg-white border border-[#e8dfd1] px-3.5 py-2 text-xs text-[#5a483c] font-mono truncate select-all"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => copyToClipboard(shareUrl, "link"),
								className: "rounded-xl bg-[#2b2118] hover:bg-black text-white px-4 py-2 text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0",
								children: [copiedLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedLink ? "Copied" : "Copy" })]
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-[#e9f5ed] border border-[#c4e4ce] p-3.5 flex items-start gap-2.5 text-xs text-[#285737]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold",
								children: "Private & Secure"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] leading-relaxed text-[#356d47] mt-0.5",
								children: "Anyone clicking this link must authenticate before they can view or edit pages. No public feeds or open URLs."
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-[#5a483c] mb-2 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Current Members (",
									album.members.length,
									")"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-normal text-[#8c7b6f]",
									children: album.type === "two-person" ? "2-person limit" : "Group album"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5 max-h-36 overflow-y-auto pr-1",
								children: album.members.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#e8dfd1] text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2.5 h-2.5 rounded-full",
												style: { backgroundColor: m.color || "#e07a5f" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium text-[#2b2118]",
												children: m.displayName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-[#8c7b6f]",
												children: [
													"(",
													m.email,
													")"
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] uppercase font-bold text-[#8c7b6f] px-2 py-0.5 rounded bg-[#faf7f2]",
										children: m.role
									})]
								}, m.userId))
							})]
						})
					]
				})
			]
		})
	});
}
var INSPIRING_PROMPTS = [
	"Rainy midnight walk through Tokyo alleys with glowing neon reflections and ramen steam",
	"Glass cabin under emerald northern lights surrounded by snowy pine mountains",
	"Kyoto cherry blossom garden at dawn with handwritten notes and matcha tea",
	"Golden hour beach roadtrip with turquoise ocean waves, shells, and polaroids",
	"Velvet starry desert night camp with glowing constellations and campfire stories",
	"Twilight lavender meadow picnic with vintage vinyl records and warm sunshine"
];
function AIPageGeneratorModal({ albumId, currentPageId, isOpen, onClose, onGenerated }) {
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [loadingStep, setLoadingStep] = (0, import_react.useState)(0);
	if (!isOpen) return null;
	const currentUser = MemoraStore.getUser();
	const handleGenerate = async (action) => {
		if (!prompt.trim()) return;
		setLoading(true);
		setLoadingStep(1);
		const stepInterval = setInterval(() => {
			setLoadingStep((prev) => prev < 3 ? prev + 1 : prev);
		}, 550);
		try {
			const generated = await AIPageGenerator.generatePageAsync(albumId, currentPageId, { prompt: prompt.trim() }, currentUser.id);
			clearInterval(stepInterval);
			setLoading(false);
			onGenerated(action, generated);
			onClose();
		} catch {
			clearInterval(stepInterval);
			setLoading(false);
			toast.error("Unable to compose page right now. Please try again.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-xl rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-7 sm:p-8 shadow-2xl text-[#2b2118] transition-all",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					disabled: loading,
					className: "absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors disabled:opacity-40 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] text-white shadow-lg mb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-7 h-7 animate-pulse" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-serif text-2xl font-bold tracking-tight text-[#2b2118] flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Studio Scene & Page Magic" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-amber-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-[#e07a5f] animate-pulse" }), "Studio Composer"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1 max-w-md mx-auto",
							children: "Imagine any scenery, atmosphere, or memory. We'll paint a matching horizon backdrop, palette, polaroids, handwritten notes, and stickers."
						})
					]
				}),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-12 flex flex-col items-center justify-center space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-12 h-12 rounded-full border-4 border-[#e07a5f]/30 border-t-[#e07a5f] animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-serif font-bold text-base text-[#2b2118]",
							children: [
								loadingStep === 1 && "Imagining sky gradients & scenery backdrop...",
								loadingStep === 2 && "Curating polaroids & matching typography...",
								loadingStep >= 3 && "Composing keepsake notes & charms..."
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1",
							children: "Crafting your custom scrapbook spread..."
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold text-[#5a483c] mb-1.5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Describe Your Scenery or Memory" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-[#8c7b6f]",
								children: "Any Place, Weather, or Vibe"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: prompt,
							onChange: (e) => setPrompt(e.target.value),
							placeholder: "e.g. Snowy pine cabin under emerald northern lights with hot cocoa and warm candlelight...",
							className: "w-full rounded-2xl bg-white border border-[#e8dfd1] p-4 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f] shadow-inner resize-none leading-relaxed"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold uppercase tracking-wider text-[#8c7b6f] mb-2",
							children: "Need inspiration? Tap a scene:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1",
							children: INSPIRING_PROMPTS.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPrompt(p),
								className: "text-left text-[11px] px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#e07a5f]/10 text-[#5a483c] transition-colors leading-tight line-clamp-1 cursor-pointer",
								children: [
									"“",
									p.slice(0, 52),
									"...”"
								]
							}, idx))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-[#e8dfd1] space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !prompt.trim(),
									onClick: () => handleGenerate("replace"),
									className: "w-full sm:flex-1 py-3 rounded-2xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style Current Page" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !prompt.trim(),
									onClick: () => handleGenerate("new"),
									className: "w-full sm:flex-1 py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create New Page" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !prompt.trim(),
								onClick: () => handleGenerate("theme-all"),
								className: "w-full py-2.5 rounded-2xl border border-[#e8dfd1] bg-white hover:bg-[#ebdccc]/50 text-[#2b2118] text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Scenery Theme Across Entire Album" })]
							})]
						})
					]
				})
			]
		})
	});
}
var HEART_PATH = "M50 92 C20 70 4 49 4 29 C4 13 16 3 30 3 C39 3 46 8 50 17 C54 8 61 3 70 3 C84 3 96 13 96 29 C96 49 80 70 50 92 Z";
var STAR_POINTS = "50,2 62,36 98,38 70,60 80,96 50,76 20,96 30,60 2,38 38,36";
function getMask(shape) {
	if (shape === "circle") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "49"
	});
	if (shape === "star") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: STAR_POINTS });
	if (shape === "heart") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: HEART_PATH });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: "0",
		y: "0",
		width: "100",
		height: "100"
	});
}
function CroppedImage({ src, alt, element, maskShape }) {
	const shape = maskShape || element.style?.imageShape || "none";
	const fit = element.style?.imageFit || (element.kind === "photo" || element.kind === "shape" ? "cover" : "contain");
	const zoom = Math.max(1, element.style?.imageZoom ?? 1);
	const positionX = element.style?.imagePositionX ?? 50;
	const positionY = element.style?.imagePositionY ?? 50;
	if (shape === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full h-full overflow-hidden pointer-events-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt,
			className: "w-full h-full",
			style: {
				objectFit: fit,
				objectPosition: `${positionX}% ${positionY}%`,
				transform: `scale(${zoom})`,
				transformOrigin: `${positionX}% ${positionY}%`
			}
		})
	});
	const id = `image-mask-${element.id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 100",
		className: "w-full h-full overflow-hidden pointer-events-none",
		role: "img",
		"aria-label": alt,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
			id,
			children: getMask(shape)
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("foreignObject", {
			x: "0",
			y: "0",
			width: "100",
			height: "100",
			clipPath: `url(#${id})`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					width: "100%",
					height: "100%",
					overflow: "hidden"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src,
					alt: "",
					style: {
						width: "100%",
						height: "100%",
						objectFit: fit,
						objectPosition: `${positionX}% ${positionY}%`,
						transform: `scale(${zoom})`,
						transformOrigin: `${positionX}% ${positionY}%`
					}
				})
			})
		})]
	});
}
function ShapeArtwork({ element }) {
	const shape = element.style?.shapeType || "rect";
	const fill = element.style?.backgroundColor || "#e07a5f";
	const borderColor = element.style?.borderColor || "transparent";
	const borderWidth = element.style?.borderWidth ?? 0;
	const imageFill = element.style?.imageFill;
	if (shape === "line") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full h-full rounded-full",
		style: { backgroundColor: fill }
	});
	if (imageFill) {
		const maskShape = shape === "circle" || shape === "heart" || shape === "star" ? shape : "none";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full h-full overflow-hidden",
			style: {
				borderRadius: shape === "circle" ? "50%" : shape === "rect" ? `${element.style?.borderRadius ?? 14}px` : void 0,
				border: borderWidth ? `${borderWidth}px solid ${borderColor}` : void 0,
				boxShadow: element.style?.shadow ? "0 8px 20px rgba(0,0,0,0.08)" : void 0
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
				src: imageFill,
				alt: "Photo inside shape",
				element,
				maskShape
			}), (shape === "heart" || shape === "star") && borderWidth > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 100 100",
				className: "pointer-events-none absolute inset-0 h-full w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
					fill: "none",
					stroke: borderColor,
					strokeWidth: borderWidth,
					children: shape === "heart" ? getMask("heart") : getMask("star")
				})
			})]
		});
	}
	if (shape === "rect" || shape === "circle") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative w-full h-full overflow-hidden",
		style: {
			backgroundColor: fill,
			borderRadius: shape === "circle" ? "50%" : `${element.style?.borderRadius ?? 14}px`,
			border: borderWidth ? `${borderWidth}px solid ${borderColor}` : void 0,
			boxShadow: element.style?.shadow ? "0 8px 20px rgba(0,0,0,0.08)" : void 0
		}
	});
	const id = `shape-mask-${element.id}`;
	const shapeNode = shape === "heart" ? getMask("heart") : getMask("star");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 100",
		className: `w-full h-full overflow-visible ${element.style?.shadow ? "drop-shadow-sm" : ""}`,
		children: [
			imageFill && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
				id,
				children: shapeNode
			}) }),
			imageFill ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: imageFill,
				x: "0",
				y: "0",
				width: "100",
				height: "100",
				preserveAspectRatio: "xMidYMid slice",
				clipPath: `url(#${id})`
			}) : import_react.cloneElement(shapeNode, { fill }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				fill: "none",
				stroke: borderColor,
				strokeWidth: borderWidth,
				children: shapeNode
			})
		]
	});
}
var MAX_IMAGE_DIMENSION = 1600;
function FreeformStickerCropper({ imageSrc, onCancel, onSave }) {
	const canvasRef = (0, import_react.useRef)(null);
	const imageRef = (0, import_react.useRef)(null);
	const [canvasSize, setCanvasSize] = (0, import_react.useState)(null);
	const [points, setPoints] = (0, import_react.useState)([]);
	const [isDrawing, setIsDrawing] = (0, import_react.useState)(false);
	const [stage, setStage] = (0, import_react.useState)("trace");
	const [croppedImage, setCroppedImage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const image = new Image();
		image.onload = () => {
			const scale = Math.min(1, MAX_IMAGE_DIMENSION / image.naturalWidth, MAX_IMAGE_DIMENSION / image.naturalHeight);
			const width = Math.max(1, Math.round(image.naturalWidth * scale));
			const height = Math.max(1, Math.round(image.naturalHeight * scale));
			imageRef.current = image;
			setCanvasSize({
				width,
				height
			});
		};
		image.onerror = () => toast.error("Could not open this image for cutting. Try uploading the image file instead.");
		if (/^https?:\/\//i.test(imageSrc)) image.crossOrigin = "anonymous";
		image.src = imageSrc;
		return () => {
			image.onload = null;
			image.onerror = null;
		};
	}, [imageSrc]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const image = imageRef.current;
		const context = canvas?.getContext("2d");
		if (!canvas || !context || !image || !canvasSize || stage !== "trace") return;
		context.clearRect(0, 0, canvas.width, canvas.height);
		context.drawImage(image, 0, 0, canvasSize.width, canvasSize.height);
		if (points.length > 0) {
			context.beginPath();
			context.moveTo(points[0].x, points[0].y);
			points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
			if (!isDrawing && points.length > 2) context.closePath();
			context.strokeStyle = "#ff5e48";
			context.lineWidth = Math.max(2, canvasSize.width / 500);
			context.lineJoin = "round";
			context.lineCap = "round";
			context.stroke();
		}
	}, [
		canvasSize,
		isDrawing,
		points,
		stage
	]);
	const getCanvasPoint = (event) => {
		const canvas = canvasRef.current;
		const rect = canvas?.getBoundingClientRect();
		if (!canvas || !rect || rect.width === 0 || rect.height === 0) return null;
		return {
			x: Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) / rect.width * canvas.width)),
			y: Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) / rect.height * canvas.height))
		};
	};
	const handlePointerDown = (event) => {
		if (stage !== "trace") return;
		const point = getCanvasPoint(event);
		if (!point) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		setPoints([point]);
		setIsDrawing(true);
	};
	const handlePointerMove = (event) => {
		if (!isDrawing) return;
		const point = getCanvasPoint(event);
		if (point) setPoints((previous) => [...previous, point]);
	};
	const handlePointerUp = (event) => {
		if (!isDrawing) return;
		const point = getCanvasPoint(event);
		if (point) setPoints((previous) => [...previous, point]);
		setIsDrawing(false);
	};
	const resetCrop = () => {
		setPoints([]);
		setCroppedImage(null);
		setStage("trace");
	};
	const cutOut = (0, import_react.useCallback)(() => {
		const image = imageRef.current;
		if (!image || !canvasSize || points.length < 3) {
			toast.info("Trace a closed outline around the part you want to keep first.");
			return;
		}
		const minX = Math.max(0, Math.floor(Math.min(...points.map((point) => point.x))));
		const minY = Math.max(0, Math.floor(Math.min(...points.map((point) => point.y))));
		const maxX = Math.min(canvasSize.width, Math.ceil(Math.max(...points.map((point) => point.x))));
		const maxY = Math.min(canvasSize.height, Math.ceil(Math.max(...points.map((point) => point.y))));
		const width = maxX - minX;
		const height = maxY - minY;
		if (width < 2 || height < 2) {
			toast.info("Make a larger outline around the part you want to keep.");
			return;
		}
		const output = document.createElement("canvas");
		output.width = width;
		output.height = height;
		const context = output.getContext("2d");
		if (!context) {
			toast.error("Your browser could not create the sticker cutout.");
			return;
		}
		try {
			context.beginPath();
			context.moveTo(points[0].x - minX, points[0].y - minY);
			points.slice(1).forEach((point) => context.lineTo(point.x - minX, point.y - minY));
			context.closePath();
			context.clip();
			context.drawImage(image, -minX, -minY, canvasSize.width, canvasSize.height);
			setCroppedImage(output.toDataURL("image/png"));
			setStage("preview");
		} catch {
			toast.error("The browser could not create a cutout from this image.");
		}
	}, [canvasSize, points]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[100] bg-black/70 p-3 sm:p-6 flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "sticker-cutout-title",
			className: "w-full max-w-3xl max-h-full overflow-y-auto rounded-2xl bg-[#faf7f2] text-[#2b2118] shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e8dfd1] bg-[#faf7f2] p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "sticker-cutout-title",
					className: "font-serif font-bold text-lg",
					children: "Freehand sticker cutout"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#8c7b6f]",
					children: stage === "trace" ? "Draw around the part to keep. The outside becomes transparent." : "Check the transparent cutout, then save it to your stickers."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onCancel,
					className: "rounded-full p-2 text-[#8c7b6f] hover:bg-[#ebdccc] cursor-pointer",
					"aria-label": "Close sticker cutout",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 p-4",
				children: [stage === "trace" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-48 rounded-xl border border-[#e8dfd1] bg-[#eee8df] p-2 flex items-center justify-center",
					children: canvasSize ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						width: canvasSize.width,
						height: canvasSize.height,
						onPointerDown: handlePointerDown,
						onPointerMove: handlePointerMove,
						onPointerUp: handlePointerUp,
						onPointerCancel: handlePointerUp,
						className: "max-h-[55vh] max-w-full touch-none cursor-crosshair",
						style: {
							width: "auto",
							height: "auto"
						},
						"aria-label": "Draw a freehand outline around the sticker"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#8c7b6f]",
						children: "Opening image…"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-48 rounded-xl border border-[#e8dfd1] p-6 flex items-center justify-center",
					style: {
						backgroundImage: "linear-gradient(45deg, #e8dfd1 25%, transparent 25%), linear-gradient(-45deg, #e8dfd1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e8dfd1 75%), linear-gradient(-45deg, transparent 75%, #e8dfd1 75%)",
						backgroundSize: "20px 20px",
						backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0"
					},
					children: croppedImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: croppedImage,
						alt: "Preview of freehand sticker cutout",
						className: "max-h-[55vh] max-w-full object-contain drop-shadow-lg"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap justify-end gap-2",
					children: stage === "trace" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: resetCrop,
						disabled: points.length === 0,
						className: "inline-flex items-center gap-1.5 rounded-xl border border-[#e8dfd1] bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), "Clear outline"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: cutOut,
						disabled: !canvasSize || points.length < 3 || isDrawing,
						className: "inline-flex items-center gap-1.5 rounded-xl bg-[#2b2118] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crop, { className: "h-3.5 w-3.5" }), "Cut out"]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: resetCrop,
						className: "inline-flex items-center gap-1.5 rounded-xl border border-[#e8dfd1] bg-white px-3 py-2 text-xs font-semibold cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), "Adjust cut"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => croppedImage && onSave(croppedImage),
						disabled: !croppedImage,
						className: "inline-flex items-center gap-1.5 rounded-xl bg-[#e07a5f] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), "Save & Add Sticker"]
					})] })
				})]
			})]
		})
	});
}
var SAMPLE_PHOTOS = [
	"https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
	"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
	"https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
	"https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80",
	"https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=800&q=80",
	"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80"
];
var BACKGROUND_OPTIONS = [
	{
		id: "paper-cream",
		name: "Cream Parchment",
		class: "paper-cream"
	},
	{
		id: "paper-grid",
		name: "Notebook Grid",
		class: "paper-grid"
	},
	{
		id: "paper-kraft",
		name: "Vintage Kraft",
		class: "paper-kraft"
	},
	{
		id: "paper-lines",
		name: "Lined Journal",
		class: "paper-lines"
	},
	{
		id: "paper-dots",
		name: "Bullet Dots",
		class: "paper-dots"
	},
	{
		id: "paper-dark",
		name: "Dark Leather",
		class: "paper-dark"
	}
];
var FONT_OPTIONS = [
	{
		label: "Serif",
		value: "Playfair Display"
	},
	{
		label: "Hand",
		value: "Caveat"
	},
	{
		label: "Modern",
		value: "Space Grotesk"
	},
	{
		label: "Clean",
		value: "Plus Jakarta Sans"
	},
	{
		label: "Bold",
		value: "Anton"
	}
];
var COLOR_SWATCHES = [
	"#2b2118",
	"#faf7f2",
	"#e07a5f",
	"#2a9d8f",
	"#3d5a80",
	"#9c6644",
	"#fbbf24",
	"#f472b6"
];
function ScrapbookEditor({ album: initialAlbum, initialPageIndex = 0, onBackToDashboard, onOpenFlipbook }) {
	const [album, setAlbum] = (0, import_react.useState)(initialAlbum);
	const [currentPageIndex, setCurrentPageIndex] = (0, import_react.useState)(initialPageIndex);
	const [selectedElementId, setSelectedElementId] = (0, import_react.useState)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)("text");
	const [isDrawingOpen, setIsDrawingOpen] = (0, import_react.useState)(false);
	const [isChatOpen, setIsChatOpen] = (0, import_react.useState)(false);
	const [isShareOpen, setIsShareOpen] = (0, import_react.useState)(false);
	const [isAIOpen, setIsAIOpen] = (0, import_react.useState)(false);
	const [isPricingOpen, setIsPricingOpen] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)("saved");
	const [dragPos, setDragPos] = (0, import_react.useState)(null);
	const [undoStack, setUndoStack] = (0, import_react.useState)([]);
	const [redoStack, setRedoStack] = (0, import_react.useState)([]);
	const fileInputRef = (0, import_react.useRef)(null);
	const stickerFileInputRef = (0, import_react.useRef)(null);
	const shapeImageInputRef = (0, import_react.useRef)(null);
	const canvasContainerRef = (0, import_react.useRef)(null);
	const [customStickers, setCustomStickers] = (0, import_react.useState)(() => MemoraStore.getCustomStickers());
	const [stickerCreatorOpen, setStickerCreatorOpen] = (0, import_react.useState)(false);
	const [stickerTab, setStickerTab] = (0, import_react.useState)("upload");
	const [stickerUrlInput, setStickerUrlInput] = (0, import_react.useState)("");
	const [stickerCropSource, setStickerCropSource] = (0, import_react.useState)(null);
	const [stickerCropLabel, setStickerCropLabel] = (0, import_react.useState)("");
	const [badgeTextInput, setBadgeTextInput] = (0, import_react.useState)("");
	const [badgeColor, setBadgeColor] = (0, import_react.useState)("#e07a5f");
	(0, import_react.useEffect)(() => {
		return MemoraStore.subscribe(() => {
			const refreshed = MemoraStore.getAlbumById(album.id);
			if (refreshed) setAlbum({ ...refreshed });
			setCustomStickers([...MemoraStore.getCustomStickers()]);
		});
	}, [album.id]);
	const currentPage = album.pages[currentPageIndex] || album.pages[0];
	const selectedElement = currentPage?.elements.find((el) => el.id === selectedElementId);
	const selectedElementHasEditableImage = selectedElement?.kind === "photo" || selectedElement?.kind === "sticker" && (selectedElement.content.startsWith("http") || selectedElement.content.startsWith("data:image") || selectedElement.content.startsWith("/api/media/")) || selectedElement?.kind === "shape" && Boolean(selectedElement.style?.imageFill);
	const getNextZIndex = () => (currentPage?.elements.reduce((highest, element) => Math.max(highest, element.z), 0) || 0) + 1;
	const notifySave = (0, import_react.useCallback)(() => {
		setSaveStatus("saving");
		setTimeout(() => setSaveStatus("saved"), 300);
	}, []);
	const cloneSnapshot = (page) => ({
		title: page.title,
		background: page.background,
		customTheme: page.customTheme ? structuredClone(page.customTheme) : void 0,
		elements: structuredClone(page.elements)
	});
	const pushUndoSnapshot = (0, import_react.useCallback)(() => {
		if (!currentPage) return;
		setUndoStack((prev) => [...prev.slice(-24), cloneSnapshot(currentPage)]);
		setRedoStack([]);
	}, [currentPage]);
	const handleUndo = (0, import_react.useCallback)(() => {
		if (!currentPage || undoStack.length === 0) return;
		const previous = undoStack[undoStack.length - 1];
		setUndoStack((prev) => prev.slice(0, -1));
		setRedoStack((prev) => [...prev, cloneSnapshot(currentPage)]);
		MemoraStore.replacePageSnapshot(album.id, currentPage.id, previous);
		setSelectedElementId(null);
		notifySave();
	}, [
		album.id,
		currentPage,
		undoStack,
		notifySave
	]);
	const handleRedo = (0, import_react.useCallback)(() => {
		if (!currentPage || redoStack.length === 0) return;
		const nextSnap = redoStack[redoStack.length - 1];
		setRedoStack((prev) => prev.slice(0, -1));
		setUndoStack((prev) => [...prev, cloneSnapshot(currentPage)]);
		MemoraStore.replacePageSnapshot(album.id, currentPage.id, nextSnap);
		setSelectedElementId(null);
		notifySave();
	}, [
		album.id,
		currentPage,
		redoStack,
		notifySave
	]);
	(0, import_react.useEffect)(() => {
		setUndoStack([]);
		setRedoStack([]);
		setSelectedElementId(null);
	}, [currentPageIndex]);
	(0, import_react.useEffect)(() => {
		const onKeyDown = (e) => {
			const target = e.target;
			const isEditingText = target?.isContentEditable || target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
				if (isEditingText) return;
				e.preventDefault();
				if (e.shiftKey) handleRedo();
				else handleUndo();
			} else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
				if (isEditingText) return;
				e.preventDefault();
				handleRedo();
			} else if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId && !isEditingText) {
				if (currentPage) {
					pushUndoSnapshot();
					MemoraStore.deleteElement(album.id, currentPage.id, selectedElementId);
					setSelectedElementId(null);
					notifySave();
				}
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		handleUndo,
		handleRedo,
		selectedElementId,
		currentPage,
		album.id,
		pushUndoSnapshot,
		notifySave
	]);
	const handleAddNewPage = (bg) => {
		const check = MemoraStore.checkCanAddPage(album.id);
		if (!check.allowed) {
			toast.info(check.reason || "Upgrade to add more pages.");
			setIsPricingOpen(true);
			return;
		}
		if (MemoraStore.addPage(album.id, bg)) {
			setCurrentPageIndex(album.pages.length);
			notifySave();
		}
	};
	const handleAIGenerated = (action, data) => {
		if (action === "theme-all") {
			pushUndoSnapshot();
			MemoraStore.applyThemeToAlbum(album.id, {
				background: data.background,
				customTheme: data.customTheme,
				applyToAllPages: true
			});
			if (currentPage) MemoraStore.replacePageSnapshot(album.id, currentPage.id, {
				title: data.title,
				background: data.background,
				customTheme: data.customTheme,
				elements: data.elements
			});
			toast.success(`Applied "${data.customTheme.themeName}" scenery theme across all pages!`);
			notifySave();
			return;
		}
		if (action === "replace" && currentPage) {
			pushUndoSnapshot();
			MemoraStore.replacePageSnapshot(album.id, currentPage.id, {
				title: data.title,
				background: data.background,
				customTheme: data.customTheme,
				elements: data.elements
			});
			toast.success(`Styled page with "${data.customTheme.themeName}"!`);
			notifySave();
		} else {
			const check = MemoraStore.checkCanAddPage(album.id);
			if (!check.allowed) {
				toast.info(check.reason || "Upgrade to add more pages.");
				setIsPricingOpen(true);
				return;
			}
			const newPage = MemoraStore.addPage(album.id, data.background, data.customTheme);
			if (newPage) {
				MemoraStore.replacePageSnapshot(album.id, newPage.id, {
					title: data.title,
					background: data.background,
					customTheme: data.customTheme,
					elements: data.elements.map((el) => ({
						...el,
						pageId: newPage.id
					}))
				});
				setCurrentPageIndex(album.pages.length);
				toast.success(`Created "${data.title}" page!`);
				notifySave();
			}
		}
	};
	const handleAddText = (type) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const isDark = currentPage.customTheme?.isDarkScene || currentPage.background === "paper-dark";
		const defaultTextColor = currentPage.customTheme?.palette.textColor || (isDark ? "#faf7f2" : "#2b2118");
		const styles = {
			heading: {
				fontFamily: "Playfair Display",
				fontSize: 32,
				fontWeight: "700",
				color: defaultTextColor,
				textAlign: "center"
			},
			note: {
				fontFamily: "Caveat",
				fontSize: 24,
				fontWeight: "600",
				color: isDark ? "#f5ede0" : "#5c4033",
				textAlign: "left"
			},
			body: {
				fontFamily: "Space Grotesk",
				fontSize: 16,
				fontWeight: "400",
				color: defaultTextColor,
				textAlign: "left"
			}
		};
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "text",
			content: {
				heading: "A Beautiful Memory",
				note: "Write your handwritten memory note here...",
				body: "Add your story, caption, or thoughts about this day."
			}[type],
			x: 20,
			y: 30,
			w: 60,
			h: 15,
			rotation: type === "note" ? -2 : 0,
			z: getNextZIndex(),
			style: styles[type]
		});
		if (created) setSelectedElementId(created.id);
		notifySave();
	};
	const handleAddSticker = (emoji) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "sticker",
			content: emoji,
			x: 42,
			y: 42,
			w: 12,
			h: 12,
			rotation: Math.floor(Math.random() * 20) - 10,
			z: getNextZIndex()
		});
		if (created) setSelectedElementId(created.id);
		notifySave();
	};
	const handleAddShape = (shapeType) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const accent = currentPage.customTheme?.palette.accentColor || "#e07a5f";
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "shape",
			content: shapeType,
			x: 30,
			y: 35,
			w: shapeType === "line" ? 50 : 28,
			h: shapeType === "line" ? 1 : shapeType === "rect" ? 16 : 34,
			rotation: 0,
			z: getNextZIndex(),
			style: {
				shapeType,
				backgroundColor: shapeType === "rect" ? currentPage.customTheme?.palette.noteBgColor || "#ffffff" : accent,
				borderColor: accent,
				borderWidth: 2,
				borderRadius: shapeType === "circle" ? 999 : 14,
				opacity: .9,
				shadow: shapeType === "rect"
			}
		});
		if (created) setSelectedElementId(created.id);
		notifySave();
	};
	const handleAddPhoto = (url) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const frame = currentPage.customTheme?.frameStyle || "polaroid";
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "photo",
			content: url,
			x: 18,
			y: 22,
			w: 50,
			h: 42,
			rotation: Math.floor(Math.random() * 8) - 4,
			z: getNextZIndex(),
			style: {
				frame,
				shadow: true
			}
		});
		if (created) setSelectedElementId(created.id);
		notifySave();
	};
	const handleFileUpload = async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0 || !currentPage) return;
		const readAsDataUrl = (file) => new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = (event) => resolve(event.target?.result || "");
			reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read file"));
			reader.readAsDataURL(file);
		});
		try {
			const dataUrls = (await Promise.all(files.map(readAsDataUrl))).filter(Boolean);
			if (dataUrls.length === 0) return;
			pushUndoSnapshot();
			const frame = currentPage.customTheme?.frameStyle || "polaroid";
			const baseZ = getNextZIndex();
			const columns = Math.ceil(Math.sqrt(dataUrls.length));
			const rows = Math.ceil(dataUrls.length / columns);
			const photoWidth = dataUrls.length === 1 ? 50 : Math.min(40, (84 - (columns - 1) * 4) / columns);
			const photoHeight = dataUrls.length === 1 ? 42 : Math.min(34, (78 - (rows - 1) * 5) / rows);
			let lastCreatedId = null;
			dataUrls.forEach((url, idx) => {
				const col = idx % columns;
				const row = Math.floor(idx / columns);
				const x = dataUrls.length === 1 ? 18 : 8 + col * (photoWidth + 4);
				const y = dataUrls.length === 1 ? 22 : 10 + row * (photoHeight + 5);
				const created = MemoraStore.addElement(album.id, currentPage.id, {
					kind: "photo",
					content: url,
					x,
					y,
					w: photoWidth,
					h: photoHeight,
					rotation: dataUrls.length === 1 ? Math.floor(Math.random() * 8) - 4 : idx % 2 === 0 ? -4 : 4,
					z: baseZ + idx,
					style: {
						frame,
						shadow: true
					}
				});
				if (created) lastCreatedId = created.id;
			});
			if (lastCreatedId) setSelectedElementId(lastCreatedId);
			notifySave();
			toast.success(dataUrls.length === 1 ? "Photo added to page!" : `Added ${dataUrls.length} photos to page!`);
		} catch {
			toast.error("Could not read one or more selected photos.");
		}
	};
	const handleAddCustomStickerToPage = (content, widthPct = 18) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "sticker",
			content,
			x: 38,
			y: 38,
			w: widthPct,
			h: widthPct,
			rotation: Math.floor(Math.random() * 14) - 7,
			z: getNextZIndex()
		});
		if (created) setSelectedElementId(created.id);
		notifySave();
	};
	const handleCustomStickerFileUpload = (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		const reader = new FileReader();
		reader.onload = (event) => {
			const dataUrl = event.target?.result;
			if (typeof dataUrl !== "string" || !dataUrl) {
				toast.error("Could not read the selected sticker image.");
				return;
			}
			setStickerCropLabel(file.name.replace(/\.[^/.]+$/, "").slice(0, 20) || "My Sticker");
			setStickerCropSource(dataUrl);
		};
		reader.onerror = () => toast.error("Could not read the selected sticker image.");
		reader.readAsDataURL(file);
	};
	const handleSaveCroppedSticker = (content) => {
		const saved = MemoraStore.addCustomSticker({
			label: stickerCropLabel || "My Sticker",
			kind: "image",
			content
		});
		handleAddCustomStickerToPage(saved.content, 20);
		setStickerCropSource(null);
		setStickerCropLabel("");
		setStickerUrlInput("");
		setStickerCreatorOpen(false);
		toast.success("Cutout saved & added to your stickers!");
	};
	const handleShapeImageUpload = (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || !selectedElement || selectedElement.kind !== "shape" || !currentPage) return;
		const reader = new FileReader();
		reader.onload = (event) => {
			const imageFill = event.target?.result;
			if (typeof imageFill !== "string" || !imageFill) {
				toast.error("Could not read the selected image.");
				return;
			}
			pushUndoSnapshot();
			MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { style: {
				...selectedElement.style,
				imageFill
			} });
			notifySave();
		};
		reader.onerror = () => toast.error("Could not read the selected image.");
		reader.readAsDataURL(file);
	};
	const handleRemoveShapeImage = () => {
		if (!selectedElement || selectedElement.kind !== "shape" || !currentPage) return;
		pushUndoSnapshot();
		const style = { ...selectedElement.style };
		delete style.imageFill;
		MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { style });
		notifySave();
	};
	const handleSaveUrlSticker = () => {
		const url = stickerUrlInput.trim();
		if (!/^https?:\/\/.+/i.test(url)) {
			toast.error("Please enter a valid http:// or https:// image URL.");
			return;
		}
		setStickerCropLabel("Web Sticker");
		setStickerCropSource(url);
	};
	const handleSaveBadgeSticker = () => {
		const text = badgeTextInput.trim();
		if (!text) {
			toast.error("Enter text or emoji for your custom sticker.");
			return;
		}
		const payload = `badge:${JSON.stringify({
			text,
			bgColor: badgeColor,
			textColor: "#ffffff"
		})}`;
		const saved = MemoraStore.addCustomSticker({
			label: text.slice(0, 18),
			kind: "badge",
			content: payload,
			bgColor: badgeColor,
			textColor: "#ffffff"
		});
		handleAddCustomStickerToPage(saved.content, 26);
		setBadgeTextInput("");
		setStickerCreatorOpen(false);
		toast.success("Custom badge sticker created!");
	};
	const handleAddDrawing = (dataUrl) => {
		if (!currentPage) return;
		pushUndoSnapshot();
		const created = MemoraStore.addElement(album.id, currentPage.id, {
			kind: "drawing",
			content: dataUrl,
			x: 10,
			y: 12,
			w: 78,
			h: 58,
			rotation: 0,
			z: getNextZIndex()
		});
		if (created) setSelectedElementId(created.id);
		setIsDrawingOpen(false);
		notifySave();
	};
	const handleDragStart = (e, elementId) => {
		e.stopPropagation();
		setSelectedElementId(elementId);
		const container = canvasContainerRef.current;
		if (!container || !currentPage) return;
		const el = currentPage.elements.find((item) => item.id === elementId);
		if (!el || el.isLocked) return;
		const rect = container.getBoundingClientRect();
		const startClientX = "touches" in e ? e.touches[0].clientX : e.clientX;
		const startClientY = "touches" in e ? e.touches[0].clientY : e.clientY;
		const startElX = el.x;
		const startElY = el.y;
		let latestX = startElX;
		let latestY = startElY;
		let hasMoved = false;
		const handleMove = (moveEvent) => {
			const clientX = "touches" in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
			const clientY = "touches" in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
			const deltaX = (clientX - startClientX) / rect.width * 100;
			const deltaY = (clientY - startClientY) / rect.height * 100;
			if (Math.abs(deltaX) > .3 || Math.abs(deltaY) > .3) hasMoved = true;
			latestX = Math.round(Math.max(-5, Math.min(90, startElX + deltaX)) * 10) / 10;
			latestY = Math.round(Math.max(-5, Math.min(90, startElY + deltaY)) * 10) / 10;
			setDragPos({
				id: elementId,
				x: latestX,
				y: latestY
			});
		};
		const handleEnd = () => {
			window.removeEventListener("mousemove", handleMove);
			window.removeEventListener("mouseup", handleEnd);
			window.removeEventListener("touchmove", handleMove);
			window.removeEventListener("touchend", handleEnd);
			setDragPos(null);
			if (hasMoved) {
				pushUndoSnapshot();
				MemoraStore.updateElement(album.id, currentPage.id, elementId, {
					x: latestX,
					y: latestY
				});
				notifySave();
			}
		};
		window.addEventListener("mousemove", handleMove);
		window.addEventListener("mouseup", handleEnd);
		window.addEventListener("touchmove", handleMove);
		window.addEventListener("touchend", handleEnd);
	};
	const updateSelectedStyle = (stylePatch) => {
		if (!selectedElement || !currentPage) return;
		pushUndoSnapshot();
		MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { style: {
			...selectedElement.style,
			...stylePatch
		} });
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
			z: getNextZIndex()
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
		MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { isLocked: !selectedElement.isLocked });
		notifySave();
	};
	const handleBringForward = () => {
		if (!selectedElement || !currentPage) return;
		pushUndoSnapshot();
		MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { z: getNextZIndex() });
		notifySave();
	};
	const handleSelectElement = (e, elementId) => {
		e.stopPropagation();
		if (!currentPage) return;
		if (!currentPage.elements.find((item) => item.id === elementId)) return;
		if (currentPage.elements.reduce((top, item) => item.z >= top.z ? item : top, currentPage.elements[0]).id !== elementId) {
			pushUndoSnapshot();
			MemoraStore.updateElement(album.id, currentPage.id, elementId, { z: currentPage.elements.reduce((highest, item) => Math.max(highest, item.z), 0) + 1 });
			notifySave();
		}
		setSelectedElementId(elementId);
	};
	const handleSendBackward = () => {
		if (!selectedElement || !currentPage) return;
		pushUndoSnapshot();
		MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { z: Math.max(1, selectedElement.z - 1) });
		notifySave();
	};
	const renderPhotoFrame = (el) => {
		const frame = el.style?.frame || "polaroid";
		if (frame === "polaroid") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "h-full flex flex-col bg-white p-2 pb-6 shadow-md rounded-sm border border-stone-200 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-12 h-3 mx-auto -mt-3.5 mb-1 washi-tape opacity-85 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
					src: el.content,
					alt: "Memory",
					element: el
				})
			})]
		});
		if (frame === "filmstrip") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "h-full flex flex-col bg-[#1b1815] p-2.5 shadow-xl rounded-md border border-stone-700 overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-between mb-1.5 px-1 opacity-55 shrink-0",
					children: [
						0,
						1,
						2,
						3,
						4
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-1.5 rounded-[1px] bg-stone-300" }, d))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 flex-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
						src: el.content,
						alt: "Memory",
						element: el
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-between mt-1.5 px-1 opacity-55 shrink-0",
					children: [
						0,
						1,
						2,
						3,
						4
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-1.5 rounded-[1px] bg-stone-300" }, d))
				})
			]
		});
		if (frame === "tape-corners" || frame === "tape-top") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative h-full bg-white p-1.5 shadow-lg rounded-md border border-stone-200",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-2 left-3 w-10 h-3 washi-tape-coral opacity-85" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-2 right-3 w-10 h-3 washi-tape-sage opacity-85" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
					src: el.content,
					alt: "Memory",
					element: el
				})
			]
		});
		if (frame === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
			src: el.content,
			alt: "Memory",
			element: el
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-2xl overflow-hidden shadow-lg border-2 border-white/80",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
				src: el.content,
				alt: "Memory",
				element: el
			})
		});
	};
	const renderShape = (el) => {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShapeArtwork, { element: el });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col h-screen w-full bg-[#f4ece1] text-[#2b2118] overflow-hidden select-none font-sans",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "h-14 bg-[#faf7f2] border-b border-[#e8dfd1] px-4 flex items-center justify-between shrink-0 shadow-sm z-30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onBackToDashboard,
						className: "p-1.5 rounded-xl border border-[#e8dfd1] hover:bg-[#ebdccc] text-[#2b2118] transition-colors cursor-pointer",
						title: "Back to Albums",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif font-bold text-base text-[#2b2118] truncate max-w-[140px] sm:max-w-md",
							children: album.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#e07a5f]/15 text-[#e07a5f] border border-[#e07a5f]/25",
							children: album.type === "two-person" ? "2-Person" : "Group"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[10px] text-[#8c7b6f] flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Page ",
								currentPageIndex + 1,
								" of ",
								album.pages.length
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-emerald-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudCheck, { className: "w-3 h-3" }), saveStatus === "saved" ? "Saved" : "Saving..."]
							})
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 sm:gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden md:flex items-center gap-1 pr-2 border-r border-[#e8dfd1]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleUndo,
								disabled: undoStack.length === 0,
								className: "p-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] disabled:opacity-35 text-[#2b2118] transition-colors cursor-pointer",
								title: "Undo (Ctrl+Z)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "w-3.5 h-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleRedo,
								disabled: redoStack.length === 0,
								className: "p-1.5 rounded-xl bg-white border border-[#e8dfd1] hover:bg-[#ebdccc] disabled:opacity-35 text-[#2b2118] transition-colors cursor-pointer",
								title: "Redo (Ctrl+Y)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "w-3.5 h-3.5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden lg:flex items-center -space-x-1.5 pr-2 border-r border-[#e8dfd1]",
							children: album.members.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-7 h-7 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-[10px] font-bold text-white uppercase",
								style: { backgroundColor: m.color || "#e07a5f" },
								title: `${m.displayName} (${m.isOnline ? "Active" : "Offline"})`,
								children: m.displayName[0]
							}, m.userId))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setIsAIOpen(true),
							className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white text-xs font-bold hover:brightness-110 transition-all shadow-md cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Scene Magic"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: onOpenFlipbook,
							className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Flipbook"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setIsShareOpen(true),
							className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e8dfd1] text-xs font-bold text-[#2b2118] hover:bg-[#ebdccc] transition-colors shadow-sm cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5 text-[#2a9d8f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Invite"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setIsChatOpen(!isChatOpen),
							className: `p-2 rounded-xl border transition-colors relative cursor-pointer ${isChatOpen ? "bg-[#e07a5f] text-white border-[#e07a5f]" : "bg-white border-[#e8dfd1] text-[#2b2118] hover:bg-[#ebdccc]"}`,
							title: "Album Chat",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex overflow-hidden relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-16 bg-[#faf7f2] border-r border-[#e8dfd1] flex flex-col items-center py-3 gap-2 shrink-0 z-20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setIsAIOpen(true),
								className: "w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-white bg-gradient-to-tr from-[#e07a5f] to-[#f4a261] shadow-md hover:scale-105 transition-all mb-1 cursor-pointer",
								title: "Imagine Scene & Compose Page",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-bold",
									children: "Magic"
								})]
							}),
							[
								{
									id: "text",
									label: "Text",
									icon: Type
								},
								{
									id: "photo",
									label: "Photos",
									icon: Image$1
								},
								{
									id: "shapes",
									label: "Shapes",
									icon: Square
								},
								{
									id: "stickers",
									label: "Stickers",
									icon: Smile
								},
								{
									id: "background",
									label: "Backdrop",
									icon: Palette
								}
							].map((item) => {
								const Icon = item.icon;
								const isActive = activeTab === item.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setActiveTab(isActive ? null : item.id),
									className: `w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${isActive ? "bg-[#2b2118] text-white shadow-md" : "text-[#8c7b6f] hover:bg-[#ebdccc] hover:text-[#2b2118]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] font-semibold",
										children: item.label
									})]
								}, item.id);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setIsDrawingOpen(true),
								className: "w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[#8c7b6f] hover:bg-[#ebdccc] hover:text-[#2b2118] transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brush, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-semibold",
									children: "Draw"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								ref: fileInputRef,
								onChange: handleFileUpload,
								accept: "image/*",
								multiple: true,
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								ref: stickerFileInputRef,
								onChange: handleCustomStickerFileUpload,
								accept: "image/*",
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								ref: shapeImageInputRef,
								onChange: handleShapeImageUpload,
								accept: "image/*",
								className: "hidden"
							})
						]
					}),
					activeTab && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-60 sm:w-64 bg-[#faf7f2] border-r border-[#e8dfd1] p-4 flex flex-col overflow-y-auto shrink-0 z-10 shadow-lg animate-in slide-in-from-left duration-200",
						children: [
							activeTab === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]",
										children: "Add Text"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => handleAddText("heading"),
										className: "w-full p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm group cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-serif font-bold text-lg text-[#2b2118] group-hover:text-[#e07a5f]",
											children: "Headline"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-[#8c7b6f]",
											children: "Playfair Display"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => handleAddText("note"),
										className: "w-full p-3 rounded-2xl bg-[#fff9eb] border border-[#f0e3c5] hover:border-[#e07a5f] text-center transition-all shadow-sm group cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-hand font-bold text-xl text-[#6b4e28] group-hover:text-[#e07a5f]",
											children: "Handwritten Note"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-[#8c7b6f]",
											children: "Caveat Script"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleAddText("body"),
										className: "w-full p-2.5 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-center transition-all shadow-sm cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-[#2b2118]",
											children: "Body caption text"
										})
									})
								]
							}),
							activeTab === "photo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]",
											children: "Photos"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => fileInputRef.current?.click(),
											className: "inline-flex items-center gap-1 text-[11px] font-bold text-[#e07a5f] hover:underline cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload" })]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => fileInputRef.current?.click(),
										className: "w-full py-4 rounded-2xl border-2 border-dashed border-[#e07a5f]/40 bg-[#e07a5f]/5 hover:bg-[#e07a5f]/10 text-[#e07a5f] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold",
												children: "Upload One or Multiple Photos"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-[#8c7b6f]",
												children: "Select multiple PNG, JPG, WebP"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-[#8c7b6f] mb-2",
										children: "Sample Memories"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-2",
										children: SAMPLE_PHOTOS.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											onClick: () => handleAddPhoto(url),
											className: "cursor-pointer rounded-xl overflow-hidden border border-[#e8dfd1] hover:scale-105 transition-transform aspect-[4/3]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: url,
												alt: "Sample",
												className: "w-full h-full object-cover"
											})
										}, i))
									})] })
								]
							}),
							activeTab === "shapes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]",
									children: "Shapes & Cards"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										{
											id: "rect",
											label: "Note Card"
										},
										{
											id: "circle",
											label: "Circle"
										},
										{
											id: "heart",
											label: "Heart"
										},
										{
											id: "star",
											label: "Star"
										},
										{
											id: "line",
											label: "Divider"
										}
									].map((sh) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleAddShape(sh.id),
										className: "p-3 rounded-2xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] hover:bg-[#ebdccc]/40 text-xs font-semibold text-[#2b2118] transition-all cursor-pointer",
										children: sh.label
									}, sh.id))
								})]
							}),
							activeTab === "stickers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]",
											children: "Sticker Pack"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-[#e07a5f] font-bold",
											children: [MemoraStore.getUser().plan.toUpperCase(), " Access"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setStickerCreatorOpen((prev) => !prev),
										className: "w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#e07a5f] to-[#f4a261] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 hover:brightness-105 transition-all cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stickerCreatorOpen ? "Close Sticker Creator" : "Create / Add Custom Sticker" })]
									}),
									stickerCreatorOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-2xl bg-white border border-[#e07a5f]/40 space-y-2.5 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex rounded-xl bg-[#f5ede0] p-0.5 text-[10px] font-bold",
												children: [
													{
														id: "upload",
														label: "Upload"
													},
													{
														id: "url",
														label: "Web URL"
													},
													{
														id: "badge",
														label: "Text Badge"
													}
												].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setStickerTab(tab.id),
													className: `flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${stickerTab === tab.id ? "bg-white text-[#2b2118] shadow-xs" : "text-[#8c7b6f]"}`,
													children: tab.label
												}, tab.id))
											}),
											stickerTab === "upload" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => stickerFileInputRef.current?.click(),
												className: "w-full py-3 rounded-xl border-2 border-dashed border-[#e07a5f]/40 bg-[#faf7f2] hover:bg-[#e07a5f]/10 text-[#e07a5f] flex flex-col items-center gap-1 text-[11px] font-bold cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload & Freehand Cutout" })]
											}),
											stickerTab === "url" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "url",
														value: stickerUrlInput,
														onChange: (e) => setStickerUrlInput(e.target.value),
														placeholder: "https://example.com/sticker.png",
														className: "w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-2.5 py-1.5 text-[11px] text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
													}),
													/^https?:\/\/.+/i.test(stickerUrlInput.trim()) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "p-2 rounded-xl bg-[#faf7f2] border border-[#e8dfd1] flex justify-center",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: stickerUrlInput.trim(),
															alt: "Preview",
															className: "h-14 w-auto object-contain drop-shadow"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleSaveUrlSticker,
														className: "w-full py-1.5 rounded-xl bg-[#2b2118] text-white text-[11px] font-bold hover:bg-black cursor-pointer",
														children: "Crop & Continue"
													})
												]
											}),
											stickerTab === "badge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: badgeTextInput,
														onChange: (e) => setBadgeTextInput(e.target.value),
														placeholder: "e.g. GOA '26 ✨ or Besties",
														className: "w-full rounded-xl bg-[#faf7f2] border border-[#e8dfd1] px-2.5 py-1.5 text-[11px] text-[#2b2118] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex items-center gap-1.5",
														children: [
															"#e07a5f",
															"#2a9d8f",
															"#3d5a80",
															"#2b2118",
															"#d97706",
															"#9333ea"
														].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => setBadgeColor(c),
															className: `w-5 h-5 rounded-full border-2 cursor-pointer ${badgeColor === c ? "border-black scale-110" : "border-white"}`,
															style: { backgroundColor: c }
														}, c))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleSaveBadgeSticker,
														className: "w-full py-1.5 rounded-xl bg-[#2b2118] text-white text-[11px] font-bold hover:bg-black cursor-pointer",
														children: "Create & Add Sticker"
													})
												]
											})
										]
									}),
									customStickers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-bold uppercase tracking-wider text-[#8c7b6f]",
											children: [
												"Your Custom Stickers (",
												customStickers.length,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 gap-2",
											children: customStickers.map((cs) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative group",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleAddCustomStickerToPage(cs.content, cs.kind === "badge" ? 26 : 20),
													className: "w-full h-12 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] p-1 flex items-center justify-center overflow-hidden cursor-pointer",
													title: cs.label,
													children: cs.kind === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: cs.content,
														alt: cs.label,
														className: "max-h-full max-w-full object-contain drop-shadow-xs"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-1.5 py-0.5 rounded-full text-[9px] font-bold truncate max-w-full",
														style: {
															backgroundColor: cs.bgColor || "#e07a5f",
															color: "#fff"
														},
														children: cs.label
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: (e) => {
														e.stopPropagation();
														MemoraStore.removeCustomSticker(cs.id);
													},
													className: "absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] hidden group-hover:flex items-center justify-center shadow cursor-pointer",
													title: "Remove custom sticker",
													children: "×"
												})]
											}, cs.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-4 gap-2",
										children: ALL_STICKERS.map((stk, idx) => {
											const isAllowed = MemoraStore.canUseSticker(stk);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => {
													if (isAllowed) handleAddSticker(stk.emoji);
													else {
														toast.info(`The ${stk.label} sticker (${stk.emoji}) requires the ${stk.minPlan.toUpperCase()} plan.`);
														setIsPricingOpen(true);
													}
												},
												className: `h-11 rounded-xl border transition-all text-2xl flex items-center justify-center relative cursor-pointer ${isAllowed ? "bg-white border-[#e8dfd1] hover:bg-[#ebdccc] hover:scale-125" : "bg-stone-100/80 border-dashed border-stone-300 opacity-60 hover:opacity-100"}`,
												title: isAllowed ? stk.label : `Requires ${stk.minPlan.toUpperCase()}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stk.emoji }), !isAllowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 absolute top-1 right-1 text-stone-500" })]
											}, idx);
										})
									})
								]
							}),
							activeTab === "background" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-gradient-to-br from-[#e07a5f]/15 to-[#f4a261]/15 border border-[#e07a5f]/30 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-xs font-bold text-[#e07a5f]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom Scenery Theme" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-[#5a483c] leading-snug",
											children: "Paint any sky, weather, or landscape across this page or the entire album."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setIsAIOpen(true),
											className: "w-full py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-sm cursor-pointer",
											children: "Imagine Scenery Theme"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-serif font-bold text-xs uppercase tracking-wider text-[#8c7b6f]",
										children: "Classic Paper Textures"
									}), BACKGROUND_OPTIONS.map((bg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												if (currentPage) {
													pushUndoSnapshot();
													MemoraStore.updatePageBackground(album.id, currentPage.id, bg.id, true);
													notifySave();
												}
											},
											className: `w-full p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${!currentPage?.customTheme && currentPage?.background === bg.id ? "border-[#2b2118] bg-white shadow-md font-bold" : "border-[#e8dfd1] bg-white/70 hover:border-[#b0a094]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-[#2b2118]",
												children: bg.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-5 h-5 rounded-lg border border-black/10 ${bg.class}` })]
										}), !currentPage?.customTheme && currentPage?.background === bg.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												MemoraStore.applyThemeToAlbum(album.id, {
													background: bg.id,
													applyToAllPages: true,
													clearCustomTheme: true
												});
												notifySave();
												toast.success(`Applied ${bg.name} to all ${album.pages.length} pages!`);
											},
											className: "w-full text-center text-[10px] font-bold text-[#e07a5f] hover:underline py-1 cursor-pointer",
											children: [
												"• Apply to ALL ",
												album.pages.length,
												" pages •"
											]
										})]
									}, bg.id))]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => setSelectedElementId(null),
						className: "flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 relative bg-[#ece3d5]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							ref: canvasContainerRef,
							className: `relative w-full max-w-2xl aspect-[3/4] sm:aspect-[4/3] rounded-2xl border border-[#d8ccbb] shadow-2xl transition-all overflow-hidden ${currentPage?.customTheme ? "" : currentPage?.background || "paper-cream"}`,
							children: [
								currentPage?.customTheme && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneryBackdrop, { theme: currentPage.customTheme }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 washi-tape opacity-80 z-10 pointer-events-none",
									style: currentPage?.customTheme ? { backgroundColor: currentPage.customTheme.palette.tapeColor } : void 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute top-3 left-4 text-[10px] font-mono z-10 pointer-events-none select-none opacity-75",
									style: { color: currentPage?.customTheme?.palette.textColor || "#a09084" },
									children: currentPage?.title || `Page ${currentPageIndex + 1}`
								}),
								currentPage?.elements.map((el) => {
									const isSelected = el.id === selectedElementId;
									const liveX = dragPos?.id === el.id ? dragPos.x : el.x;
									const liveY = dragPos?.id === el.id ? dragPos.y : el.y;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onMouseDown: (e) => handleDragStart(e, el.id),
										onTouchStart: (e) => handleDragStart(e, el.id),
										onClick: (e) => handleSelectElement(e, el.id),
										className: `absolute cursor-move select-none ${dragPos?.id === el.id ? "" : "transition-shadow"} ${isSelected ? "ring-2 ring-[#e07a5f] ring-offset-2 ring-offset-transparent shadow-xl" : "hover:ring-1 hover:ring-black/20"}`,
										style: {
											left: `${liveX}%`,
											top: `${liveY}%`,
											width: `${el.w}%`,
											height: el.kind === "text" ? void 0 : `${el.h}%`,
											transform: `rotate(${el.rotation}deg)`,
											zIndex: el.z,
											opacity: el.style?.opacity ?? 1
										},
										children: [
											el.kind === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												contentEditable: isSelected && !el.isLocked,
												suppressContentEditableWarning: true,
												onBlur: (e) => {
													const newText = e.currentTarget.innerText;
													if (newText !== el.content) {
														pushUndoSnapshot();
														MemoraStore.updateElement(album.id, currentPage.id, el.id, { content: newText });
														notifySave();
													}
												},
												style: {
													fontFamily: el.style?.fontFamily || "Playfair Display",
													fontSize: `${el.style?.fontSize || 20}px`,
													fontWeight: el.style?.fontWeight || "normal",
													fontStyle: el.style?.fontStyle || "normal",
													textAlign: el.style?.textAlign || "left",
													color: el.style?.color || "#2b2118",
													whiteSpace: "pre-wrap"
												},
												className: "leading-snug p-1 outline-none min-h-[1.5em]",
												children: el.content
											}),
											el.kind === "photo" && renderPhotoFrame(el),
											el.kind === "shape" && renderShape(el),
											el.kind === "sticker" && (() => {
												if (el.content.startsWith("http") || el.content.startsWith("data:image") || el.content.startsWith("/api/media/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-full drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] pointer-events-none",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
														src: el.content,
														alt: "Custom sticker",
														element: el
													})
												});
												if (el.content.startsWith("badge:")) try {
													const badge = JSON.parse(el.content.slice(6));
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold text-center shadow-md border-2 border-white/90 whitespace-nowrap",
														style: {
															backgroundColor: badge.bgColor || "#e07a5f",
															color: badge.textColor || "#ffffff"
														},
														children: badge.text
													});
												} catch {}
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-3xl sm:text-5xl filter drop-shadow text-center",
													children: el.content
												});
											})(),
											el.kind === "drawing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: el.content,
												alt: "Drawing",
												className: "w-full h-full filter drop-shadow pointer-events-none object-contain"
											})
										]
									}, el.id);
								}),
								(!currentPage?.elements || currentPage.elements.length === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative z-10 h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-8 h-8 text-[#e07a5f]/50 mb-2" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-serif font-bold text-sm text-[#2b2118]",
											children: "Start this page"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#8c7b6f] mt-1",
											children: "Use the left toolbar or Scene Magic to craft your spread."
										})
									]
								})
							]
						}), selectedElement && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: (e) => e.stopPropagation(),
							className: "absolute top-4 left-1/2 -translate-x-1/2 bg-[#2b2118] text-white px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-1.5 z-40 border border-white/20 animate-in fade-in zoom-in-95 duration-150",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleRotate,
									className: "p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer",
									title: "Rotate 15°",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleDuplicate,
									className: "p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer",
									title: "Duplicate",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleBringForward,
									className: "p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer",
									title: "Bring Forward",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleSendBackward,
									className: "p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer",
									title: "Send Backward",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleToggleLock,
									className: "p-1.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer",
									title: selectedElement.isLocked ? "Unlock" : "Lock",
									children: selectedElement.isLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleDelete,
									className: "p-1.5 hover:bg-red-500/80 rounded-full transition-colors text-red-300 hover:text-white cursor-pointer",
									title: "Delete Element",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})
							]
						})]
					}),
					selectedElement && currentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "absolute bottom-0 right-0 flex w-full max-h-[45%] md:relative md:bottom-auto md:right-auto md:w-60 md:max-h-full bg-[#faf7f2] border-l border-[#e8dfd1] p-4 flex-col gap-4 overflow-y-auto shrink-0 z-30 shadow-lg animate-in slide-in-from-right duration-150",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-b border-[#e8dfd1] pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2b2118]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "w-3.5 h-3.5 text-[#e07a5f]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [selectedElement.kind, " Style"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedElementId(null),
									className: "p-1 rounded-lg hover:bg-[#ebdccc] text-[#8c7b6f] cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-[11px] font-semibold text-[#5a483c]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Width" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round(selectedElement.w), "%"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 8,
									max: 92,
									value: selectedElement.w,
									onChange: (e) => {
										MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { w: Number(e.target.value) });
										notifySave();
									},
									className: "w-full accent-[#e07a5f]"
								})]
							}),
							selectedElement.kind !== "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-[11px] font-semibold text-[#5a483c]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Height" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round(selectedElement.h), "%"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: selectedElement.kind === "shape" && selectedElement.style?.shapeType === "line" ? 1 : 4,
									max: 90,
									value: selectedElement.h,
									"aria-label": "Element height",
									onChange: (e) => {
										MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { h: Number(e.target.value) });
										notifySave();
									},
									className: "w-full accent-[#e07a5f]"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-[11px] font-semibold text-[#5a483c]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tilt / Rotation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round(selectedElement.rotation), "°"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: -45,
									max: 45,
									value: selectedElement.rotation > 180 ? selectedElement.rotation - 360 : selectedElement.rotation,
									onChange: (e) => {
										MemoraStore.updateElement(album.id, currentPage.id, selectedElement.id, { rotation: Number(e.target.value) });
										notifySave();
									},
									className: "w-full accent-[#e07a5f]"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-[11px] font-semibold text-[#5a483c]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Opacity" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.round((selectedElement.style?.opacity ?? 1) * 100), "%"] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 20,
									max: 100,
									value: Math.round((selectedElement.style?.opacity ?? 1) * 100),
									onChange: (e) => updateSelectedStyle({ opacity: Number(e.target.value) / 100 }),
									className: "w-full accent-[#e07a5f]"
								})]
							}),
							selectedElementHasEditableImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 pt-2 border-t border-[#e8dfd1]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[11px] font-semibold text-[#5a483c]",
										children: selectedElement.kind === "shape" ? "Crop Shape Photo" : "Crop / Image Shape"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-1.5",
										children: ["cover", "contain"].map((fit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => updateSelectedStyle({ imageFit: fit }),
											className: `py-1.5 rounded-lg border text-[11px] capitalize ${(selectedElement.style?.imageFit || (selectedElement.kind === "photo" || selectedElement.kind === "shape" ? "cover" : "contain")) === fit ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1]"}`,
											children: fit === "cover" ? "Fill & Crop" : "Fit Whole Image"
										}, fit))
									}),
									selectedElement.kind !== "shape" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-4 gap-1",
										children: [
											"none",
											"circle",
											"heart",
											"star"
										].map((shape) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => updateSelectedStyle({ imageShape: shape }),
											className: `py-1.5 rounded-lg border text-[10px] capitalize ${(selectedElement.style?.imageShape || "none") === shape ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1]"}`,
											children: shape
										}, shape))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-[10px] font-semibold text-[#5a483c]",
										children: [
											"Zoom ",
											Math.round((selectedElement.style?.imageZoom ?? 1) * 100),
											"%",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "range",
												min: 100,
												max: 300,
												step: 10,
												value: Math.round((selectedElement.style?.imageZoom ?? 1) * 100),
												onChange: (e) => updateSelectedStyle({ imageZoom: Number(e.target.value) / 100 }),
												className: "w-full accent-[#e07a5f]",
												"aria-label": "Image crop zoom"
											})
										]
									}),
									(selectedElement.style?.imageFit === "cover" || (selectedElement.kind === "photo" || selectedElement.kind === "shape") && !selectedElement.style?.imageFit) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-[10px] font-semibold text-[#5a483c]",
										children: ["Horizontal crop", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 0,
											max: 100,
											value: selectedElement.style?.imagePositionX ?? 50,
											onChange: (e) => updateSelectedStyle({ imagePositionX: Number(e.target.value) }),
											className: "w-full accent-[#e07a5f]",
											"aria-label": "Horizontal image crop"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-[10px] font-semibold text-[#5a483c]",
										children: ["Vertical crop", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 0,
											max: 100,
											value: selectedElement.style?.imagePositionY ?? 50,
											onChange: (e) => updateSelectedStyle({ imagePositionY: Number(e.target.value) }),
											className: "w-full accent-[#e07a5f]",
											"aria-label": "Vertical image crop"
										})]
									})] })
								]
							}),
							selectedElement.kind === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 pt-2 border-t border-[#e8dfd1]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-semibold text-[#5a483c] mb-1",
										children: "Font Family"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 gap-1",
										children: FONT_OPTIONS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateSelectedStyle({ fontFamily: f.value }),
											className: `px-2 py-1.5 rounded-lg text-[11px] border transition-colors cursor-pointer ${selectedElement.style?.fontFamily === f.value ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white text-[#2b2118] border-[#e8dfd1] hover:border-[#e07a5f]"}`,
											style: { fontFamily: f.value },
											children: f.label
										}, f.value))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-[11px] font-semibold text-[#5a483c] mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Font Size" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [selectedElement.style?.fontSize || 20, "px"] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 11,
										max: 52,
										value: selectedElement.style?.fontSize || 20,
										onChange: (e) => updateSelectedStyle({ fontSize: Number(e.target.value) }),
										className: "w-full accent-[#e07a5f]"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => updateSelectedStyle({ fontWeight: selectedElement.style?.fontWeight === "700" ? "400" : "700" }),
												className: `flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${selectedElement.style?.fontWeight === "700" ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1]"}`,
												children: "B"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => updateSelectedStyle({ fontStyle: selectedElement.style?.fontStyle === "italic" ? "normal" : "italic" }),
												className: `flex-1 py-1.5 rounded-lg border text-xs italic cursor-pointer ${selectedElement.style?.fontStyle === "italic" ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1]"}`,
												children: "I"
											}),
											[
												"left",
												"center",
												"right"
											].map((al) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => updateSelectedStyle({ textAlign: al }),
												className: `flex-1 py-1.5 rounded-lg border text-[10px] uppercase font-bold cursor-pointer ${selectedElement.style?.textAlign === al ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1]"}`,
												children: al[0]
											}, al))
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-semibold text-[#5a483c] mb-1",
										children: "Ink Color"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: COLOR_SWATCHES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateSelectedStyle({ color: c }),
											className: `w-5 h-5 rounded-full border-2 cursor-pointer ${selectedElement.style?.color === c ? "border-[#e07a5f] scale-110" : "border-stone-300"}`,
											style: { backgroundColor: c }
										}, c))
									})] })
								]
							}),
							selectedElement.kind === "photo" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 pt-2 border-t border-[#e8dfd1]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-semibold text-[#5a483c]",
									children: "Photo Frame"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-1.5",
									children: [
										{
											id: "polaroid",
											label: "Polaroid"
										},
										{
											id: "filmstrip",
											label: "Filmstrip"
										},
										{
											id: "tape-corners",
											label: "Washi Tape"
										},
										{
											id: "rounded",
											label: "Rounded"
										},
										{
											id: "none",
											label: "Clean Edge"
										}
									].map((fr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => updateSelectedStyle({ frame: fr.id }),
										className: `px-2 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer ${(selectedElement.style?.frame || "polaroid") === fr.id ? "bg-[#2b2118] text-white border-[#2b2118]" : "bg-white border-[#e8dfd1] hover:border-[#e07a5f]"}`,
										children: fr.label
									}, fr.id))
								})]
							}),
							selectedElement.kind === "shape" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 pt-2 border-t border-[#e8dfd1]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-semibold text-[#5a483c]",
										children: "Fill Color"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: COLOR_SWATCHES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateSelectedStyle({ backgroundColor: c }),
											className: `w-6 h-6 rounded-full border-2 cursor-pointer ${selectedElement.style?.backgroundColor === c ? "border-[#2b2118] scale-110" : "border-stone-300"}`,
											style: { backgroundColor: c }
										}, c))
									}),
									selectedElement.style?.shapeType !== "line" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => shapeImageInputRef.current?.click(),
										className: "w-full py-2 rounded-xl bg-white border border-[#e8dfd1] hover:border-[#e07a5f] text-[11px] font-semibold cursor-pointer",
										children: selectedElement.style?.imageFill ? "Replace shape photo" : "Fill shape with photo"
									}),
									selectedElement.style?.imageFill && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleRemoveShapeImage,
										className: "w-full py-1.5 text-[10px] text-[#8c7b6f] hover:text-[#e07a5f] cursor-pointer",
										children: "Remove photo fill"
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "h-20 bg-[#faf7f2] border-t border-[#e8dfd1] px-4 flex items-center justify-between shrink-0 z-20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 overflow-x-auto py-2 flex-1 max-w-4xl",
					children: [
						album.pages.map((p, idx) => {
							const isCurrent = idx === currentPageIndex;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setCurrentPageIndex(idx),
								className: `group relative shrink-0 w-14 h-14 rounded-xl border-2 cursor-pointer transition-all p-1 flex flex-col justify-between overflow-hidden ${isCurrent ? "border-[#e07a5f] bg-white shadow-md scale-105" : "border-[#e8dfd1] bg-[#f5ede0] hover:border-[#b0a094]"}`,
								style: p.customTheme ? {
									background: `linear-gradient(160deg, ${p.customTheme.palette.skyTop}, ${p.customTheme.palette.skyBottom})`,
									color: p.customTheme.palette.textColor
								} : void 0,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[9px] font-mono font-bold",
										children: ["P.", idx + 1]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[8px] opacity-80 truncate",
										children: p.title || `Page ${idx + 1}`
									}),
									isCurrent && album.pages.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: (e) => {
											e.stopPropagation();
											MemoraStore.deletePage(album.id, p.id);
											if (currentPageIndex >= album.pages.length - 1) setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
											notifySave();
										},
										className: "absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] shadow cursor-pointer",
										title: "Delete page",
										children: "×"
									})
								]
							}, p.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setIsAIOpen(true),
							className: "shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-[#e07a5f]/60 hover:border-[#e07a5f] bg-[#e07a5f]/15 hover:bg-[#e07a5f]/25 text-[#e07a5f] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer",
							title: "Compose Scenery & Page",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-bold",
								children: "Magic"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleAddNewPage(),
							className: "shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-[#e8dfd1] hover:border-[#e07a5f] bg-white/60 hover:bg-[#e07a5f]/10 text-[#8c7b6f] hover:text-[#e07a5f] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer",
							title: "Add New Page",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-bold",
								children: "Add"
							})]
						})
					]
				}), currentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => {
						const check = MemoraStore.checkCanAddPage(album.id);
						if (!check.allowed) {
							toast.info(check.reason || "Upgrade to add more pages.");
							setIsPricingOpen(true);
							return;
						}
						if (MemoraStore.duplicatePage(album.id, currentPage.id)) {
							setCurrentPageIndex(currentPageIndex + 1);
							notifySave();
						}
					},
					className: "hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e8dfd1] bg-white text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc] transition-colors shadow-sm ml-4 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Duplicate Page" })]
				})]
			}),
			isDrawingOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawingCanvas, {
				onSave: handleAddDrawing,
				onCancel: () => setIsDrawingOpen(false)
			}),
			stickerCropSource && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FreeformStickerCropper, {
				imageSrc: stickerCropSource,
				onCancel: () => {
					setStickerCropSource(null);
					setStickerCropLabel("");
				},
				onSave: handleSaveCroppedSticker
			}),
			isChatOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlbumChat, {
				album,
				isOpen: isChatOpen,
				onClose: () => setIsChatOpen(false)
			}),
			isShareOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlbumShareModal, {
				album,
				isOpen: isShareOpen,
				onClose: () => setIsShareOpen(false)
			}),
			isAIOpen && currentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AIPageGeneratorModal, {
				albumId: album.id,
				currentPageId: currentPage.id,
				isOpen: isAIOpen,
				onClose: () => setIsAIOpen(false),
				onGenerated: handleAIGenerated
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingModal, {
				isOpen: isPricingOpen,
				onClose: () => setIsPricingOpen(false)
			})
		]
	});
}
function NotebookFlipbook({ album, onEditPage }) {
	const [spreadIndex, setSpreadIndex] = (0, import_react.useState)(0);
	const [flipDir, setFlipDir] = (0, import_react.useState)(null);
	const [flipActive, setFlipActive] = (0, import_react.useState)(false);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [dragAngle, setDragAngle] = (0, import_react.useState)(0);
	const dragStartX = (0, import_react.useRef)(null);
	const dragAngleRef = (0, import_react.useRef)(0);
	const didMoveRef = (0, import_react.useRef)(false);
	const bookRef = (0, import_react.useRef)(null);
	const flipTimerRef = (0, import_react.useRef)(null);
	const totalPages = album.pages.length;
	const leftPage = album.pages[spreadIndex];
	const rightPage = spreadIndex + 1 < totalPages ? album.pages[spreadIndex + 1] : void 0;
	const nextLeft = spreadIndex + 2 < totalPages ? album.pages[spreadIndex + 2] : void 0;
	const nextRight = spreadIndex + 3 < totalPages ? album.pages[spreadIndex + 3] : void 0;
	const prevLeft = spreadIndex - 2 >= 0 ? album.pages[spreadIndex - 2] : void 0;
	const prevRight = spreadIndex - 1 >= 0 ? album.pages[spreadIndex - 1] : void 0;
	const canGoNext = spreadIndex + 2 < totalPages;
	const canGoPrev = spreadIndex > 0;
	const clearFlipTimer = (0, import_react.useCallback)(() => {
		if (flipTimerRef.current) {
			clearTimeout(flipTimerRef.current);
			flipTimerRef.current = null;
		}
	}, []);
	const triggerFlip = (0, import_react.useCallback)((dir) => {
		if (!dir || flipDir !== null) return;
		if (dir === "next" && !canGoNext) return;
		if (dir === "prev" && !canGoPrev) return;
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
			setSpreadIndex((prev) => dir === "next" ? prev + 2 < totalPages ? prev + 2 : prev : Math.max(prev - 2, 0));
			setFlipDir(null);
			setFlipActive(false);
		}, 620);
	}, [
		flipDir,
		canGoNext,
		canGoPrev,
		totalPages,
		clearFlipTimer
	]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "ArrowRight" || e.key === "PageDown") triggerFlip("next");
			else if (e.key === "ArrowLeft" || e.key === "PageUp") triggerFlip("prev");
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [triggerFlip]);
	(0, import_react.useEffect)(() => () => clearFlipTimer(), [clearFlipTimer]);
	const onDragStart = (e) => {
		if (flipDir !== null) return;
		const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
		dragStartX.current = clientX;
		didMoveRef.current = false;
		dragAngleRef.current = 0;
		setDragAngle(0);
	};
	const onDragMove = (e) => {
		if (dragStartX.current === null || flipDir !== null || !bookRef.current) return;
		const delta = ("touches" in e ? e.touches[0].clientX : e.clientX) - dragStartX.current;
		if (!didMoveRef.current && Math.abs(delta) < 8) return;
		didMoveRef.current = true;
		setIsDragging(true);
		let angle = delta / Math.max(120, bookRef.current.offsetWidth / 2) * 145;
		if (!canGoNext && angle < 0) angle = 0;
		if (!canGoPrev && angle > 0) angle = 0;
		const boundedAngle = Math.max(-145, Math.min(145, angle));
		dragAngleRef.current = boundedAngle;
		setDragAngle(boundedAngle);
	};
	const onDragEnd = () => {
		if (dragStartX.current === null) return;
		const moved = didMoveRef.current;
		const finalAngle = dragAngleRef.current;
		dragStartX.current = null;
		didMoveRef.current = false;
		dragAngleRef.current = 0;
		setIsDragging(false);
		setDragAngle(0);
		if (!moved) return;
		if (finalAngle < -28 && canGoNext) triggerFlip("next");
		else if (finalAngle > 28 && canGoPrev) triggerFlip("prev");
	};
	const effectiveDragDir = isDragging && dragAngle < -4 ? "next" : isDragging && dragAngle > 4 ? "prev" : null;
	const activeDir = flipDir || effectiveDragDir;
	const isAnimating = flipDir !== null || effectiveDragDir !== null;
	const targetAngle = isDragging ? dragAngle : flipDir === "next" ? flipActive ? -180 : 0 : flipDir === "prev" ? flipActive ? 180 : 0 : 0;
	const renderPhoto = (el) => {
		const frame = el.style?.frame || "polaroid";
		if (frame === "filmstrip") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full bg-[#1b1815] p-2 shadow-lg rounded-md border border-stone-700 overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
				src: el.content,
				alt: "Memory",
				element: el
			})
		});
		if (frame === "polaroid") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "h-full flex flex-col bg-white p-1.5 pb-5 shadow-md rounded-sm border border-stone-200 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-2.5 mx-auto -mt-3 mb-1 washi-tape opacity-85 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
					src: el.content,
					alt: "Memory",
					element: el
				})
			})]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-lg overflow-hidden shadow border border-white/60",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
				src: el.content,
				alt: "Memory",
				element: el
			})
		});
	};
	const renderShape = (el) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShapeArtwork, { element: el });
	const renderSticker = (el) => {
		if (el.content.startsWith("http") || el.content.startsWith("data:image") || el.content.startsWith("/api/media/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full h-full drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CroppedImage, {
				src: el.content,
				alt: "Custom sticker",
				element: el
			})
		});
		if (el.content.startsWith("badge:")) try {
			const badge = JSON.parse(el.content.slice(6));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold text-center shadow-md border border-white/90 whitespace-nowrap",
				style: {
					backgroundColor: badge.bgColor || "#e07a5f",
					color: badge.textColor || "#ffffff"
				},
				children: badge.text
			});
		} catch {}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-2xl sm:text-3xl filter drop-shadow text-center",
			children: el.content
		});
	};
	const renderEl = (el) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute pointer-events-none select-none",
		style: {
			left: `${el.x}%`,
			top: `${el.y}%`,
			width: `${el.w}%`,
			height: el.kind === "text" ? void 0 : `${el.h}%`,
			transform: `rotate(${el.rotation}deg)`,
			zIndex: el.z,
			opacity: el.style?.opacity ?? 1
		},
		children: [
			el.kind === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					fontFamily: el.style?.fontFamily || "Playfair Display",
					fontSize: `${Math.max(10, (el.style?.fontSize || 20) * .66)}px`,
					fontWeight: el.style?.fontWeight || "normal",
					fontStyle: el.style?.fontStyle || "normal",
					textAlign: el.style?.textAlign || "left",
					color: el.style?.color || "#2b2118",
					whiteSpace: "pre-wrap"
				},
				className: "leading-snug",
				children: el.content
			}),
			el.kind === "photo" && renderPhoto(el),
			el.kind === "shape" && renderShape(el),
			el.kind === "sticker" && renderSticker(el),
			el.kind === "drawing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: el.content,
				alt: "Drawing",
				className: "w-full h-full object-contain"
			})
		]
	}, el.id);
	const renderPageContent = (page, num, isRight) => {
		const paperClass = page?.customTheme ? "" : page?.background || "paper-cream";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `relative w-full h-full overflow-hidden ${paperClass}`,
			children: [
				page?.customTheme && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneryBackdrop, { theme: page.customTheme }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute top-0 bottom-0 pointer-events-none z-10 w-10 ${isRight ? "left-0 bg-gradient-to-r from-black/20 via-black/6 to-transparent" : "right-0 bg-gradient-to-l from-black/20 via-black/6 to-transparent"}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute top-0 bottom-0 pointer-events-none z-10 w-3 ${isRight ? "right-0 bg-gradient-to-l from-black/10 to-transparent" : "left-0 bg-gradient-to-r from-black/10 to-transparent"}` }),
				page ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative z-10 w-full h-full p-4 sm:p-8",
					children: page.elements.map(renderEl)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 h-full flex flex-col items-center justify-center text-center p-6 text-[#8c7b6f] bg-[#faf7f2]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-6 h-6 text-[#e07a5f]/40 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif font-bold text-sm text-[#2b2118]",
							children: "End of Scrapbook"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#8c7b6f] mt-1 max-w-[12rem]",
							children: "Open the editor to add more spreads."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `absolute bottom-2 text-[9px] font-mono z-20 opacity-75 ${isRight ? "right-3" : "left-3"}`,
					style: { color: page?.customTheme?.palette.textColor || "#a09084" },
					children: num
				})
			]
		});
	};
	const staticLeft = activeDir === "prev" ? prevLeft : leftPage;
	const staticRight = activeDir === "next" ? nextRight : rightPage;
	const leafFront = activeDir === "next" ? rightPage : leftPage;
	const leafBack = activeDir === "next" ? nextLeft : prevRight;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center justify-center p-3 sm:p-6 w-full max-w-6xl mx-auto select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full flex items-center justify-between mb-4 px-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-[#e07a5f]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-[#e07a5f] uppercase tracking-wider",
							children: album.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-white/60",
							children: [
								"• Pages ",
								spreadIndex + 1,
								rightPage ? `–${spreadIndex + 2}` : "",
								" of ",
								totalPages
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => onEditPage(spreadIndex),
					className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Spread" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[620px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: bookRef,
						className: "relative w-full h-full flipbook-perspective",
						onMouseDown: onDragStart,
						onMouseMove: onDragMove,
						onMouseUp: onDragEnd,
						onMouseLeave: onDragEnd,
						onTouchStart: onDragStart,
						onTouchMove: onDragMove,
						onTouchEnd: onDragEnd,
						style: { cursor: isDragging ? "grabbing" : "grab" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-0 rounded-3xl bg-[#36271e] border-4 border-[#241913] shadow-[0_36px_72px_rgba(0,0,0,0.65)] overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-[14px] sm:inset-[20px] rounded-xl shadow-inner flex flipbook-leaf-container",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative flex-1 h-full border-r border-stone-300 overflow-hidden rounded-l-xl cursor-pointer",
									onClick: () => !isAnimating && onEditPage(spreadIndex),
									children: renderPageContent(staticLeft, activeDir === "prev" ? Math.max(1, spreadIndex - 1) : spreadIndex + 1, false)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative w-3 sm:w-4 h-full notebook-spine shrink-0 z-30 shadow-2xl hidden sm:block",
									children: [
										12,
										30,
										50,
										70,
										88
									].map((pct) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute left-1/2 -translate-x-1/2 w-0.5 h-3 bg-[#e8d4b8]/30 rounded-full",
										style: { top: `${pct}%` }
									}, pct))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1 h-full border-l border-stone-300 overflow-hidden rounded-r-xl cursor-pointer hidden sm:block",
									onClick: () => !isAnimating && rightPage && onEditPage(spreadIndex + 1),
									children: [renderPageContent(staticRight, activeDir === "next" ? spreadIndex + 4 : spreadIndex + 2, true), !isAnimating && canGoNext && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute bottom-0 right-0 w-20 h-20 z-20 group cursor-pointer",
										onMouseDown: (e) => e.stopPropagation(),
										onClick: (e) => {
											e.stopPropagation();
											triggerFlip("next");
										},
										title: "Click to turn page forward",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute bottom-0 right-0 w-12 h-12 transition-all duration-200 group-hover:w-16 group-hover:h-16",
											style: {
												background: "linear-gradient(135deg, transparent 50%, rgba(180,160,135,0.4) 50%)",
												filter: "drop-shadow(-2px -2px 5px rgba(0,0,0,0.18))"
											}
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute bottom-2.5 right-2.5 text-[9px] text-stone-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity",
											children: "flip →"
										})]
									})]
								}),
								isAnimating && activeDir && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "hidden sm:block absolute top-0 bottom-0 w-[calc(50%-8px)] h-full z-40 flipbook-leaf-container will-change-transform pointer-events-none",
									style: {
										[activeDir === "next" ? "right" : "left"]: 0,
										transformOrigin: activeDir === "next" ? "left center" : "right center",
										transform: `rotateY(${targetAngle}deg)`,
										transition: isDragging ? "none" : "transform 600ms cubic-bezier(0.22, 0.61, 0.36, 1)"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flipbook-face-front overflow-hidden rounded-xl border-stone-300 border-l shadow-2xl",
										children: renderPageContent(leafFront, activeDir === "next" ? spreadIndex + 2 : spreadIndex + 1, activeDir === "next")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flipbook-face-back overflow-hidden rounded-xl border-stone-300 border-r shadow-2xl",
										children: renderPageContent(leafBack, activeDir === "next" ? spreadIndex + 3 : spreadIndex, activeDir === "prev")
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => triggerFlip("prev"),
						disabled: !canGoPrev || flipDir !== null,
						className: "absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer",
						title: "Previous spread (←)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-7 h-7" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => triggerFlip("next"),
						disabled: !canGoNext || flipDir !== null,
						className: "absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#faf7f2] border-2 border-[#e8dfd1] text-[#2b2118] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 z-50 cursor-pointer",
						title: "Next spread (→)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-7 h-7" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex items-center gap-2 overflow-x-auto max-w-full py-2 px-4 scrollbar-hide",
				children: album.pages.map((p, idx) => {
					const isActive = idx === spreadIndex || idx === spreadIndex + 1;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: flipDir !== null,
						onClick: () => setSpreadIndex(idx % 2 === 0 ? idx : idx - 1),
						className: `shrink-0 w-11 h-16 rounded-xl border-2 transition-all p-1 text-[9px] font-mono flex flex-col justify-between cursor-pointer ${isActive ? "border-[#e07a5f] bg-white shadow-lg scale-110 font-bold text-[#e07a5f]" : "border-white/15 bg-white/10 text-white/70 hover:border-white/40"}`,
						style: p.customTheme ? {
							background: `linear-gradient(160deg, ${p.customTheme.palette.skyTop}, ${p.customTheme.palette.skyBottom})`,
							color: p.customTheme.palette.textColor
						} : void 0,
						title: p.title || `Page ${idx + 1}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-left w-full",
							children: p.title?.slice(0, 6) || `P.${idx + 1}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[8px] opacity-70 self-end",
							children: idx + 1
						})]
					}, p.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 text-center text-[11px] text-white/45",
				children: [
					"Drag across the book or use",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/75",
						children: "←"
					}),
					" / ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/75",
						children: "→"
					}),
					" ",
					"to turn pages"
				]
			})
		]
	});
}
function AlbumViewRoute() {
	const { albumId } = Route.useParams();
	const navigate = useNavigate();
	const [album, setAlbum] = (0, import_react.useState)(() => MemoraStore.getAlbumById(albumId));
	const [viewMode, setViewMode] = (0, import_react.useState)("editor");
	const [initialEditPage, setInitialEditPage] = (0, import_react.useState)(0);
	const [isJoinModalOpen, setIsJoinModalOpen] = (0, import_react.useState)(false);
	const [authState, setAuthState] = (0, import_react.useState)("checking");
	const [isAuthOpen, setIsAuthOpen] = (0, import_react.useState)(false);
	const [authError, setAuthError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		MemoraStore.initialize();
		setAlbum(MemoraStore.getAlbumById(albumId));
		const unsubscribe = MemoraStore.subscribe(() => {
			setAlbum(MemoraStore.getAlbumById(albumId));
		});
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
			setAlbum(MemoraStore.getAlbumById(albumId));
			setAuthError("");
			setAuthState("signed-in");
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
		return () => {
			active = false;
			unsubscribeAuth();
			unsubscribe();
		};
	}, [albumId]);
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl font-bold",
					children: "Sign in to open this album"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#6e5d50] mt-2",
					children: "Album access is only available to authenticated members."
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
	const currentUser = MemoraStore.getUser();
	const isAuthorized = album && album.members.some((m) => m.userId === currentUser.id || m.email === currentUser.email);
	if (!album || !isAuthorized) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center p-6 text-[#2b2118]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-2xl text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto text-2xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-8 h-8" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif font-bold text-2xl text-[#2b2118]",
					children: "Private Album Access"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#8c7b6f] leading-relaxed",
					children: "This digital scrapbook is private. Only invited members who have joined with the album's secret code can view or edit its memories."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-4 flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setIsJoinModalOpen(true),
						className: "w-full py-3 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter Invite Code" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/dashboard",
						className: "w-full py-2.5 rounded-2xl border border-[#e8dfd1] hover:bg-[#ebdccc] text-xs font-semibold text-[#5a483c] transition-colors flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to My Dashboard" })]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinAlbumModal, {
			isOpen: isJoinModalOpen,
			onClose: () => setIsJoinModalOpen(false),
			onJoined: (joinedAlbum) => {
				setAlbum(joinedAlbum);
			}
		})]
	});
	if (viewMode === "flipbook") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#2b2118] text-white flex flex-col justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "h-14 px-6 flex items-center justify-between border-b border-white/10 shrink-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setViewMode("editor"),
					className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Return to Editor" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-serif font-bold text-base drop-shadow",
						children: album.title
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => navigate({ to: "/dashboard" }),
					className: "text-xs text-white/70 hover:text-white transition-colors",
					children: "Dashboard"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex-1 flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookFlipbook, {
				album,
				onEditPage: (pageIdx) => {
					setInitialEditPage(pageIdx);
					setViewMode("editor");
				}
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrapbookEditor, {
		album,
		initialPageIndex: initialEditPage,
		onBackToDashboard: () => navigate({ to: "/dashboard" }),
		onOpenFlipbook: () => setViewMode("flipbook")
	});
}
//#endregion
export { AlbumViewRoute as component };
