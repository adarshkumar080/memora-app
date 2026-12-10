// MEMORA Core State & Persistence Engine
// Supports cloud database integration with fallback to reactive localStorage sync
import type { CustomThemeStyle } from './theme-types';
export type { CustomThemeStyle } from './theme-types';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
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

// Initial Demo Seed Data
const DEFAULT_USER: UserProfile = {
  id: 'usr_me_01',
  email: 'alex@example.com',
  displayName: 'Alex Rivers',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  role: 'user',
  plan: 'free',
};

const INITIAL_ALBUMS: Album[] = [
  {
    id: 'alb_summer_2026',
    title: 'Our Summer Memories',
    description: 'Road trips, sunsets, and lazy Sunday afternoons.',
    ownerId: 'usr_me_01',
    type: 'two-person',
    theme: 'romantic',
    coverColor: '#e07a5f',
    coverImage: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
    inviteCode: 'MEM-7X29K',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    members: [
      {
        userId: 'usr_me_01',
        displayName: 'Alex Rivers',
        email: 'alex@example.com',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        role: 'owner',
        joinedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        isOnline: true,
        color: '#e07a5f',
      },
      {
        userId: 'usr_maya_02',
        displayName: 'Maya Chen',
        email: 'maya@example.com',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
        role: 'editor',
        joinedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        isOnline: true,
        color: '#3d5a80',
      },
    ],
    pages: [
      {
        id: 'pg_1',
        albumId: 'alb_summer_2026',
        position: 0,
        title: 'Cover Spread',
        background: 'paper-cream',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        elements: [
          {
            id: 'el_1',
            pageId: 'pg_1',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: 'Our Summer\nMemories',
            x: 10,
            y: 12,
            w: 80,
            h: 18,
            rotation: -1,
            z: 2,
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 38,
              fontWeight: '700',
              textAlign: 'center',
              color: '#3d2b1f',
            },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_2',
            pageId: 'pg_1',
            albumId: 'alb_summer_2026',
            kind: 'photo',
            content: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80',
            x: 15,
            y: 32,
            w: 70,
            h: 46,
            rotation: 2,
            z: 3,
            style: {
              frame: 'polaroid',
              shadow: true,
              borderRadius: 4,
            },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_3',
            pageId: 'pg_1',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: 'The journey begins here...',
            x: 20,
            y: 82,
            w: 60,
            h: 8,
            rotation: -2,
            z: 4,
            style: {
              fontFamily: 'Caveat',
              fontSize: 26,
              fontWeight: '600',
              textAlign: 'center',
              color: '#7f5539',
            },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_4',
            pageId: 'pg_1',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '✨',
            x: 76,
            y: 28,
            w: 12,
            h: 10,
            rotation: 12,
            z: 5,
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_5',
            pageId: 'pg_1',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '❤️',
            x: 12,
            y: 74,
            w: 10,
            h: 8,
            rotation: -10,
            z: 5,
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
        ],
      },
      {
        id: 'pg_2',
        albumId: 'alb_summer_2026',
        position: 1,
        title: 'Sunset at the Pier',
        background: 'paper-kraft',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        elements: [
          {
            id: 'el_6',
            pageId: 'pg_2',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: 'Sunset in Lisbon',
            x: 8,
            y: 8,
            w: 70,
            h: 10,
            rotation: 0,
            z: 2,
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 28,
              fontWeight: '700',
              color: '#2b2118',
            },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_7',
            pageId: 'pg_2',
            albumId: 'alb_summer_2026',
            kind: 'photo',
            content: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
            x: 8,
            y: 20,
            w: 52,
            h: 42,
            rotation: -3,
            z: 3,
            style: {
              frame: 'polaroid',
              shadow: true,
            },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_8',
            pageId: 'pg_2',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: '"We watched the sky turn from gold to violet, eating salted caramel gelato on the pier wall. Best day ever."',
            x: 52,
            y: 42,
            w: 42,
            h: 26,
            rotation: 1,
            z: 4,
            style: {
              fontFamily: 'Caveat',
              fontSize: 22,
              fontWeight: '600',
              color: '#3d2b1f',
            },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_9',
            pageId: 'pg_2',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '☀️',
            x: 82,
            y: 12,
            w: 12,
            h: 10,
            rotation: 15,
            z: 5,
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
        ],
      },
      {
        id: 'pg_3',
        albumId: 'alb_summer_2026',
        position: 2,
        title: 'Coffee & Market Flowers',
        background: 'paper-grid',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        elements: [
          {
            id: 'el_10',
            pageId: 'pg_3',
            albumId: 'alb_summer_2026',
            kind: 'photo',
            content: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
            x: 10,
            y: 15,
            w: 45,
            h: 40,
            rotation: 2,
            z: 2,
            style: { frame: 'polaroid', shadow: true },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_11',
            pageId: 'pg_3',
            albumId: 'alb_summer_2026',
            kind: 'photo',
            content: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80',
            x: 48,
            y: 35,
            w: 44,
            h: 40,
            rotation: -2,
            z: 3,
            style: { frame: 'polaroid', shadow: true },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_12',
            pageId: 'pg_3',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: 'Morning rituals: Fresh blooms & double espresso',
            x: 12,
            y: 78,
            w: 76,
            h: 12,
            rotation: 0,
            z: 4,
            style: {
              fontFamily: 'Caveat',
              fontSize: 24,
              fontWeight: '600',
              textAlign: 'center',
              color: '#4a382c',
            },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_13',
            pageId: 'pg_3',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '🌸',
            x: 80,
            y: 20,
            w: 12,
            h: 10,
            rotation: 8,
            z: 5,
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
        ],
      },
      {
        id: 'pg_4',
        albumId: 'alb_summer_2026',
        position: 3,
        title: 'Road Trip Playlist',
        background: 'paper-lines',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        elements: [
          {
            id: 'el_14',
            pageId: 'pg_4',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: 'Tracks on repeat:',
            x: 10,
            y: 12,
            w: 60,
            h: 10,
            rotation: 0,
            z: 2,
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 24,
              fontWeight: '700',
              color: '#3d2b1f',
            },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_15',
            pageId: 'pg_4',
            albumId: 'alb_summer_2026',
            kind: 'text',
            content: '1. Dreams — Fleetwood Mac\n2. Sofia — Clairo\n3. Heat Waves — Glass Animals\n4. Golden — Harry Styles',
            x: 12,
            y: 25,
            w: 70,
            h: 30,
            rotation: 1,
            z: 3,
            style: {
              fontFamily: 'Caveat',
              fontSize: 22,
              fontWeight: '600',
              color: '#5c4033',
            },
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_16',
            pageId: 'pg_4',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '🎵',
            x: 75,
            y: 14,
            w: 12,
            h: 10,
            rotation: -5,
            z: 4,
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_17',
            pageId: 'pg_4',
            albumId: 'alb_summer_2026',
            kind: 'sticker',
            content: '✈️',
            x: 78,
            y: 65,
            w: 12,
            h: 10,
            rotation: 15,
            z: 4,
            createdBy: 'usr_maya_02',
            updatedAt: new Date().toISOString(),
          },
        ],
      },
    ],
  },
  {
    id: 'alb_college_trip',
    title: 'COLLEGE TRIP 2026',
    description: 'Goa road trip with the gang!',
    ownerId: 'usr_me_01',
    type: 'group',
    theme: 'travel',
    coverColor: '#2a9d8f',
    coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    inviteCode: 'MEM-9B31W',
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    members: [
      {
        userId: 'usr_me_01',
        displayName: 'Alex Rivers',
        email: 'alex@example.com',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        role: 'owner',
        joinedAt: new Date(Date.now() - 86400000 * 12).toISOString(),
        isOnline: true,
        color: '#e76f51',
      },
      {
        userId: 'usr_rahul_03',
        displayName: 'Rahul Sharma',
        email: 'rahul@example.com',
        role: 'editor',
        joinedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        isOnline: true,
        color: '#2a9d8f',
      },
      {
        userId: 'usr_priya_04',
        displayName: 'Priya Patel',
        email: 'priya@example.com',
        role: 'editor',
        joinedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        isOnline: false,
        color: '#e9c46a',
      },
      {
        userId: 'usr_aman_05',
        displayName: 'Aman Verma',
        email: 'aman@example.com',
        role: 'editor',
        joinedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
        isOnline: false,
        color: '#264653',
      },
      {
        userId: 'usr_neha_06',
        displayName: 'Neha Kapoor',
        email: 'neha@example.com',
        role: 'editor',
        joinedAt: new Date(Date.now() - 86400000 * 8).toISOString(),
        isOnline: true,
        color: '#f4a261',
      },
    ],
    pages: [
      {
        id: 'pg_group_1',
        albumId: 'alb_college_trip',
        position: 0,
        title: 'The Squad Arrives',
        background: 'paper-cream',
        createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
        elements: [
          {
            id: 'el_grp_1',
            pageId: 'pg_group_1',
            albumId: 'alb_college_trip',
            kind: 'text',
            content: 'GOA 2026\nThe Road Trip',
            x: 10,
            y: 10,
            w: 80,
            h: 15,
            rotation: 0,
            z: 2,
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 32,
              fontWeight: '700',
              textAlign: 'center',
              color: '#1e3d36',
            },
            createdBy: 'usr_rahul_03',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_grp_2',
            pageId: 'pg_group_1',
            albumId: 'alb_college_trip',
            kind: 'photo',
            content: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=700&q=80',
            x: 15,
            y: 30,
            w: 70,
            h: 46,
            rotation: -2,
            z: 3,
            style: { frame: 'polaroid', shadow: true },
            createdBy: 'usr_me_01',
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'el_grp_3',
            pageId: 'pg_group_1',
            albumId: 'alb_college_trip',
            kind: 'sticker',
            content: '🌴',
            x: 78,
            y: 25,
            w: 12,
            h: 10,
            rotation: 12,
            z: 5,
            createdBy: 'usr_neha_06',
            updatedAt: new Date().toISOString(),
          },
        ],
      },
    ],
  },
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  alb_summer_2026: [
    {
      id: 'msg_1',
      albumId: 'alb_summer_2026',
      userId: 'usr_maya_02',
      userName: 'Maya Chen',
      userColor: '#3d5a80',
      body: 'I just uploaded the Lisbon sunset photo! Look at page 2 ❤️',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'msg_2',
      albumId: 'alb_summer_2026',
      userId: 'usr_me_01',
      userName: 'Alex Rivers',
      userColor: '#e07a5f',
      body: 'It looks magical! Adding the gelato note right now 🍦',
      createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    },
    {
      id: 'msg_3',
      albumId: 'alb_summer_2026',
      userId: 'usr_maya_02',
      userName: 'Maya Chen',
      userColor: '#3d5a80',
      body: 'Don\'t forget our road trip playlist on page 4!',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
  ],
  alb_college_trip: [
    {
      id: 'msg_g1',
      albumId: 'alb_college_trip',
      userId: 'usr_rahul_03',
      userName: 'Rahul Sharma',
      userColor: '#2a9d8f',
      body: 'Everyone drop your favorite photos from day 1 here!',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'msg_g2',
      albumId: 'alb_college_trip',
      userId: 'usr_neha_06',
      userName: 'Neha Kapoor',
      userColor: '#f4a261',
      body: 'Added the squad polaroid on the first spread! 🎉',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
};

const STORAGE_KEY = 'memora_albums_data_v2';
const USER_STORAGE_KEY = 'memora_current_user_v2';
const PAYMENTS_STORAGE_KEY = 'memora_payments_v2';
const STUDENTS_STORAGE_KEY = 'memora_students_v2';
const CUSTOM_STICKERS_KEY = 'memora_custom_stickers_v2';

const INITIAL_STUDENT_REQUESTS: StudentVerification[] = [
  {
    id: 'req_std_01',
    userId: 'usr_maya_02',
    userName: 'Maya Chen',
    userEmail: 'maya@example.com',
    collegeName: 'National Institute of Design (NID)',
    studentIdCardUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    reviewedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay_rcpt_01',
    orderId: 'order_MEM98765432',
    paymentId: 'pay_live_987654321',
    userId: 'usr_maya_02',
    userName: 'Maya Chen',
    userEmail: 'maya@example.com',
    plan: 'plus',
    amountINR: 99,
    status: 'captured',
    couponCode: 'STUDENT50',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export class MemoraStore {
  private static albums: Album[] = [];
  private static user: UserProfile = DEFAULT_USER;
  private static messages: Record<string, ChatMessage[]> = INITIAL_MESSAGES;
  private static payments: PaymentRecord[] = INITIAL_PAYMENTS;
  private static studentRequests: StudentVerification[] = INITIAL_STUDENT_REQUESTS;
  private static customStickers: CustomSticker[] = [];
  private static processedPaymentIds: Set<string> = new Set(['pay_live_987654321']);
  private static listeners: Set<() => void> = new Set();

  static initialize() {
    if (typeof window === 'undefined') return;

    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        this.user = JSON.parse(storedUser);
      }

      const storedAlbums = localStorage.getItem(STORAGE_KEY);
      if (storedAlbums) {
        this.albums = JSON.parse(storedAlbums);
      } else {
        this.albums = INITIAL_ALBUMS;
        this.save();
      }

      const storedPayments = localStorage.getItem(PAYMENTS_STORAGE_KEY);
      if (storedPayments) {
        this.payments = JSON.parse(storedPayments);
        this.payments.forEach((p) => this.processedPaymentIds.add(p.paymentId));
      }

      const storedStudents = localStorage.getItem(STUDENTS_STORAGE_KEY);
      if (storedStudents) {
        this.studentRequests = JSON.parse(storedStudents);
      }

      const storedStickers = localStorage.getItem(CUSTOM_STICKERS_KEY);
      if (storedStickers) {
        this.customStickers = JSON.parse(storedStickers);
      }

      // Check if plan has expired (30-day limit)
      this.checkPlanExpiry();
    } catch {
      this.albums = INITIAL_ALBUMS;
    }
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
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(this.user));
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
    this.user = user;
    this.save();
  }

  // Albums
  static getAlbums(): Album[] {
    if (this.albums.length === 0) {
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
    const inviteCode = 'MEM-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const user = this.getUser();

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

    if (params.invitedEmails && params.invitedEmails.length > 0) {
      params.invitedEmails.forEach((email, i) => {
        members.push({
          userId: `usr_invited_${Date.now()}_${i}`,
          displayName: email.split('@')[0] || 'Friend',
          email,
          role: 'editor',
          joinedAt: new Date().toISOString(),
          isOnline: false,
          color: ['#3d5a80', '#2a9d8f', '#e76f51', '#f4a261'][i % 4],
        });
      });
    }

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
    const trimmed = code.trim().toUpperCase();
    const album = this.getAlbums().find((a) => a.inviteCode.toUpperCase() === trimmed);
    if (!album) {
      return { success: false, message: 'Invalid or expired invite code. Please check and try again.' };
    }

    const user = this.getUser();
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
