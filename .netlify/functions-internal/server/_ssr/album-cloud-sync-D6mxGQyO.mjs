import { n as diffAlbumOperations, t as applyAlbumOperations } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/album-cloud-sync-D6mxGQyO.js
var PLAN_CONFIG = {
	free: {
		id: "free",
		name: "Memora Free",
		priceINR: 0,
		priceUSD: 0,
		albumLimit: 1,
		pagesPerAlbum: 5,
		durationDays: 365,
		features: [
			"1 Private Scrapbook",
			"Up to 5 Pages per album",
			"Free Starter Sticker Pack (6 stickers)",
			"Basic Cloud Storage Sync",
			"Two-Person & Group Albums"
		]
	},
	plus: {
		id: "plus",
		name: "Memora Plus",
		priceINR: 149,
		priceUSD: 2.99,
		albumLimit: 9999,
		pagesPerAlbum: 10,
		durationDays: 30,
		features: [
			"Unlimited Private Albums",
			"Up to 10 Pages per album",
			"Expanded Sticker Pack (14 stickers)",
			"Realistic 3D Page Turn with Paper Physics",
			"Smart Page Composer",
			"Real-time Album Chat & Cursors",
			"30 Days Active Access"
		]
	},
	premium: {
		id: "premium",
		name: "Memora Premium",
		priceINR: 249,
		priceUSD: 6.99,
		albumLimit: 9999,
		pagesPerAlbum: 20,
		durationDays: 30,
		features: [
			"Unlimited Private Albums",
			"Up to 20 Pages per album",
			"All Sticker Packs Unlocked (22+ stickers)",
			"Full Studio AI Magic (Custom Scenery Themes & Prompts)",
			"High-Resolution PDF & Scrapbook Export",
			"Dedicated Cloud Vault & Priority Sync",
			"30 Days Active Access"
		]
	}
};
var ALL_STICKERS = [
	{
		emoji: "❤️",
		label: "Heart",
		minPlan: "free"
	},
	{
		emoji: "⭐",
		label: "Star",
		minPlan: "free"
	},
	{
		emoji: "✨",
		label: "Sparkles",
		minPlan: "free"
	},
	{
		emoji: "📷",
		label: "Camera",
		minPlan: "free"
	},
	{
		emoji: "🌸",
		label: "Flower",
		minPlan: "free"
	},
	{
		emoji: "☀️",
		label: "Sun",
		minPlan: "free"
	},
	{
		emoji: "✈️",
		label: "Travel Plane",
		minPlan: "plus"
	},
	{
		emoji: "🎵",
		label: "Music Note",
		minPlan: "plus"
	},
	{
		emoji: "🎉",
		label: "Celebration",
		minPlan: "plus"
	},
	{
		emoji: "😊",
		label: "Smile",
		minPlan: "plus"
	},
	{
		emoji: "🌴",
		label: "Palm Tree",
		minPlan: "plus"
	},
	{
		emoji: "🍦",
		label: "Ice Cream",
		minPlan: "plus"
	},
	{
		emoji: "☕",
		label: "Coffee",
		minPlan: "plus"
	},
	{
		emoji: "💌",
		label: "Love Letter",
		minPlan: "plus"
	},
	{
		emoji: "👑",
		label: "Crown",
		minPlan: "premium"
	},
	{
		emoji: "💎",
		label: "Diamond",
		minPlan: "premium"
	},
	{
		emoji: "🎨",
		label: "Palette",
		minPlan: "premium"
	},
	{
		emoji: "🌈",
		label: "Rainbow",
		minPlan: "premium"
	},
	{
		emoji: "🚀",
		label: "Rocket",
		minPlan: "premium"
	},
	{
		emoji: "🪐",
		label: "Saturn",
		minPlan: "premium"
	},
	{
		emoji: "🦄",
		label: "Unicorn",
		minPlan: "premium"
	},
	{
		emoji: "🔮",
		label: "Crystal Ball",
		minPlan: "premium"
	}
];
var GUEST_USER = {
	id: "guest",
	email: "",
	displayName: "Guest",
	role: "user",
	plan: "free"
};
function isValidAccountId(value) {
	return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
var INVITE_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateInviteCode() {
	const bytes = /* @__PURE__ */ new Uint8Array(5);
	crypto.getRandomValues(bytes);
	return `MEM-${Array.from(bytes, (value) => INVITE_CODE_ALPHABET[value % 32]).join("")}`;
}
function isStoredUser(value) {
	if (typeof value !== "object" || value === null) return false;
	const user = value;
	return isValidAccountId(user["id"]) && typeof user["email"] === "string" && typeof user["displayName"] === "string" && (user["phoneNumber"] === void 0 || typeof user["phoneNumber"] === "string") && (user["bio"] === void 0 || typeof user["bio"] === "string") && (user["role"] === "user" || user["role"] === "admin") && (user["plan"] === "free" || user["plan"] === "plus" || user["plan"] === "premium");
}
function isStoredAlbum(value) {
	if (typeof value !== "object" || value === null) return false;
	const album = value;
	return typeof album["id"] === "string" && isValidAccountId(album["ownerId"]) && typeof album["title"] === "string" && Array.isArray(album["members"]) && Array.isArray(album["pages"]);
}
var STORAGE_KEY = "memora_albums_data_v2";
var USER_STORAGE_KEY = "memora_current_user_v2";
var PAYMENTS_STORAGE_KEY = "memora_payments_v2";
var STUDENTS_STORAGE_KEY = "memora_students_v2";
var CUSTOM_STICKERS_KEY = "memora_custom_stickers_v2";
var MemoraStore = class {
	static albums = [];
	static user = GUEST_USER;
	static messages = {};
	static payments = [];
	static studentRequests = [];
	static customStickers = [];
	static processedPaymentIds = /* @__PURE__ */ new Set();
	static listeners = /* @__PURE__ */ new Set();
	static initialized = false;
	static initialize() {
		if (typeof window === "undefined" || this.initialized) return;
		this.initialized = true;
		try {
			const storedUser = localStorage.getItem(USER_STORAGE_KEY);
			if (storedUser) {
				const parsedUser = JSON.parse(storedUser);
				if (!isStoredUser(parsedUser)) {
					this.clearLegacyDemoData();
					return;
				}
				this.user = parsedUser;
			}
			const storedAlbums = localStorage.getItem(STORAGE_KEY);
			if (storedAlbums) {
				const parsedAlbums = JSON.parse(storedAlbums);
				if (!Array.isArray(parsedAlbums)) throw new Error("Stored albums are not a list.");
				this.albums = parsedAlbums.filter(isStoredAlbum);
				if (this.albums.length !== parsedAlbums.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(this.albums));
			}
			const storedPayments = localStorage.getItem(PAYMENTS_STORAGE_KEY);
			if (storedPayments) {
				const parsedPayments = JSON.parse(storedPayments);
				if (!Array.isArray(parsedPayments)) throw new Error("Stored payments are not a list.");
				this.payments = parsedPayments.filter((payment) => typeof payment === "object" && payment !== null && isValidAccountId(payment["userId"]));
				if (this.payments.length !== parsedPayments.length) localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(this.payments));
				this.payments.forEach((p) => this.processedPaymentIds.add(p.paymentId));
			}
			const storedStudents = localStorage.getItem(STUDENTS_STORAGE_KEY);
			if (storedStudents) {
				const parsedStudents = JSON.parse(storedStudents);
				if (!Array.isArray(parsedStudents)) throw new Error("Stored student requests are not a list.");
				this.studentRequests = parsedStudents.filter((student) => typeof student === "object" && student !== null && isValidAccountId(student["userId"]));
				if (this.studentRequests.length !== parsedStudents.length) localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(this.studentRequests));
			}
			const storedStickers = localStorage.getItem(CUSTOM_STICKERS_KEY);
			if (storedStickers) {
				const parsedStickers = JSON.parse(storedStickers);
				if (!Array.isArray(parsedStickers)) throw new Error("Stored stickers are not a list.");
				this.customStickers = parsedStickers;
			}
			this.checkPlanExpiry();
		} catch (error) {
			console.error("Unable to restore saved MEMORA data:", error);
			this.albums = [];
			this.messages = {};
			this.payments = [];
			this.studentRequests = [];
			this.customStickers = [];
			this.processedPaymentIds.clear();
		}
	}
	static clearLegacyDemoData() {
		this.user = GUEST_USER;
		this.albums = [];
		this.messages = {};
		this.payments = [];
		this.studentRequests = [];
		this.customStickers = [];
		this.processedPaymentIds.clear();
		[
			STORAGE_KEY,
			USER_STORAGE_KEY,
			PAYMENTS_STORAGE_KEY,
			STUDENTS_STORAGE_KEY,
			CUSTOM_STICKERS_KEY
		].forEach((key) => localStorage.removeItem(key));
	}
	static subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	static notify() {
		this.listeners.forEach((listener) => {
			try {
				listener();
			} catch (e) {
				console.error(e);
			}
		});
	}
	static save() {
		if (typeof window === "undefined") return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.albums));
			if (isValidAccountId(this.user.id)) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(this.user));
			else localStorage.removeItem(USER_STORAGE_KEY);
			localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(this.payments));
			localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(this.studentRequests));
			localStorage.setItem(CUSTOM_STICKERS_KEY, JSON.stringify(this.customStickers));
		} catch (e) {
			console.warn("Storage limit reached, caching in memory", e);
		}
		this.notify();
	}
	static getUser() {
		return this.user;
	}
	static setUser(user) {
		if (!isValidAccountId(user.id)) throw new Error("A valid signed-in account is required.");
		if (this.user.id !== user.id) {
			this.albums = this.albums.filter((album) => album.ownerId === user.id || album.members.some((member) => member.userId === user.id));
			const albumIds = new Set(this.albums.map((album) => album.id));
			this.messages = Object.fromEntries(Object.entries(this.messages).filter(([albumId]) => albumIds.has(albumId)));
			this.payments = this.payments.filter((payment) => payment.userId === user.id);
			this.studentRequests = this.studentRequests.filter((student) => student.userId === user.id);
			if (this.user.id !== "guest") this.customStickers = [];
		}
		this.user = user;
		this.save();
	}
	static clearUser() {
		this.user = GUEST_USER;
		if (typeof window !== "undefined") localStorage.removeItem(USER_STORAGE_KEY);
		this.notify();
	}
	static getAlbums() {
		if (!this.initialized) this.initialize();
		return this.albums;
	}
	static getAlbumById(id) {
		return this.getAlbums().find((a) => a.id === id);
	}
	static createAlbum(params) {
		const inviteCode = generateInviteCode();
		const user = this.getUser();
		if (!isValidAccountId(user.id)) throw new Error("Sign in with your account before creating an album.");
		const members = [{
			userId: user.id,
			displayName: user.displayName,
			email: user.email,
			avatarUrl: user.avatarUrl,
			role: "owner",
			joinedAt: (/* @__PURE__ */ new Date()).toISOString(),
			isOnline: true,
			color: "#e07a5f"
		}];
		const defaultPage = {
			id: `pg_${Date.now()}_1`,
			albumId: `alb_${Date.now()}`,
			position: 0,
			title: "Cover Page",
			background: params.defaultPaper || "paper-cream",
			elements: [{
				id: `el_init_${Date.now()}`,
				pageId: `pg_${Date.now()}_1`,
				albumId: `alb_${Date.now()}`,
				kind: "text",
				content: params.title,
				x: 10,
				y: 20,
				w: 80,
				h: 20,
				rotation: 0,
				z: 1,
				style: {
					fontFamily: "Playfair Display",
					fontSize: 36,
					fontWeight: "700",
					textAlign: "center",
					color: "#2b2118"
				},
				createdBy: user.id,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}, {
				id: `el_init_sub_${Date.now()}`,
				pageId: `pg_${Date.now()}_1`,
				albumId: `alb_${Date.now()}`,
				kind: "text",
				content: "Add your photos, notes, and stickers here...",
				x: 15,
				y: 45,
				w: 70,
				h: 10,
				rotation: 0,
				z: 2,
				style: {
					fontFamily: "Caveat",
					fontSize: 24,
					fontWeight: "600",
					textAlign: "center",
					color: "#7f5539"
				},
				createdBy: user.id,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}],
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const finalPages = params.initialPages && params.initialPages.length > 0 ? params.initialPages : [defaultPage];
		const newAlbum = {
			id: `alb_${Date.now()}`,
			title: params.title,
			description: params.description,
			ownerId: user.id,
			type: params.type,
			theme: params.theme,
			coverColor: params.coverColor || params.customTheme?.palette.coverColor || "#e07a5f",
			coverImage: params.coverImage,
			customTheme: params.customTheme,
			inviteCode,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			members,
			pages: finalPages
		};
		finalPages.forEach((p) => {
			p.albumId = newAlbum.id;
			if (params.customTheme && !p.customTheme) p.customTheme = params.customTheme;
			p.elements.forEach((el) => el.albumId = newAlbum.id);
		});
		this.albums.unshift(newAlbum);
		this.save();
		return newAlbum;
	}
	static applyThemeToAlbum(albumId, params) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		if (params.coverColor) album.coverColor = params.coverColor;
		if (params.customTheme) {
			album.customTheme = params.customTheme;
			album.coverColor = params.customTheme.palette.coverColor;
		} else if (params.clearCustomTheme) album.customTheme = void 0;
		if (params.applyToAllPages) album.pages.forEach((p) => {
			p.background = params.background;
			if (params.customTheme) p.customTheme = params.customTheme;
			else if (params.clearCustomTheme) p.customTheme = void 0;
		});
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static joinAlbumByCode(code) {
		const user = this.getUser();
		if (!isValidAccountId(user.id)) return {
			success: false,
			message: "Sign in before joining a private album."
		};
		const trimmed = code.trim().toUpperCase();
		const album = this.getAlbums().find((a) => a.inviteCode.toUpperCase() === trimmed);
		if (!album) return {
			success: false,
			message: "Invalid or expired invite code. Please check and try again."
		};
		if (!album.members.some((m) => m.userId === user.id || m.email === user.email)) {
			if (album.type === "two-person" && album.members.length >= 2) return {
				success: false,
				message: "This private two-person album already has its maximum 2 members."
			};
			album.members.push({
				userId: user.id,
				displayName: user.displayName,
				email: user.email,
				avatarUrl: user.avatarUrl,
				role: "editor",
				joinedAt: (/* @__PURE__ */ new Date()).toISOString(),
				isOnline: true,
				color: "#2a9d8f"
			});
			album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
			this.save();
		}
		return {
			success: true,
			album
		};
	}
	static deleteAlbum(albumId) {
		const user = this.getUser();
		const album = this.getAlbumById(albumId);
		if (!album) return false;
		if (album.ownerId !== user.id) return false;
		this.albums = this.albums.filter((a) => a.id !== albumId);
		this.save();
		return true;
	}
	static addPage(albumId, background, customTheme) {
		const album = this.getAlbumById(albumId);
		if (!album) return void 0;
		const newPage = {
			id: `pg_${Date.now()}_${album.pages.length + 1}`,
			albumId,
			position: album.pages.length,
			title: `Page ${album.pages.length + 1}`,
			background: background || album.customTheme?.defaultPaper || "paper-cream",
			customTheme: customTheme || album.customTheme,
			elements: [],
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		album.pages.push(newPage);
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
		return newPage;
	}
	static deletePage(albumId, pageId) {
		const album = this.getAlbumById(albumId);
		if (!album || album.pages.length <= 1) return false;
		album.pages = album.pages.filter((p) => p.id !== pageId);
		album.pages.forEach((p, idx) => p.position = idx);
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
		return true;
	}
	static duplicatePage(albumId, pageId) {
		const album = this.getAlbumById(albumId);
		if (!album) return void 0;
		const sourcePage = album.pages.find((p) => p.id === pageId);
		if (!sourcePage) return void 0;
		const newPageId = `pg_${Date.now()}`;
		const duplicatedElements = sourcePage.elements.map((el) => ({
			...el,
			id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
			pageId: newPageId,
			x: Math.min(el.x + 3, 85),
			y: Math.min(el.y + 3, 85),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
		const newPage = {
			id: newPageId,
			albumId,
			position: sourcePage.position + 1,
			title: `${sourcePage.title || "Page"} (Copy)`,
			background: sourcePage.background,
			customTheme: sourcePage.customTheme,
			elements: duplicatedElements,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		album.pages.splice(sourcePage.position + 1, 0, newPage);
		album.pages.forEach((p, idx) => p.position = idx);
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
		return newPage;
	}
	static updatePageBackground(albumId, pageId, background, clearCustomTheme = false) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return;
		page.background = background;
		if (clearCustomTheme) page.customTheme = void 0;
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static updatePageCustomTheme(albumId, pageId, customTheme) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return;
		page.customTheme = customTheme;
		if (customTheme) page.background = customTheme.defaultPaper;
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static replacePageSnapshot(albumId, pageId, snapshot) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return;
		page.title = snapshot.title;
		page.background = snapshot.background;
		page.customTheme = snapshot.customTheme;
		page.elements = snapshot.elements;
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static addElement(albumId, pageId, elementData) {
		const album = this.getAlbumById(albumId);
		if (!album) return void 0;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return void 0;
		const user = this.getUser();
		const newElement = {
			...elementData,
			id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
			albumId,
			pageId,
			createdBy: user.id,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		page.elements.push(newElement);
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
		return newElement;
	}
	static updateElement(albumId, pageId, elementId, patch) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return;
		const element = page.elements.find((el) => el.id === elementId);
		if (!element) return;
		Object.assign(element, patch, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static deleteElement(albumId, pageId, elementId) {
		const album = this.getAlbumById(albumId);
		if (!album) return;
		const page = album.pages.find((p) => p.id === pageId);
		if (!page) return;
		page.elements = page.elements.filter((el) => el.id !== elementId);
		album.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		this.save();
	}
	static getChatMessages(albumId) {
		return this.messages[albumId] || [];
	}
	static sendChatMessage(albumId, body, photoUrl) {
		const user = this.getUser();
		const newMsg = {
			id: `msg_${Date.now()}`,
			albumId,
			userId: user.id,
			userName: user.displayName,
			userAvatar: user.avatarUrl,
			userColor: "#e07a5f",
			body,
			photoUrl,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (!this.messages[albumId]) this.messages[albumId] = [];
		this.messages[albumId].push(newMsg);
		this.save();
		return newMsg;
	}
	static checkPlanExpiry() {
		if (this.user.plan !== "free" && this.user.planExpiresAt) {
			if (/* @__PURE__ */ new Date() > new Date(this.user.planExpiresAt)) {
				this.user = {
					...this.user,
					plan: "free",
					planExpiresAt: void 0
				};
				this.save();
			}
		}
	}
	static getPlanInfo(plan) {
		return PLAN_CONFIG[plan || this.getUser().plan] || PLAN_CONFIG.free;
	}
	static checkCanCreateAlbum() {
		this.checkPlanExpiry();
		const user = this.getUser();
		const planInfo = this.getPlanInfo(user.plan);
		if (this.getAlbums().filter((a) => a.ownerId === user.id).length >= planInfo.albumLimit) return {
			allowed: false,
			reason: `Your ${planInfo.name} allows up to ${planInfo.albumLimit} scrapbook. Upgrade to Plus or Premium for unlimited scrapbooks!`
		};
		return { allowed: true };
	}
	static checkCanAddPage(albumId) {
		this.checkPlanExpiry();
		const album = this.getAlbumById(albumId);
		const user = this.getUser();
		const planInfo = this.getPlanInfo(user.plan);
		if (!album) return {
			allowed: false,
			reason: "Album not found",
			limit: 0,
			current: 0
		};
		if (album.pages.length >= planInfo.pagesPerAlbum) return {
			allowed: false,
			reason: `Your ${planInfo.name} allows up to ${planInfo.pagesPerAlbum} pages per album. Upgrade to Plus (10 pages) or Premium (20 pages) to add more spreads!`,
			limit: planInfo.pagesPerAlbum,
			current: album.pages.length
		};
		return {
			allowed: true,
			limit: planInfo.pagesPerAlbum,
			current: album.pages.length
		};
	}
	static getStickers() {
		return ALL_STICKERS;
	}
	static canUseSticker(sticker) {
		const plan = this.getUser().plan;
		if (sticker.minPlan === "free") return true;
		if (sticker.minPlan === "plus") return plan === "plus" || plan === "premium";
		if (sticker.minPlan === "premium") return plan === "premium";
		return false;
	}
	static getCustomStickers() {
		return this.customStickers;
	}
	static addCustomSticker(params) {
		const item = {
			...params,
			id: `cstk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		this.customStickers.unshift(item);
		this.save();
		return item;
	}
	static removeCustomSticker(id) {
		this.customStickers = this.customStickers.filter((s) => s.id !== id);
		this.save();
	}
	static applyRemoteAlbum(album) {
		if (!this.initialized) this.initialize();
		const existingIdx = this.albums.findIndex((item) => item.id === album.id);
		if (existingIdx >= 0) this.albums[existingIdx] = structuredClone(album);
		else this.albums.unshift(structuredClone(album));
		this.save();
	}
	static removeRemoteAlbum(albumId) {
		if (!this.initialized) this.initialize();
		const beforeLen = this.albums.length;
		this.albums = this.albums.filter((item) => item.id !== albumId);
		if (this.albums.length !== beforeLen) this.save();
	}
	static applyRemoteCustomStickers(stickers) {
		if (!this.initialized) this.initialize();
		this.customStickers = stickers.map((item) => ({ ...item }));
		this.save();
	}
	static applyRemoteChatMessages(albumId, messages) {
		if (!this.initialized) this.initialize();
		this.messages[albumId] = messages.map((msg) => ({ ...msg }));
		this.save();
	}
	static applyMediaReplacements(replacements) {
		if (replacements.size === 0) return false;
		if (!this.initialized) this.initialize();
		let changed = false;
		for (const album of this.albums) {
			if (album.coverImage && replacements.has(album.coverImage)) {
				album.coverImage = replacements.get(album.coverImage);
				changed = true;
			}
			for (const page of album.pages) for (const el of page.elements) {
				if (typeof el.content === "string" && replacements.has(el.content)) {
					el.content = replacements.get(el.content);
					changed = true;
				}
				if (el.style?.imageFill && replacements.has(el.style.imageFill)) {
					el.style.imageFill = replacements.get(el.style.imageFill);
					changed = true;
				}
			}
			const albumMsgs = this.messages[album.id];
			if (albumMsgs) {
				for (const msg of albumMsgs) if (msg.photoUrl && replacements.has(msg.photoUrl)) {
					msg.photoUrl = replacements.get(msg.photoUrl);
					changed = true;
				}
			}
		}
		for (const sticker of this.customStickers) if (typeof sticker.content === "string" && replacements.has(sticker.content)) {
			sticker.content = replacements.get(sticker.content);
			changed = true;
		}
		if (changed) this.save();
		return changed;
	}
	static createRazorpayOrder(plan, couponCode) {
		const basePrice = PLAN_CONFIG[plan].priceINR;
		let discount = 0;
		if (this.getUser().isStudentVerified || couponCode?.trim().toUpperCase() === "STUDENT50") discount = Math.round(basePrice * .5);
		const finalAmount = Math.max(1, basePrice - discount);
		return {
			orderId: `order_MEM_${Date.now()}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
			amountINR: finalAmount,
			currency: "INR",
			plan,
			discountApplied: discount
		};
	}
	static confirmRazorpayPayment(params) {
		if (this.processedPaymentIds.has(params.paymentId)) return {
			success: true,
			message: "Payment was already processed and verified.",
			duplicate: true
		};
		this.processedPaymentIds.add(params.paymentId);
		const user = this.getUser();
		const newPayment = {
			id: `pay_${Date.now()}`,
			orderId: params.orderId,
			paymentId: params.paymentId,
			userId: user.id,
			userName: user.displayName,
			userEmail: user.email,
			plan: params.plan,
			amountINR: params.amountINR,
			status: "captured",
			couponCode: params.couponCode,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		this.payments.unshift(newPayment);
		const expiresAt = new Date(Date.now() + 2592e6).toISOString();
		this.user = {
			...this.user,
			plan: params.plan,
			planExpiresAt: expiresAt
		};
		this.save();
		return {
			success: true,
			message: `🎉 Successfully upgraded to ${PLAN_CONFIG[params.plan].name}! Valid for 30 days.`
		};
	}
	static getPaymentRecords() {
		return this.payments;
	}
	static submitStudentVerification(params) {
		const user = this.getUser();
		const newReq = {
			id: `std_${Date.now()}`,
			userId: user.id,
			userName: user.displayName,
			userEmail: user.email,
			collegeName: params.collegeName,
			studentIdCardUrl: params.studentIdCardUrl,
			status: "pending",
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		this.studentRequests.unshift(newReq);
		this.save();
		return newReq;
	}
	static getStudentVerifications() {
		return this.studentRequests;
	}
	static reviewStudentVerification(requestId, status) {
		const req = this.studentRequests.find((r) => r.id === requestId);
		if (!req) return false;
		req.status = status;
		req.reviewedAt = (/* @__PURE__ */ new Date()).toISOString();
		if (status === "approved" && req.userId === this.user.id) this.user = {
			...this.user,
			isStudentVerified: true
		};
		this.save();
		return true;
	}
	static getAdminRevenueStats() {
		const totalRevenueINR = this.payments.filter((p) => p.status === "captured").reduce((sum, p) => sum + p.amountINR, 0);
		const pendingStudents = this.studentRequests.filter((r) => r.status === "pending").length;
		const approvedStudents = this.studentRequests.filter((r) => r.status === "approved").length;
		const planCounts = {
			free: this.user.plan === "free" ? 1 : 0,
			plus: this.user.plan === "plus" ? 1 : 0,
			premium: this.user.plan === "premium" ? 1 : 0
		};
		return {
			totalRevenueINR,
			totalOrders: this.payments.length,
			pendingStudents,
			approvedStudents,
			planCounts
		};
	}
};
var TOKEN_STORAGE_KEY = "memora_auth_token_v1";
var listeners = /* @__PURE__ */ new Set();
var cachedSession;
var sessionPromise = null;
function getStoredAccessToken() {
	if (typeof window === "undefined" || !window.localStorage) return null;
	try {
		return window.localStorage.getItem(TOKEN_STORAGE_KEY);
	} catch {
		return null;
	}
}
function setStoredAccessToken(token) {
	if (typeof window === "undefined" || !window.localStorage) return;
	try {
		if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
		else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
	} catch {}
}
function emitAuth(event, session) {
	cachedSession = session;
	for (const listener of listeners) try {
		listener(event, session);
	} catch (error) {
		console.error("Auth state listener error:", error);
	}
}
function onMongoAuthStateChange(listener) {
	listeners.add(listener);
	return { unsubscribe: () => {
		listeners.delete(listener);
	} };
}
async function getMongoSession() {
	if (typeof window === "undefined") return { session: null };
	const token = getStoredAccessToken();
	if (!token) {
		cachedSession = null;
		return { session: null };
	}
	if (sessionPromise) return sessionPromise;
	sessionPromise = (async () => {
		try {
			const response = await fetch("/api/auth/session", { headers: { authorization: `Bearer ${token}` } });
			if (!response.ok) {
				if (response.status === 401) {
					setStoredAccessToken(null);
					cachedSession = null;
					return { session: null };
				}
				throw new Error("Unable to verify your account session right now.");
			}
			const data = await response.json();
			if (!data.session) {
				setStoredAccessToken(null);
				cachedSession = null;
				return { session: null };
			}
			cachedSession = data.session;
			return { session: data.session };
		} finally {
			sessionPromise = null;
		}
	})();
	return sessionPromise;
}
async function signUpWithMongo(params) {
	const response = await fetch("/api/auth/signup", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(params)
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok || !payload.session) throw new Error(payload.error || "Unable to create your account.");
	setStoredAccessToken(payload.session.access_token);
	emitAuth("SIGNED_IN", payload.session);
	return payload.session;
}
async function signInWithMongo(params) {
	const response = await fetch("/api/auth/signin", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(params)
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok || !payload.session) throw new Error(payload.error || "Invalid email or password.");
	setStoredAccessToken(payload.session.access_token);
	emitAuth("SIGNED_IN", payload.session);
	return payload.session;
}
async function signOutWithMongo() {
	const token = getStoredAccessToken();
	setStoredAccessToken(null);
	if (token) await fetch("/api/auth/signout", {
		method: "POST",
		headers: { authorization: `Bearer ${token}` }
	}).catch(() => void 0);
	emitAuth("SIGNED_OUT", null);
}
async function resetPasswordWithMongo(email) {
	const response = await fetch("/api/auth/forgot-password", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ email })
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(payload.error || "Unable to process password reset.");
	return payload.message || "Password recovery request submitted.";
}
async function uploadMediaFileToMongo(file, ownerId) {
	const dataUrl = await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(/* @__PURE__ */ new Error("Unable to read image file."));
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Unable to read image file."));
		reader.readAsDataURL(file);
	});
	const token = getStoredAccessToken();
	const response = await fetch("/api/media", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			...token ? { authorization: `Bearer ${token}` } : {}
		},
		body: JSON.stringify({
			dataUrl,
			...ownerId ? { ownerId } : {}
		})
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok || !payload.url) throw new Error(payload.error || "Unable to upload image to MongoDB.");
	return payload.url;
}
async function updateProfileWithMongo(params) {
	const token = getStoredAccessToken();
	if (!token) throw new Error("Sign in again before updating your profile.");
	const response = await fetch("/api/auth/profile", {
		method: "PATCH",
		headers: {
			authorization: `Bearer ${token}`,
			"content-type": "application/json"
		},
		body: JSON.stringify(params)
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok || !payload.user) throw new Error(payload.error || "Unable to update your profile.");
	if (cachedSession) emitAuth("TOKEN_REFRESHED", {
		access_token: cachedSession.access_token,
		user: payload.user
	});
	return payload.user;
}
var POLL_INTERVAL_MS = 4e3;
var MAX_DIRECT_DATA_URL_LENGTH = 24e5;
var syncedAlbums = /* @__PURE__ */ new Map();
var uploadedMediaCache = /* @__PURE__ */ new Map();
var inFlightMediaUploads = /* @__PURE__ */ new Map();
var syncedMessageIds = /* @__PURE__ */ new Set();
var syncStatusListeners = /* @__PURE__ */ new Set();
var activeUserId = null;
var databaseReady = false;
var unsubscribeStore;
var startPromise;
var startUserId = null;
var pushTimer;
var pollTimer;
var listenersBound = false;
var updateQueue = Promise.resolve();
var lastSyncedStickersJson = "";
var isApplyingRemote = false;
function isAlbumDocument(value) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
	const doc = value;
	return typeof doc["id"] === "string" && typeof doc["title"] === "string" && typeof doc["inviteCode"] === "string" && Array.isArray(doc["members"]) && Array.isArray(doc["pages"]);
}
function cloneAlbum(album) {
	return structuredClone(album);
}
function setSyncStatus(status) {
	for (const listener of syncStatusListeners) try {
		listener(status);
	} catch {}
}
async function apiJson(url, init) {
	const token = getStoredAccessToken();
	if (!token) throw new Error("Authentication session required.");
	const response = await fetch(url, {
		...init,
		headers: {
			"content-type": "application/json",
			authorization: `Bearer ${token}`,
			...init?.headers || {}
		}
	});
	const payload = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(payload?.error || `Database request failed (${response.status})`);
	return payload;
}
async function compressLargeDataUrlIfNeeded(dataUrl) {
	if (dataUrl.length <= MAX_DIRECT_DATA_URL_LENGTH || typeof document === "undefined") return dataUrl;
	return await new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			try {
				const scale = Math.min(1, 1800 / Math.max(img.width || 1, img.height || 1));
				const width = Math.max(1, Math.round((img.width || 1) * scale));
				const height = Math.max(1, Math.round((img.height || 1) * scale));
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(dataUrl);
					return;
				}
				ctx.drawImage(img, 0, 0, width, height);
				const compressed = canvas.toDataURL("image/webp", .85);
				resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
			} catch {
				resolve(dataUrl);
			}
		};
		img.onerror = () => resolve(dataUrl);
		img.src = dataUrl;
	});
}
async function uploadMediaDataUrl(dataUrl, ownerId) {
	const cached = uploadedMediaCache.get(dataUrl);
	if (cached) return cached;
	const existingFlight = inFlightMediaUploads.get(dataUrl);
	if (existingFlight) return existingFlight;
	const task = (async () => {
		const payloadUrl = await compressLargeDataUrlIfNeeded(dataUrl);
		const result = await apiJson("/api/media", {
			method: "POST",
			body: JSON.stringify({
				dataUrl: payloadUrl,
				ownerId
			})
		});
		uploadedMediaCache.set(dataUrl, result.url);
		return result.url;
	})().finally(() => {
		inFlightMediaUploads.delete(dataUrl);
	});
	inFlightMediaUploads.set(dataUrl, task);
	return task;
}
function collectDataUrls() {
	const urls = /* @__PURE__ */ new Set();
	for (const album of MemoraStore.getAlbums()) {
		if (typeof album.coverImage === "string" && album.coverImage.startsWith("data:image/")) urls.add(album.coverImage);
		for (const page of album.pages) for (const el of page.elements) {
			if (typeof el.content === "string" && el.content.startsWith("data:image/")) urls.add(el.content);
			if (typeof el.style?.imageFill === "string" && el.style.imageFill.startsWith("data:image/")) urls.add(el.style.imageFill);
		}
		for (const msg of MemoraStore.getChatMessages(album.id)) if (typeof msg.photoUrl === "string" && msg.photoUrl.startsWith("data:image/")) urls.add(msg.photoUrl);
	}
	for (const sticker of MemoraStore.getCustomStickers()) if (typeof sticker.content === "string" && sticker.content.startsWith("data:image/")) urls.add(sticker.content);
	return Array.from(urls);
}
async function materializeLocalMedia() {
	if (!activeUserId) return;
	const dataUrls = collectDataUrls();
	if (dataUrls.length === 0) return;
	const replacements = /* @__PURE__ */ new Map();
	const batchSize = 3;
	for (let i = 0; i < dataUrls.length; i += batchSize) {
		const chunk = dataUrls.slice(i, i + batchSize);
		const uploaded = await Promise.all(chunk.map(async (src) => {
			return [src, await uploadMediaDataUrl(src, activeUserId)];
		}));
		for (const [src, url] of uploaded) replacements.set(src, url);
	}
	if (replacements.size > 0) {
		isApplyingRemote = true;
		try {
			MemoraStore.applyMediaReplacements(replacements);
		} finally {
			isApplyingRemote = false;
		}
	}
}
function applyCloudDocument(document) {
	if (!isAlbumDocument(document)) throw new Error("The shared album data from MongoDB is invalid.");
	syncedAlbums.set(document.id, cloneAlbum(document));
	isApplyingRemote = true;
	try {
		MemoraStore.applyRemoteAlbum(document);
	} finally {
		isApplyingRemote = false;
	}
}
function handleRemoteAlbumsSnapshot(remoteAlbums) {
	const remoteIds = /* @__PURE__ */ new Set();
	let needsPush = false;
	for (const candidate of remoteAlbums) {
		if (!isAlbumDocument(candidate)) continue;
		remoteIds.add(candidate.id);
		const baseline = syncedAlbums.get(candidate.id);
		const localAlbum = MemoraStore.getAlbumById(candidate.id);
		const pendingOperations = baseline && localAlbum ? diffAlbumOperations(baseline, localAlbum) : [];
		const mergedAlbum = pendingOperations.length > 0 ? applyAlbumOperations(candidate, pendingOperations) : candidate;
		if (!baseline || JSON.stringify(baseline) !== JSON.stringify(candidate) || pendingOperations.length > 0) {
			syncedAlbums.set(candidate.id, cloneAlbum(candidate));
			isApplyingRemote = true;
			try {
				MemoraStore.applyRemoteAlbum(mergedAlbum);
			} finally {
				isApplyingRemote = false;
			}
			if (pendingOperations.length > 0) needsPush = true;
		}
	}
	for (const [albumId] of syncedAlbums) if (!remoteIds.has(albumId)) {
		syncedAlbums.delete(albumId);
		isApplyingRemote = true;
		try {
			MemoraStore.removeRemoteAlbum(albumId);
		} finally {
			isApplyingRemote = false;
		}
	}
	if (needsPush) scheduleLocalPush();
}
function mergeStickersSnapshot(remoteStickers) {
	const localStickers = MemoraStore.getCustomStickers();
	const remoteIds = new Set(remoteStickers.map((s) => s.id));
	const localOnly = localStickers.filter((s) => !remoteIds.has(s.id));
	const merged = [...localOnly, ...remoteStickers];
	lastSyncedStickersJson = JSON.stringify(remoteStickers);
	if (JSON.stringify(merged) !== JSON.stringify(localStickers)) {
		isApplyingRemote = true;
		try {
			MemoraStore.applyRemoteCustomStickers(merged);
		} finally {
			isApplyingRemote = false;
		}
	}
	return localOnly.length > 0;
}
function mergeMessagesSnapshot(remoteMessages) {
	let hasUnsyncedLocal = false;
	for (const album of MemoraStore.getAlbums()) {
		const remoteList = remoteMessages[album.id] || [];
		for (const msg of remoteList) syncedMessageIds.add(msg.id);
		const localList = MemoraStore.getChatMessages(album.id);
		const remoteIds = new Set(remoteList.map((m) => m.id));
		const localOnly = localList.filter((m) => !remoteIds.has(m.id));
		if (localOnly.length > 0) hasUnsyncedLocal = true;
		const merged = [...remoteList, ...localOnly].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
		if (JSON.stringify(merged) !== JSON.stringify(localList)) {
			isApplyingRemote = true;
			try {
				MemoraStore.applyRemoteChatMessages(album.id, merged);
			} finally {
				isApplyingRemote = false;
			}
		}
	}
	return hasUnsyncedLocal;
}
async function insertLocalAlbum(album) {
	if (!activeUserId) return false;
	const response = await fetch("/api/db/albums", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			authorization: `Bearer ${getStoredAccessToken() ?? ""}`
		},
		body: JSON.stringify({ album })
	});
	if (response.status === 409) {
		applyCloudDocument(await joinByCode(album.inviteCode));
		return true;
	}
	const payload = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(payload.error || "Unable to save album to MongoDB.");
	const savedAlbum = isAlbumDocument(payload.album) ? payload.album : album;
	syncedAlbums.set(savedAlbum.id, cloneAlbum(savedAlbum));
	return true;
}
async function joinByCode(inviteCode) {
	const user = MemoraStore.getUser();
	const response = await apiJson("/api/db/albums/join", {
		method: "POST",
		body: JSON.stringify({
			inviteCode: inviteCode.trim().toUpperCase(),
			member: {
				displayName: user.displayName,
				email: user.email,
				avatarUrl: user.avatarUrl
			}
		})
	});
	if (!isAlbumDocument(response.album)) throw new Error("MongoDB returned an invalid shared album.");
	return response.album;
}
async function pullRemoteSnapshot() {
	if (!activeUserId || !databaseReady || !getStoredAccessToken()) return;
	const data = await apiJson("/api/db/sync");
	if (Array.isArray(data.albums)) handleRemoteAlbumsSnapshot(data.albums);
	if (Array.isArray(data.stickers) && JSON.stringify(data.stickers) !== lastSyncedStickersJson) {
		const localStickers = MemoraStore.getCustomStickers();
		if (!(JSON.stringify(localStickers) !== lastSyncedStickersJson)) {
			lastSyncedStickersJson = JSON.stringify(data.stickers);
			isApplyingRemote = true;
			try {
				MemoraStore.applyRemoteCustomStickers(data.stickers);
			} finally {
				isApplyingRemote = false;
			}
		}
	}
	if (data.messages && typeof data.messages === "object") mergeMessagesSnapshot(data.messages);
}
function scheduleLocalPush() {
	if (isApplyingRemote || !activeUserId || !databaseReady || !getStoredAccessToken()) return;
	if (pushTimer) clearTimeout(pushTimer);
	pushTimer = setTimeout(() => {
		pushTimer = void 0;
		updateQueue = updateQueue.then(pushLocalChanges).catch((error) => {
			console.error("Unable to sync changes with MongoDB:", error);
			setSyncStatus("error");
		});
	}, 250);
}
async function pushLocalChanges() {
	if (!activeUserId || !databaseReady || !getStoredAccessToken()) return;
	setSyncStatus("syncing");
	await materializeLocalMedia();
	const localOwnerId = MemoraStore.getUser().id;
	const localAlbumIds = new Set(MemoraStore.getAlbums().map((album) => album.id));
	for (const albumId of Array.from(syncedAlbums.keys())) {
		if (localAlbumIds.has(albumId)) continue;
		await apiJson(`/api/db/albums/${encodeURIComponent(albumId)}`, { method: "DELETE" });
		syncedAlbums.delete(albumId);
	}
	for (const album of MemoraStore.getAlbums()) {
		const previous = syncedAlbums.get(album.id);
		if (!previous) {
			if (album.ownerId === localOwnerId) await insertLocalAlbum(album);
			continue;
		}
		const operations = diffAlbumOperations(previous, album);
		if (operations.length === 0) continue;
		const sentAlbum = cloneAlbum(album);
		const result = await apiJson(`/api/db/albums/${encodeURIComponent(album.id)}`, {
			method: "PATCH",
			body: JSON.stringify({ operations })
		});
		if (!isAlbumDocument(result.album)) throw new Error("MongoDB returned invalid album data.");
		syncedAlbums.set(album.id, cloneAlbum(result.album));
		const latestLocalAlbum = MemoraStore.getAlbumById(album.id);
		if (latestLocalAlbum) {
			const operationsAfterRequest = diffAlbumOperations(sentAlbum, latestLocalAlbum);
			isApplyingRemote = true;
			try {
				MemoraStore.applyRemoteAlbum(operationsAfterRequest.length > 0 ? applyAlbumOperations(result.album, operationsAfterRequest) : result.album);
			} finally {
				isApplyingRemote = false;
			}
		}
	}
	const currentStickers = MemoraStore.getCustomStickers();
	const currentStickersJson = JSON.stringify(currentStickers);
	if (currentStickersJson !== lastSyncedStickersJson) {
		await apiJson("/api/db/stickers", {
			method: "PUT",
			body: JSON.stringify({ stickers: currentStickers })
		});
		lastSyncedStickersJson = currentStickersJson;
	}
	for (const album of MemoraStore.getAlbums()) {
		const msgs = MemoraStore.getChatMessages(album.id);
		for (const msg of msgs) {
			if (syncedMessageIds.has(msg.id)) continue;
			await apiJson("/api/db/messages", {
				method: "POST",
				body: JSON.stringify({
					albumId: album.id,
					message: msg
				})
			});
			syncedMessageIds.add(msg.id);
		}
	}
	setSyncStatus("live");
}
function bindLiveRefreshListeners() {
	if (listenersBound || typeof window === "undefined") return;
	listenersBound = true;
	if (pollTimer) clearInterval(pollTimer);
	pollTimer = setInterval(() => {
		if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
		if (pushTimer) return;
		updateQueue = updateQueue.then(pullRemoteSnapshot).catch(() => void 0);
	}, POLL_INTERVAL_MS);
	window.addEventListener("focus", () => {
		if (!pushTimer) updateQueue = updateQueue.then(pullRemoteSnapshot).catch(() => void 0);
	});
}
function stopAlbumCloudSync() {
	activeUserId = null;
	databaseReady = false;
	startPromise = void 0;
	startUserId = null;
	syncedAlbums.clear();
	syncedMessageIds.clear();
	lastSyncedStickersJson = "";
	if (pushTimer) {
		clearTimeout(pushTimer);
		pushTimer = void 0;
	}
	if (unsubscribeStore) {
		unsubscribeStore();
		unsubscribeStore = void 0;
	}
	setSyncStatus("offline");
}
async function initialize(userId) {
	setSyncStatus("connecting");
	databaseReady = false;
	activeUserId = userId;
	MemoraStore.initialize();
	const snapshot = await apiJson("/api/db/sync");
	databaseReady = true;
	for (const doc of snapshot.albums || []) if (isAlbumDocument(doc)) applyCloudDocument(doc);
	const hasUnsyncedStickers = mergeStickersSnapshot(Array.isArray(snapshot.stickers) ? snapshot.stickers : []);
	const hasUnsyncedMessages = mergeMessagesSnapshot(snapshot.messages && typeof snapshot.messages === "object" ? snapshot.messages : {});
	await materializeLocalMedia();
	let initialSyncFailed = false;
	for (const localAlbum of MemoraStore.getAlbums()) {
		if (syncedAlbums.has(localAlbum.id) || localAlbum.ownerId !== userId) continue;
		try {
			await insertLocalAlbum(localAlbum);
		} catch (error) {
			initialSyncFailed = true;
			console.error(`Unable to save album "${localAlbum.title}" to MongoDB`, error);
		}
	}
	if (hasUnsyncedStickers || hasUnsyncedMessages) try {
		await pushLocalChanges();
	} catch (error) {
		initialSyncFailed = true;
		console.error("Unable to push initial local stickers/messages to MongoDB", error);
	}
	if (unsubscribeStore) unsubscribeStore();
	unsubscribeStore = MemoraStore.subscribe(scheduleLocalPush);
	bindLiveRefreshListeners();
	setSyncStatus(initialSyncFailed ? "error" : "live");
}
function startAlbumCloudSync(userId) {
	const targetUserId = userId || MemoraStore.getUser().id;
	if (!targetUserId || targetUserId === "guest" || !getStoredAccessToken()) return Promise.resolve();
	if (!startPromise || startUserId !== targetUserId) {
		if (startUserId && startUserId !== targetUserId) stopAlbumCloudSync();
		startUserId = targetUserId;
		startPromise = initialize(targetUserId).catch((error) => {
			console.error("Live album sync is unavailable", error);
			setSyncStatus("error");
			startPromise = void 0;
			startUserId = null;
		});
	}
	return startPromise;
}
async function joinCloudAlbumByCode(inviteCode) {
	const userId = MemoraStore.getUser().id;
	await startAlbumCloudSync(userId);
	if (!getStoredAccessToken()) return void 0;
	const album = await joinByCode(inviteCode);
	applyCloudDocument(album);
	return album;
}
//#endregion
export { joinCloudAlbumByCode as a, signInWithMongo as c, startAlbumCloudSync as d, stopAlbumCloudSync as f, getMongoSession as i, signOutWithMongo as l, uploadMediaFileToMongo as m, MemoraStore as n, onMongoAuthStateChange as o, updateProfileWithMongo as p, PLAN_CONFIG as r, resetPasswordWithMongo as s, ALL_STICKERS as t, signUpWithMongo as u };
