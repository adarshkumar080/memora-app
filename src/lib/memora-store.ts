// MEMORA Core State & Persistence Engine
// Supports cloud database integration with fallback to reactive localStorage sync
import type { CustomThemeStyle } from './theme-types';
export type { CustomThemeStyle } from './theme-types';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  phoneNumber?: string;
  bio?: string;
  role: 'user' | 'admin';
  plan: 'free' | 'plus' | 'premium';
  planExpiresAt?: string; // ISO string, 30 days validity for Plus/Premium
  isStudentVerified?: boolean;
}

export interface SubscriptionPlanInfo {
  id: 'free' | 'plus' | 'premium';
  name: string;
  priceINR: number;
  priceUSD: number;
  albumLimit: number;
  pagesPerAlbum: number;
  durationDays: number;
  features: string[];
}

export const PLAN_CONFIG: Record<'free' | 'plus' | 'premium', SubscriptionPlanInfo> = {
  free: {
    id: 'free',
    name: 'Memora Free',
    priceINR: 0,
    priceUSD: 0,
    albumLimit: 1,
    pagesPerAlbum: 5,
    durationDays: 365,
    features: [
      '1 Private Scrapbook',
      'Up to 5 Pages per album',
      'Free Starter Sticker Pack (6 stickers)',
      'Basic Cloud Storage Sync',
      'Two-Person & Group Albums',
    ],
  },
  plus: {
    id: 'plus',
    name: 'Memora Plus',
    priceINR: 149,
    priceUSD: 2.99,
    albumLimit: 9999,
    pagesPerAlbum: 10,
    durationDays: 30,
    features: [
      'Unlimited Private Albums',
      'Up to 10 Pages per album',
      'Expanded Sticker Pack (14 stickers)',
      'Realistic 3D Page Turn with Paper Physics',
      'Smart Page Composer',
      'Real-time Album Chat & Cursors',
      '30 Days Active Access',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Memora Premium',
    priceINR: 249,
    priceUSD: 6.99,
    albumLimit: 9999,
    pagesPerAlbum: 20,
    durationDays: 30,
    features: [
      'Unlimited Private Albums',
      'Up to 20 Pages per album',
      'All Sticker Packs Unlocked (22+ stickers)',
      'Full Studio AI Magic (Custom Scenery Themes & Prompts)',
      'High-Resolution PDF & Scrapbook Export',
      'Dedicated Cloud Vault & Priority Sync',
      '30 Days Active Access',
    ],
  },
};

export interface StickerItem {
  emoji: string;
  label: string;
  minPlan: 'free' | 'plus' | 'premium';
}

export interface CustomSticker {
  id: string;
  label: string;
  kind: 'image' | 'badge';
  content: string; // image URL/dataUrl or badge text
  bgColor?: string;
  textColor?: string;
  shape?: 'pill' | 'circle' | 'tag';
  createdAt: string;
}

export const ALL_STICKERS: StickerItem[] = [
  // Free pack (6 stickers)
  { emoji: '❤️', label: 'Heart', minPlan: 'free' },
  { emoji: '⭐', label: 'Star', minPlan: 'free' },
  { emoji: '✨', label: 'Sparkles', minPlan: 'free' },
  { emoji: '📷', label: 'Camera', minPlan: 'free' },
  { emoji: '🌸', label: 'Flower', minPlan: 'free' },
  { emoji: '☀️', label: 'Sun', minPlan: 'free' },

  // Plus pack (+8 = 14 stickers)
  { emoji: '✈️', label: 'Travel Plane', minPlan: 'plus' },
  { emoji: '🎵', label: 'Music Note', minPlan: 'plus' },
  { emoji: '🎉', label: 'Celebration', minPlan: 'plus' },
  { emoji: '😊', label: 'Smile', minPlan: 'plus' },
  { emoji: '🌴', label: 'Palm Tree', minPlan: 'plus' },
  { emoji: '🍦', label: 'Ice Cream', minPlan: 'plus' },
  { emoji: '☕', label: 'Coffee', minPlan: 'plus' },
  { emoji: '💌', label: 'Love Letter', minPlan: 'plus' },

  // Premium pack (+8 = 22 stickers)
  { emoji: '👑', label: 'Crown', minPlan: 'premium' },
  { emoji: '💎', label: 'Diamond', minPlan: 'premium' },
  { emoji: '🎨', label: 'Palette', minPlan: 'premium' },
  { emoji: '🌈', label: 'Rainbow', minPlan: 'premium' },
  { emoji: '🚀', label: 'Rocket', minPlan: 'premium' },
  { emoji: '🪐', label: 'Saturn', minPlan: 'premium' },
  { emoji: '🦄', label: 'Unicorn', minPlan: 'premium' },
  { emoji: '🔮', label: 'Crystal Ball', minPlan: 'premium' },
];

export interface StudentVerification {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  collegeName: string;
  studentIdCardUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  paymentId: string;
  userId: string;
  userName: string;
  userEmail: string;
  plan: 'plus' | 'premium';
  amountINR: number;
  status: 'captured' | 'failed' | 'pending';
  couponCode?: string;
  createdAt: string;
}

export type AlbumType = 'two-person' | 'group';

export type AlbumTheme =
  | 'vintage'
  | 'minimal'
  | 'travel'
  | 'friendship'
  | 'memories'
  | 'family'
  | 'school'
  | 'romantic'
  | 'polaroid'
  | 'dark';

export interface AlbumMember {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  role: 'owner' | 'editor';
  joinedAt: string;
  isOnline?: boolean;
  color?: string;
}

export type ElementKind = 'text' | 'photo' | 'sticker' | 'shape' | 'drawing';

export interface ElementStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  opacity?: number;
  frame?: 'none' | 'polaroid' | 'filmstrip' | 'tape-top' | 'tape-corners' | 'rounded';
  shapeType?: 'rect' | 'circle' | 'star' | 'heart' | 'line';
  imageFill?: string;
  imageFit?: 'contain' | 'cover';
  imagePositionX?: number;
  imagePositionY?: number;
  imageZoom?: number;
  imageShape?: 'none' | 'circle' | 'star' | 'heart';
  strokeWidth?: number;
  shadow?: boolean;
}

export interface PageElement {
  id: string;
  pageId: string;
  albumId: string;
  kind: ElementKind;
  content: string; // text body, image src/dataUrl, emoji/sticker id, shape kind, svg path
  x: number; // percentage (0-100) or pixels
  y: number;
  w: number;
  h: number;
  rotation: number;
  z: number;
  isLocked?: boolean;
  style?: ElementStyle;
  createdBy: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  albumId: string;
  position: number;
  title?: string;
  background: 'paper-cream' | 'paper-grid' | 'paper-kraft' | 'paper-lines' | 'paper-dots' | 'paper-dark' | 'clean-white';
  customTheme?: CustomThemeStyle;
  elements: PageElement[];
  createdAt: string;
}

export interface Album {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  type: AlbumType;
  theme: AlbumTheme;
  coverColor: string;
  coverImage?: string;
  customTheme?: CustomThemeStyle;
  inviteCode: string; // e.g. MEM-7X29K
  createdAt: string;
  updatedAt: string;
  members: AlbumMember[];
  pages: Page[];
}

export interface ChatMessage {
  id: string;
  albumId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userColor?: string;
  body: string;
  photoUrl?: string;
  createdAt: string;
}

export interface CollaboratorPresence {
  userId: string;
  userName: string;
  userColor: string;
  activePageId?: string;
  isEditing?: boolean;
  statusText?: string;
  lastSeen: string;
}

const GUEST_USER: UserProfile = {
  id: 'guest',
  email: '',
  displayName: 'Guest',
  role: 'user',
  plan: 'free',
};

function isValidAccountId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

// Invite codes gate access to private albums, so they must come from a CSPRNG
// (never Math.random) and always be full length. The alphabet drops look-alike
// characters (0/O, 1/I) and has exactly 32 symbols, so byte % 32 is unbiased.
const INVITE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateInviteCode(): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const body = Array.from(bytes, (value) => INVITE_CODE_ALPHABET[value % 32]).join('');
  return `MEM-${body}`;
}

function isStoredUser(value: unknown): value is UserProfile {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return (
    isValidAccountId(user['id']) &&
    typeof user['email'] === 'string' &&
    typeof user['displayName'] === 'string' &&
    (user['phoneNumber'] === undefined || typeof user['phoneNumber'] === 'string') &&
    (user['bio'] === undefined || typeof user['bio'] === 'string') &&
    (user['role'] === 'user' || user['role'] === 'admin') &&
    (user['plan'] === 'free' || user['plan'] === 'plus' || user['plan'] === 'premium')
  );
}

function isStoredAlbum(value: unknown): value is Album {
  if (typeof value !== 'object' || value === null) return false;
  const album = value as Record<string, unknown>;
  return (
    typeof album['id'] === 'string' &&
    isValidAccountId(album['ownerId']) &&
    typeof album['title'] === 'string' &&
    Array.isArray(album['members']) &&
    Array.isArray(album['pages'])
  );
}

const STORAGE_KEY = 'memora_albums_data_v2';
const USER_STORAGE_KEY = 'memora_current_user_v2';
const PAYMENTS_STORAGE_KEY = 'memora_payments_v2';
const STUDENTS_STORAGE_KEY = 'memora_students_v2';
const CUSTOM_STICKERS_KEY = 'memora_custom_stickers_v2';

export class MemoraStore {
  private static albums: Album[] = [];
  private static user: UserProfile = GUEST_USER;
  private static messages: Record<string, ChatMessage[]> = {};
  private static payments: PaymentRecord[] = [];
  private static studentRequests: StudentVerification[] = [];
  private static customStickers: CustomSticker[] = [];
  private static processedPaymentIds: Set<string> = new Set();
  private static listeners: Set<() => void> = new Set();
  private static initialized = false;

  static initialize() {
    if (typeof window === 'undefined' || this.initialized) return;
    this.initialized = true;

    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const parsedUser: unknown = JSON.parse(storedUser);
        if (!isStoredUser(parsedUser)) {
          this.clearLegacyDemoData();
          return;
        }
        this.user = parsedUser;
      }

      const storedAlbums = localStorage.getItem(STORAGE_KEY);
      if (storedAlbums) {
        const parsedAlbums: unknown = JSON.parse(storedAlbums);
        if (!Array.isArray(parsedAlbums)) throw new Error('Stored albums are not a list.');
        this.albums = parsedAlbums.filter(isStoredAlbum);
        if (this.albums.length !== parsedAlbums.length) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.albums));
        }
      }

      const storedPayments = localStorage.getItem(PAYMENTS_STORAGE_KEY);
      if (storedPayments) {
        const parsedPayments: unknown = JSON.parse(storedPayments);
        if (!Array.isArray(parsedPayments)) throw new Error('Stored payments are not a list.');
        this.payments = parsedPayments.filter(
          (payment): payment is PaymentRecord =>
            typeof payment === 'object' &&
            payment !== null &&
            isValidAccountId((payment as Record<string, unknown>)['userId']),
        );
        if (this.payments.length !== parsedPayments.length) {
          localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(this.payments));
        }
        this.payments.forEach((p) => this.processedPaymentIds.add(p.paymentId));
      }

      const storedStudents = localStorage.getItem(STUDENTS_STORAGE_KEY);
      if (storedStudents) {
        const parsedStudents: unknown = JSON.parse(storedStudents);
        if (!Array.isArray(parsedStudents)) throw new Error('Stored student requests are not a list.');
        this.studentRequests = parsedStudents.filter(
          (student): student is StudentVerification =>
            typeof student === 'object' &&
            student !== null &&
            isValidAccountId((student as Record<string, unknown>)['userId']),
        );
        if (this.studentRequests.length !== parsedStudents.length) {
          localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(this.studentRequests));
        }
      }

      const storedStickers = localStorage.getItem(CUSTOM_STICKERS_KEY);
      if (storedStickers) {
        const parsedStickers: unknown = JSON.parse(storedStickers);
        if (!Array.isArray(parsedStickers)) throw new Error('Stored stickers are not a list.');
        this.customStickers = parsedStickers;
      }

      this.checkPlanExpiry();
    } catch (error) {
      console.error('Unable to restore saved MEMORA data:', error);
      this.albums = [];
      this.messages = {};
      this.payments = [];
      this.studentRequests = [];
      this.customStickers = [];
      this.processedPaymentIds.clear();
    }
  }

  private static clearLegacyDemoData() {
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
      CUSTOM_STICKERS_KEY,
    ].forEach((key) => localStorage.removeItem(key));
  }

  static subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private static notify() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (e) {
        console.error(e);
      }
    });
  }

  private static save() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.albums));
      if (isValidAccountId(this.user.id)) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(this.user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
      localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(this.payments));
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(this.studentRequests));
      localStorage.setItem(CUSTOM_STICKERS_KEY, JSON.stringify(this.customStickers));
    } catch (e) {
      console.warn('Storage limit reached, caching in memory', e);
    }
    this.notify();
  }

  // User Auth
  static getUser(): UserProfile {
    return this.user;
  }

  static setUser(user: UserProfile) {
    if (!isValidAccountId(user.id)) {
      throw new Error('A valid signed-in account is required.');
    }

    if (this.user.id !== user.id) {
      this.albums = this.albums.filter(
        (album) =>
          album.ownerId === user.id || album.members.some((member) => member.userId === user.id),
      );
      const albumIds = new Set(this.albums.map((album) => album.id));
      this.messages = Object.fromEntries(
        Object.entries(this.messages).filter(([albumId]) => albumIds.has(albumId)),
      );
      this.payments = this.payments.filter((payment) => payment.userId === user.id);
      this.studentRequests = this.studentRequests.filter((student) => student.userId === user.id);
      if (this.user.id !== 'guest') {
        this.customStickers = [];
      }
    }
    this.user = user;
    this.save();
  }

  static clearUser() {
    this.user = GUEST_USER;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
    this.notify();
  }

  // Albums
  static getAlbums(): Album[] {
    if (!this.initialized) {
      this.initialize();
    }
    return this.albums;
  }

  static getAlbumById(id: string): Album | undefined {
    return this.getAlbums().find((a) => a.id === id);
  }

  static createAlbum(params: {
    title: string;
    description?: string;
    type: AlbumType;
    theme: AlbumTheme;
    coverColor?: string;
    coverImage?: string;
    invitedEmails?: string[];
    initialPages?: Page[];
    defaultPaper?: Page['background'];
    customTheme?: CustomThemeStyle;
  }): Album {
    const inviteCode = generateInviteCode();
    const user = this.getUser();
    if (!isValidAccountId(user.id)) {
      throw new Error('Sign in with your account before creating an album.');
    }

    const members: AlbumMember[] = [
      {
        userId: user.id,
        displayName: user.displayName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: 'owner',
        joinedAt: new Date().toISOString(),
        isOnline: true,
        color: '#e07a5f',
      },
    ];

    const defaultPage: Page = {
      id: `pg_${Date.now()}_1`,
      albumId: `alb_${Date.now()}`,
      position: 0,
      title: 'Cover Page',
      background: params.defaultPaper || 'paper-cream',
      elements: [
        {
          id: `el_init_${Date.now()}`,
          pageId: `pg_${Date.now()}_1`,
          albumId: `alb_${Date.now()}`,
          kind: 'text',
          content: params.title,
          x: 10,
          y: 20,
          w: 80,
          h: 20,
          rotation: 0,
          z: 1,
          style: {
            fontFamily: 'Playfair Display',
            fontSize: 36,
            fontWeight: '700',
            textAlign: 'center',
            color: '#2b2118',
          },
          createdBy: user.id,
          updatedAt: new Date().toISOString(),
        },
        {
          id: `el_init_sub_${Date.now()}`,
          pageId: `pg_${Date.now()}_1`,
          albumId: `alb_${Date.now()}`,
          kind: 'text',
          content: 'Add your photos, notes, and stickers here...',
          x: 15,
          y: 45,
          w: 70,
          h: 10,
          rotation: 0,
          z: 2,
          style: {
            fontFamily: 'Caveat',
            fontSize: 24,
            fontWeight: '600',
            textAlign: 'center',
            color: '#7f5539',
          },
          createdBy: user.id,
          updatedAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const finalPages = (params.initialPages && params.initialPages.length > 0)
      ? params.initialPages
      : [defaultPage];

    const newAlbum: Album = {
      id: `alb_${Date.now()}`,
      title: params.title,
      description: params.description,
      ownerId: user.id,
      type: params.type,
      theme: params.theme,
      coverColor: params.coverColor || params.customTheme?.palette.coverColor || '#e07a5f',
      coverImage: params.coverImage,
      customTheme: params.customTheme,
      inviteCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      members,
      pages: finalPages,
    };

    finalPages.forEach((p) => {
      p.albumId = newAlbum.id;
      if (params.customTheme && !p.customTheme) {
        p.customTheme = params.customTheme;
      }
      p.elements.forEach((el) => (el.albumId = newAlbum.id));
    });

    this.albums.unshift(newAlbum);
    this.save();
    return newAlbum;
  }

  static applyThemeToAlbum(
    albumId: string,
    params: {
      coverColor?: string;
      background: Page['background'];
      applyToAllPages: boolean;
      customTheme?: CustomThemeStyle;
      clearCustomTheme?: boolean;
    }
  ) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    if (params.coverColor) album.coverColor = params.coverColor;
    if (params.customTheme) {
      album.customTheme = params.customTheme;
      album.coverColor = params.customTheme.palette.coverColor;
    } else if (params.clearCustomTheme) {
      album.customTheme = undefined;
    }
    if (params.applyToAllPages) {
      album.pages.forEach((p) => {
        p.background = params.background;
        if (params.customTheme) {
          p.customTheme = params.customTheme;
        } else if (params.clearCustomTheme) {
          p.customTheme = undefined;
        }
      });
    }
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  static joinAlbumByCode(code: string): { success: boolean; album?: Album; message?: string } {
    const user = this.getUser();
    if (!isValidAccountId(user.id)) {
      return { success: false, message: 'Sign in before joining a private album.' };
    }

    const trimmed = code.trim().toUpperCase();
    const album = this.getAlbums().find((a) => a.inviteCode.toUpperCase() === trimmed);
    if (!album) {
      return { success: false, message: 'Invalid or expired invite code. Please check and try again.' };
    }

    const isMember = album.members.some((m) => m.userId === user.id || m.email === user.email);

    if (!isMember) {
      if (album.type === 'two-person' && album.members.length >= 2) {
        return { success: false, message: 'This private two-person album already has its maximum 2 members.' };
      }

      album.members.push({
        userId: user.id,
        displayName: user.displayName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: 'editor',
        joinedAt: new Date().toISOString(),
        isOnline: true,
        color: '#2a9d8f',
      });
      album.updatedAt = new Date().toISOString();
      this.save();
    }

    return { success: true, album };
  }

  static deleteAlbum(albumId: string): boolean {
    const user = this.getUser();
    const album = this.getAlbumById(albumId);
    if (!album) return false;
    if (album.ownerId !== user.id) return false; // Only owner can delete

    this.albums = this.albums.filter((a) => a.id !== albumId);
    this.save();
    return true;
  }

  // Pages
  static addPage(albumId: string, background?: Page['background'], customTheme?: CustomThemeStyle): Page | undefined {
    const album = this.getAlbumById(albumId);
    if (!album) return undefined;

    const newPage: Page = {
      id: `pg_${Date.now()}_${album.pages.length + 1}`,
      albumId,
      position: album.pages.length,
      title: `Page ${album.pages.length + 1}`,
      background: background || album.customTheme?.defaultPaper || 'paper-cream',
      customTheme: customTheme || album.customTheme,
      elements: [],
      createdAt: new Date().toISOString(),
    };

    album.pages.push(newPage);
    album.updatedAt = new Date().toISOString();
    this.save();
    return newPage;
  }

  static deletePage(albumId: string, pageId: string): boolean {
    const album = this.getAlbumById(albumId);
    if (!album || album.pages.length <= 1) return false; // keep at least 1 page

    album.pages = album.pages.filter((p) => p.id !== pageId);
    album.pages.forEach((p, idx) => (p.position = idx));
    album.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  static duplicatePage(albumId: string, pageId: string): Page | undefined {
    const album = this.getAlbumById(albumId);
    if (!album) return undefined;

    const sourcePage = album.pages.find((p) => p.id === pageId);
    if (!sourcePage) return undefined;

    const newPageId = `pg_${Date.now()}`;
    const duplicatedElements: PageElement[] = sourcePage.elements.map((el) => ({
      ...el,
      id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      pageId: newPageId,
      x: Math.min(el.x + 3, 85),
      y: Math.min(el.y + 3, 85),
      updatedAt: new Date().toISOString(),
    }));

    const newPage: Page = {
      id: newPageId,
      albumId,
      position: sourcePage.position + 1,
      title: `${sourcePage.title || 'Page'} (Copy)`,
      background: sourcePage.background,
      customTheme: sourcePage.customTheme,
      elements: duplicatedElements,
      createdAt: new Date().toISOString(),
    };

    album.pages.splice(sourcePage.position + 1, 0, newPage);
    album.pages.forEach((p, idx) => (p.position = idx));
    album.updatedAt = new Date().toISOString();
    this.save();
    return newPage;
  }

  static updatePageBackground(albumId: string, pageId: string, background: Page['background'], clearCustomTheme = false) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return;
    page.background = background;
    if (clearCustomTheme) {
      page.customTheme = undefined;
    }
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  static updatePageCustomTheme(albumId: string, pageId: string, customTheme?: CustomThemeStyle) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return;
    page.customTheme = customTheme;
    if (customTheme) {
      page.background = customTheme.defaultPaper;
    }
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  static replacePageSnapshot(albumId: string, pageId: string, snapshot: Pick<Page, 'title' | 'background' | 'customTheme' | 'elements'>) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return;
    page.title = snapshot.title;
    page.background = snapshot.background;
    page.customTheme = snapshot.customTheme;
    page.elements = snapshot.elements;
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  // Elements
  static addElement(albumId: string, pageId: string, elementData: Omit<PageElement, 'id' | 'albumId' | 'pageId' | 'createdBy' | 'updatedAt'>): PageElement | undefined {
    const album = this.getAlbumById(albumId);
    if (!album) return undefined;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return undefined;

    const user = this.getUser();
    const newElement: PageElement = {
      ...elementData,
      id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      albumId,
      pageId,
      createdBy: user.id,
      updatedAt: new Date().toISOString(),
    };

    page.elements.push(newElement);
    album.updatedAt = new Date().toISOString();
    this.save();
    return newElement;
  }

  static updateElement(albumId: string, pageId: string, elementId: string, patch: Partial<PageElement>) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return;
    const element = page.elements.find((el) => el.id === elementId);
    if (!element) return;

    Object.assign(element, patch, { updatedAt: new Date().toISOString() });
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  static deleteElement(albumId: string, pageId: string, elementId: string) {
    const album = this.getAlbumById(albumId);
    if (!album) return;
    const page = album.pages.find((p) => p.id === pageId);
    if (!page) return;

    page.elements = page.elements.filter((el) => el.id !== elementId);
    album.updatedAt = new Date().toISOString();
    this.save();
  }

  // Chat
  static getChatMessages(albumId: string): ChatMessage[] {
    return this.messages[albumId] || [];
  }

  static sendChatMessage(albumId: string, body: string, photoUrl?: string): ChatMessage {
    const user = this.getUser();
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      albumId,
      userId: user.id,
      userName: user.displayName,
      userAvatar: user.avatarUrl,
      userColor: '#e07a5f',
      body,
      photoUrl,
      createdAt: new Date().toISOString(),
    };

    if (!this.messages[albumId]) {
      this.messages[albumId] = [];
    }
    this.messages[albumId].push(newMsg);
    this.save();
    return newMsg;
  }

  // -------------------------------------------------------------
  // SUBSCRIPTION, PLAN LIMITS & 30-DAY EXPIRY
  // -------------------------------------------------------------
  static checkPlanExpiry() {
    if (this.user.plan !== 'free' && this.user.planExpiresAt) {
      const now = new Date();
      const expiry = new Date(this.user.planExpiresAt);
      if (now > expiry) {
        // Plan has expired after 30 days!
        // Existing pages and albums are preserved (per specification)
        this.user = {
          ...this.user,
          plan: 'free',
          planExpiresAt: undefined,
        };
        this.save();
      }
    }
  }

  static getPlanInfo(plan?: 'free' | 'plus' | 'premium'): SubscriptionPlanInfo {
    const currentPlan = plan || this.getUser().plan;
    return PLAN_CONFIG[currentPlan] || PLAN_CONFIG.free;
  }

  static checkCanCreateAlbum(): { allowed: boolean; reason?: string } {
    this.checkPlanExpiry();
    const user = this.getUser();
    const planInfo = this.getPlanInfo(user.plan);
    const ownedAlbums = this.getAlbums().filter((a) => a.ownerId === user.id);

    if (ownedAlbums.length >= planInfo.albumLimit) {
      return {
        allowed: false,
        reason: `Your ${planInfo.name} allows up to ${planInfo.albumLimit} scrapbook. Upgrade to Plus or Premium for unlimited scrapbooks!`,
      };
    }
    return { allowed: true };
  }

  static checkCanAddPage(albumId: string): { allowed: boolean; reason?: string; limit: number; current: number } {
    this.checkPlanExpiry();
    const album = this.getAlbumById(albumId);
    const user = this.getUser();
    const planInfo = this.getPlanInfo(user.plan);

    if (!album) {
      return { allowed: false, reason: 'Album not found', limit: 0, current: 0 };
    }

    if (album.pages.length >= planInfo.pagesPerAlbum) {
      return {
        allowed: false,
        reason: `Your ${planInfo.name} allows up to ${planInfo.pagesPerAlbum} pages per album. Upgrade to Plus (10 pages) or Premium (20 pages) to add more spreads!`,
        limit: planInfo.pagesPerAlbum,
        current: album.pages.length,
      };
    }

    return {
      allowed: true,
      limit: planInfo.pagesPerAlbum,
      current: album.pages.length,
    };
  }

  // -------------------------------------------------------------
  // STICKERS & PLAN TIER ENFORCEMENT
  // -------------------------------------------------------------
  static getStickers(): StickerItem[] {
    return ALL_STICKERS;
  }

  static canUseSticker(sticker: StickerItem): boolean {
    const plan = this.getUser().plan;
    if (sticker.minPlan === 'free') return true;
    if (sticker.minPlan === 'plus') return plan === 'plus' || plan === 'premium';
    if (sticker.minPlan === 'premium') return plan === 'premium';
    return false;
  }

  static getCustomStickers(): CustomSticker[] {
    return this.customStickers;
  }

  static addCustomSticker(params: Omit<CustomSticker, 'id' | 'createdAt'>): CustomSticker {
    const item: CustomSticker = {
      ...params,
      id: `cstk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    this.customStickers.unshift(item);
    this.save();
    return item;
  }

  static removeCustomSticker(id: string) {
    this.customStickers = this.customStickers.filter((s) => s.id !== id);
    this.save();
  }

  static applyRemoteAlbum(album: Album) {
    if (!this.initialized) {
      this.initialize();
    }
    const existingIdx = this.albums.findIndex((item) => item.id === album.id);
    if (existingIdx >= 0) {
      this.albums[existingIdx] = structuredClone(album);
    } else {
      this.albums.unshift(structuredClone(album));
    }
    this.save();
  }

  static removeRemoteAlbum(albumId: string) {
    if (!this.initialized) {
      this.initialize();
    }
    const beforeLen = this.albums.length;
    this.albums = this.albums.filter((item) => item.id !== albumId);
    if (this.albums.length !== beforeLen) {
      this.save();
    }
  }

  static applyRemoteCustomStickers(stickers: CustomSticker[]) {
    if (!this.initialized) {
      this.initialize();
    }
    this.customStickers = stickers.map((item) => ({ ...item }));
    this.save();
  }

  static applyRemoteChatMessages(albumId: string, messages: ChatMessage[]) {
    if (!this.initialized) {
      this.initialize();
    }
    this.messages[albumId] = messages.map((msg) => ({ ...msg }));
    this.save();
  }

  static applyMediaReplacements(replacements: Map<string, string>): boolean {
    if (replacements.size === 0) return false;
    if (!this.initialized) {
      this.initialize();
    }

    let changed = false;

    for (const album of this.albums) {
      if (album.coverImage && replacements.has(album.coverImage)) {
        album.coverImage = replacements.get(album.coverImage);
        changed = true;
      }
      for (const page of album.pages) {
        for (const el of page.elements) {
          if (typeof el.content === 'string' && replacements.has(el.content)) {
            el.content = replacements.get(el.content)!;
            changed = true;
          }
          if (el.style?.imageFill && replacements.has(el.style.imageFill)) {
            el.style.imageFill = replacements.get(el.style.imageFill);
            changed = true;
          }
        }
      }
      const albumMsgs = this.messages[album.id];
      if (albumMsgs) {
        for (const msg of albumMsgs) {
          if (msg.photoUrl && replacements.has(msg.photoUrl)) {
            msg.photoUrl = replacements.get(msg.photoUrl);
            changed = true;
          }
        }
      }
    }

    for (const sticker of this.customStickers) {
      if (typeof sticker.content === 'string' && replacements.has(sticker.content)) {
        sticker.content = replacements.get(sticker.content)!;
        changed = true;
      }
    }

    if (changed) {
      this.save();
    }
    return changed;
  }

  // -------------------------------------------------------------
  // RAZORPAY ORDERS & PAYMENT PROCESSING (IDEMPOTENT)
  // -------------------------------------------------------------
  static createRazorpayOrder(plan: 'plus' | 'premium', couponCode?: string): {
    orderId: string;
    amountINR: number;
    currency: string;
    plan: 'plus' | 'premium';
    discountApplied: number;
  } {
    const basePrice = PLAN_CONFIG[plan].priceINR;
    let discount = 0;

    // Check student discount (50% off)
    const isStudent = this.getUser().isStudentVerified || couponCode?.trim().toUpperCase() === 'STUDENT50';
    if (isStudent) {
      discount = Math.round(basePrice * 0.5);
    }

    const finalAmount = Math.max(1, basePrice - discount);
    const orderId = `order_MEM_${Date.now()}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    return {
      orderId,
      amountINR: finalAmount,
      currency: 'INR',
      plan,
      discountApplied: discount,
    };
  }

  static confirmRazorpayPayment(params: {
    orderId: string;
    paymentId: string;
    signature?: string;
    plan: 'plus' | 'premium';
    amountINR: number;
    couponCode?: string;
  }): { success: boolean; message: string; duplicate?: boolean } {
    // IDEMPOTENCY CHECK: if Razorpay sends the same payment notice twice, prevent duplicate subscription
    if (this.processedPaymentIds.has(params.paymentId)) {
      return {
        success: true,
        message: 'Payment was already processed and verified.',
        duplicate: true,
      };
    }

    this.processedPaymentIds.add(params.paymentId);

    // Record the payment
    const user = this.getUser();
    const newPayment: PaymentRecord = {
      id: `pay_${Date.now()}`,
      orderId: params.orderId,
      paymentId: params.paymentId,
      userId: user.id,
      userName: user.displayName,
      userEmail: user.email,
      plan: params.plan,
      amountINR: params.amountINR,
      status: 'captured',
      couponCode: params.couponCode,
      createdAt: new Date().toISOString(),
    };

    this.payments.unshift(newPayment);

    // Activate the subscription for exactly 30 days
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    this.user = {
      ...this.user,
      plan: params.plan,
      planExpiresAt: expiresAt,
    };

    this.save();
    return {
      success: true,
      message: `🎉 Successfully upgraded to ${PLAN_CONFIG[params.plan].name}! Valid for 30 days.`,
    };
  }

  static getPaymentRecords(): PaymentRecord[] {
    return this.payments;
  }

  // -------------------------------------------------------------
  // STUDENT VERIFICATION SYSTEM
  // -------------------------------------------------------------
  static submitStudentVerification(params: { collegeName: string; studentIdCardUrl: string }): StudentVerification {
    const user = this.getUser();
    const newReq: StudentVerification = {
      id: `std_${Date.now()}`,
      userId: user.id,
      userName: user.displayName,
      userEmail: user.email,
      collegeName: params.collegeName,
      studentIdCardUrl: params.studentIdCardUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.studentRequests.unshift(newReq);
    this.save();
    return newReq;
  }

  static getStudentVerifications(): StudentVerification[] {
    return this.studentRequests;
  }

  static reviewStudentVerification(requestId: string, status: 'approved' | 'rejected'): boolean {
    const req = this.studentRequests.find((r) => r.id === requestId);
    if (!req) return false;

    req.status = status;
    req.reviewedAt = new Date().toISOString();

    if (status === 'approved' && req.userId === this.user.id) {
      this.user = {
        ...this.user,
        isStudentVerified: true,
      };
    }

    this.save();
    return true;
  }

  // -------------------------------------------------------------
  // ADMIN REVENUE & ANALYTICS STATS
  // -------------------------------------------------------------
  static getAdminRevenueStats() {
    const totalRevenueINR = this.payments
      .filter((p) => p.status === 'captured')
      .reduce((sum, p) => sum + p.amountINR, 0);

    const pendingStudents = this.studentRequests.filter((r) => r.status === 'pending').length;
    const approvedStudents = this.studentRequests.filter((r) => r.status === 'approved').length;

    const planCounts = {
      free: this.user.plan === 'free' ? 1 : 0,
      plus: this.user.plan === 'plus' ? 1 : 0,
      premium: this.user.plan === 'premium' ? 1 : 0,
    };

    return {
      totalRevenueINR,
      totalOrders: this.payments.length,
      pendingStudents,
      approvedStudents,
      planCounts,
    };
  }
}
