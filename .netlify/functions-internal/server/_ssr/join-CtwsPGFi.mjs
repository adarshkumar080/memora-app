import { o as __toESM } from "../_runtime.mjs";
import { n as require_jsx_runtime, r as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as joinCloudAlbumByCode, i as getMongoSession, n as MemoraStore } from "./album-cloud-sync-D6mxGQyO.mjs";
import { N as KeyRound, et as ArrowRight, h as ShieldCheck, tt as ArrowLeft } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/join-CtwsPGFi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function JoinRoutePage() {
	const navigate = useNavigate();
	const initialCode = (typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null)?.get("code") || "";
	const [code, setCode] = (0, import_react.useState)(initialCode);
	const [error, setError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const handleJoin = async (e) => {
		e.preventDefault();
		setError("");
		if (!code.trim()) {
			setError("Please enter a valid invite code.");
			return;
		}
		setLoading(true);
		try {
			const { session } = await getMongoSession();
			if (!session) {
				setError("Sign in before joining a scrapbook. Go to the dashboard to sign in.");
				return;
			}
			MemoraStore.setUser(session.user);
			const cloudAlbum = await joinCloudAlbumByCode(code);
			const res = cloudAlbum ? {
				success: true,
				album: cloudAlbum
			} : MemoraStore.joinAlbumByCode(code);
			if (res.success && res.album) navigate({
				to: "/album/$albumId",
				params: { albumId: res.album.id }
			});
			else setError(res.message || "Invite code not found or album is full.");
		} catch (joinError) {
			setError(joinError instanceof Error ? joinError.message : "Unable to verify your sign-in. Please try again.");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center p-6 text-[#2b2118] font-sans",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl bg-white border border-[#e8dfd1] p-8 shadow-2xl space-y-6 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-14 h-14 rounded-2xl bg-[#2a9d8f]/15 border border-[#2a9d8f]/30 text-[#2a9d8f] flex items-center justify-center mx-auto shadow-inner",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-7 h-7" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif font-bold text-2xl text-[#2b2118]",
					children: "Join a Private Scrapbook"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#8c7b6f] mt-1.5 leading-relaxed",
					children: "Enter the secret invite code to access and co-create this private album with its members."
				})] }),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl bg-red-100 border border-red-200 px-4 py-2.5 text-xs text-red-700",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleJoin,
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						required: true,
						autoFocus: true,
						placeholder: "MEM-XXXXX",
						value: code,
						onChange: (e) => setCode(e.target.value.toUpperCase()),
						className: "w-full text-center font-mono uppercase tracking-widest text-xl font-bold rounded-2xl bg-[#faf7f2] border border-[#e8dfd1] px-4 py-3 text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#2a9d8f]"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: loading || !code.trim(),
						className: "w-full py-3.5 rounded-2xl bg-[#2b2118] hover:bg-black text-white text-xs font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? "Verifying Invite..." : "Access Scrapbook" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#f5ede0] p-4 text-[11px] text-[#6e5d50] flex items-start gap-2 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#2a9d8f] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scrapbook data currently stays in this browser. Cross-device collaboration requires the cloud-sync backend." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigate({ to: "/dashboard" }),
					className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c7b6f] hover:text-[#2b2118]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Go to Dashboard" })]
				})
			]
		})
	});
}
//#endregion
export { JoinRoutePage as component };
