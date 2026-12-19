import { applyAlbumOperations, diffAlbumOperations } from '@/lib/album-sync-operations';
import { getStoredAccessToken } from '@/lib/mongo-client';
import {
  MemoraStore,
  type Album,
  type ChatMessage,
  type CustomSticker,
} from '@/lib/memora-store';

export type AlbumCloudSyncStatus = 'offline' | 'connecting' | 'live' | 'syncing' | 'error';

const POLL_INTERVAL_MS = 4000;
const MAX_DIRECT_DATA_URL_LENGTH = 2_400_000;

interface SyncSnapshotResponse {
  albums?: unknown[];
  stickers?: CustomSticker[];
  messages?: Record<string, ChatMessage[]>;
}

const syncedAlbums = new Map<string, Album>();
const uploadedMediaCache = new Map<string, string>();
const inFlightMediaUploads = new Map<string, Promise<string>>();
const syncedMessageIds = new Set<string>();
const syncStatusListeners = new Set<(status: AlbumCloudSyncStatus) => void>();

let currentSyncStatus: AlbumCloudSyncStatus = 'offline';
let activeUserId: string | null = null;
let databaseReady = false;
let unsubscribeStore: (() => void) | undefined;
let startPromise: Promise<void> | undefined;
let startUserId: string | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pollTimer: ReturnType<typeof setInterval> | undefined;
let listenersBound = false;
let updateQueue = Promise.resolve();
let lastSyncedStickersJson = '';
let isApplyingRemote = false;

function isAlbumDocument(value: unknown): value is Album {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const doc = value as {
    id?: unknown;
    title?: unknown;
    inviteCode?: unknown;
    members?: unknown;
    pages?: unknown;
  };
  return (
    typeof doc['id'] === 'string' &&
    typeof doc['title'] === 'string' &&
    typeof doc['inviteCode'] === 'string' &&
    Array.isArray(doc['members']) &&
    Array.isArray(doc['pages'])
  );
}

function cloneAlbum(album: Album): Album {
  return structuredClone(album);
}

function setSyncStatus(status: AlbumCloudSyncStatus) {
  currentSyncStatus = status;
  for (const listener of syncStatusListeners) {
    try {
      listener(status);
    } catch {
      // Ignore listener errors
    }
  }
}

export function getAlbumCloudSyncStatus(): AlbumCloudSyncStatus {
  return currentSyncStatus;
}

export function subscribeAlbumCloudSyncStatus(
  listener: (status: AlbumCloudSyncStatus) => void
): () => void {
  syncStatusListeners.add(listener);
  return () => {
    syncStatusListeners.delete(listener);
  };
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredAccessToken();
  if (!token) {
    throw new Error('Authentication session required.');
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(payload?.error || `Database request failed (${response.status})`);
  }
  return payload;
}

async function compressLargeDataUrlIfNeeded(dataUrl: string): Promise<string> {
  if (dataUrl.length <= MAX_DIRECT_DATA_URL_LENGTH || typeof document === 'undefined') {
    return dataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1800;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 1) * scale));
        const height = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.85);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function uploadMediaDataUrl(dataUrl: string, ownerId: string): Promise<string> {
  const cached = uploadedMediaCache.get(dataUrl);
  if (cached) return cached;

  const existingFlight = inFlightMediaUploads.get(dataUrl);
  if (existingFlight) return existingFlight;

  const task = (async () => {
    const payloadUrl = await compressLargeDataUrlIfNeeded(dataUrl);
    const result = await apiJson<{ url: string }>('/api/media', {
      method: 'POST',
      body: JSON.stringify({ dataUrl: payloadUrl, ownerId }),
    });
    uploadedMediaCache.set(dataUrl, result.url);
    return result.url;
  })().finally(() => {
    inFlightMediaUploads.delete(dataUrl);
  });

  inFlightMediaUploads.set(dataUrl, task);
  return task;
}

function collectDataUrls(): string[] {
  const urls = new Set<string>();
  for (const album of MemoraStore.getAlbums()) {
    if (typeof album.coverImage === 'string' && album.coverImage.startsWith('data:image/')) {
      urls.add(album.coverImage);
    }
    for (const page of album.pages) {
      for (const el of page.elements) {
        if (typeof el.content === 'string' && el.content.startsWith('data:image/')) {
          urls.add(el.content);
        }
        if (typeof el.style?.imageFill === 'string' && el.style.imageFill.startsWith('data:image/')) {
          urls.add(el.style.imageFill);
        }
      }
    }
    for (const msg of MemoraStore.getChatMessages(album.id)) {
      if (typeof msg.photoUrl === 'string' && msg.photoUrl.startsWith('data:image/')) {
        urls.add(msg.photoUrl);
      }
    }
  }
  for (const sticker of MemoraStore.getCustomStickers()) {
    if (typeof sticker.content === 'string' && sticker.content.startsWith('data:image/')) {
      urls.add(sticker.content);
    }
  }
  return Array.from(urls);
}

async function materializeLocalMedia(): Promise<void> {
  if (!activeUserId) return;
  const dataUrls = collectDataUrls();
  if (dataUrls.length === 0) return;

  const replacements = new Map<string, string>();
  const batchSize = 3;

  for (let i = 0; i < dataUrls.length; i += batchSize) {
    const chunk = dataUrls.slice(i, i + batchSize);
    const uploaded = await Promise.all(
      chunk.map(async (src) => {
        const url = await uploadMediaDataUrl(src, activeUserId!);
        return [src, url] as const;
      })
    );
    for (const [src, url] of uploaded) {
      replacements.set(src, url);
    }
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

function applyCloudDocument(document: unknown) {
  if (!isAlbumDocument(document)) {
    throw new Error('The shared album data from MongoDB is invalid.');
  }
  syncedAlbums.set(document.id, cloneAlbum(document));
  isApplyingRemote = true;
  try {
    MemoraStore.applyRemoteAlbum(document);
  } finally {
    isApplyingRemote = false;
  }
}

function handleRemoteAlbumsSnapshot(remoteAlbums: unknown[]) {
  const remoteIds = new Set<string>();
  let needsPush = false;

  for (const candidate of remoteAlbums) {
    if (!isAlbumDocument(candidate)) continue;
    remoteIds.add(candidate.id);

    const baseline = syncedAlbums.get(candidate.id);
    const localAlbum = MemoraStore.getAlbumById(candidate.id);
    const pendingOperations =
      baseline && localAlbum ? diffAlbumOperations(baseline, localAlbum) : [];

    const mergedAlbum =
      pendingOperations.length > 0
        ? applyAlbumOperations(candidate, pendingOperations)
        : candidate;

    const remoteChanged =
      !baseline || JSON.stringify(baseline) !== JSON.stringify(candidate);

    if (remoteChanged || pendingOperations.length > 0) {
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

  for (const [albumId] of syncedAlbums) {
    if (!remoteIds.has(albumId)) {
      syncedAlbums.delete(albumId);
      isApplyingRemote = true;
      try {
        MemoraStore.removeRemoteAlbum(albumId);
      } finally {
        isApplyingRemote = false;
      }
    }
  }

  if (needsPush) scheduleLocalPush();
}

function mergeStickersSnapshot(remoteStickers: CustomSticker[]) {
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

function mergeMessagesSnapshot(remoteMessages: Record<string, ChatMessage[]>) {
  let hasUnsyncedLocal = false;

  for (const album of MemoraStore.getAlbums()) {
    const remoteList = remoteMessages[album.id] || [];
    for (const msg of remoteList) {
      syncedMessageIds.add(msg.id);
    }

    const localList = MemoraStore.getChatMessages(album.id);
    const remoteIds = new Set(remoteList.map((m) => m.id));
    const localOnly = localList.filter((m) => !remoteIds.has(m.id));
    if (localOnly.length > 0) hasUnsyncedLocal = true;

    const merged = [...remoteList, ...localOnly].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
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

async function insertLocalAlbum(album: Album): Promise<boolean> {
  if (!activeUserId) return false;
  const response = await fetch('/api/db/albums', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${getStoredAccessToken() ?? ''}`,
    },
    body: JSON.stringify({ album }),
  });

  if (response.status === 409) {
    const joined = await joinByCode(album.inviteCode);
    applyCloudDocument(joined);
    return true;
  }

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    album?: unknown;
  };
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to save album to MongoDB.');
  }

  const savedAlbum = isAlbumDocument(payload.album) ? payload.album : album;
  syncedAlbums.set(savedAlbum.id, cloneAlbum(savedAlbum));
  return true;
}

async function joinByCode(inviteCode: string): Promise<Album> {
  const user = MemoraStore.getUser();
  const response = await apiJson<{ album?: unknown }>('/api/db/albums/join', {
    method: 'POST',
    body: JSON.stringify({
      inviteCode: inviteCode.trim().toUpperCase(),
      member: {
        displayName: user.displayName,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
    }),
  });

  if (!isAlbumDocument(response.album)) {
    throw new Error('MongoDB returned an invalid shared album.');
  }
  return response.album;
}

async function pullRemoteSnapshot(): Promise<void> {
  if (!activeUserId || !databaseReady || !getStoredAccessToken()) return;
  const data = await apiJson<SyncSnapshotResponse>('/api/db/sync');

  if (Array.isArray(data.albums)) {
    handleRemoteAlbumsSnapshot(data.albums);
  }
  if (Array.isArray(data.stickers) && JSON.stringify(data.stickers) !== lastSyncedStickersJson) {
    const localStickers = MemoraStore.getCustomStickers();
    const localHasPending = JSON.stringify(localStickers) !== lastSyncedStickersJson;
    if (!localHasPending) {
      lastSyncedStickersJson = JSON.stringify(data.stickers);
      isApplyingRemote = true;
      try {
        MemoraStore.applyRemoteCustomStickers(data.stickers);
      } finally {
        isApplyingRemote = false;
      }
    }
  }
  if (data.messages && typeof data.messages === 'object') {
    mergeMessagesSnapshot(data.messages);
  }
}

function scheduleLocalPush() {
  if (isApplyingRemote || !activeUserId || !databaseReady || !getStoredAccessToken()) return;

  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = undefined;
    updateQueue = updateQueue
      .then(pushLocalChanges)
      .catch((error: unknown) => {
        console.error('Unable to sync changes with MongoDB:', error);
        setSyncStatus('error');
      });
  }, 250);
}

async function pushLocalChanges() {
  if (!activeUserId || !databaseReady || !getStoredAccessToken()) return;

  setSyncStatus('syncing');
  await materializeLocalMedia();

  const localOwnerId = MemoraStore.getUser().id;
  const localAlbumIds = new Set(MemoraStore.getAlbums().map((album) => album.id));

  // 1. Delete albums removed locally
  for (const albumId of Array.from(syncedAlbums.keys())) {
    if (localAlbumIds.has(albumId)) continue;
    await apiJson<{ deleted: boolean }>(`/api/db/albums/${encodeURIComponent(albumId)}`, {
      method: 'DELETE',
    });
    syncedAlbums.delete(albumId);
  }

  // 2. Insert new albums & patch changed albums
  for (const album of MemoraStore.getAlbums()) {
    const previous = syncedAlbums.get(album.id);
    if (!previous) {
      if (album.ownerId === localOwnerId) {
        await insertLocalAlbum(album);
      }
      continue;
    }

    const operations = diffAlbumOperations(previous, album);
    if (operations.length === 0) continue;

    const sentAlbum = cloneAlbum(album);
    const result = await apiJson<{ album?: unknown }>(
      `/api/db/albums/${encodeURIComponent(album.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ operations }),
      }
    );

    if (!isAlbumDocument(result.album)) {
      throw new Error('MongoDB returned invalid album data.');
    }

    syncedAlbums.set(album.id, cloneAlbum(result.album));
    const latestLocalAlbum = MemoraStore.getAlbumById(album.id);
    if (latestLocalAlbum) {
      const operationsAfterRequest = diffAlbumOperations(sentAlbum, latestLocalAlbum);
      isApplyingRemote = true;
      try {
        MemoraStore.applyRemoteAlbum(
          operationsAfterRequest.length > 0
            ? applyAlbumOperations(result.album, operationsAfterRequest)
            : result.album
        );
      } finally {
        isApplyingRemote = false;
      }
    }
  }

  // 3. Persist custom stickers
  const currentStickers = MemoraStore.getCustomStickers();
  const currentStickersJson = JSON.stringify(currentStickers);
  if (currentStickersJson !== lastSyncedStickersJson) {
    await apiJson<{ stickers: CustomSticker[] }>('/api/db/stickers', {
      method: 'PUT',
      body: JSON.stringify({ stickers: currentStickers }),
    });
    lastSyncedStickersJson = currentStickersJson;
  }

  // 4. Persist unsent chat messages
  for (const album of MemoraStore.getAlbums()) {
    const msgs = MemoraStore.getChatMessages(album.id);
    for (const msg of msgs) {
      if (syncedMessageIds.has(msg.id)) continue;
      await apiJson<{ message: ChatMessage }>('/api/db/messages', {
        method: 'POST',
        body: JSON.stringify({ albumId: album.id, message: msg }),
      });
      syncedMessageIds.add(msg.id);
    }
  }

  setSyncStatus('live');
}

function bindLiveRefreshListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    if (pushTimer) return;
    updateQueue = updateQueue.then(pullRemoteSnapshot).catch(() => undefined);
  }, POLL_INTERVAL_MS);

  window.addEventListener('focus', () => {
    if (!pushTimer) {
      updateQueue = updateQueue.then(pullRemoteSnapshot).catch(() => undefined);
    }
  });
}

export function stopAlbumCloudSync() {
  activeUserId = null;
  databaseReady = false;
  startPromise = undefined;
  startUserId = null;
  syncedAlbums.clear();
  syncedMessageIds.clear();
  lastSyncedStickersJson = '';
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = undefined;
  }
  if (unsubscribeStore) {
    unsubscribeStore();
    unsubscribeStore = undefined;
  }
  setSyncStatus('offline');
}

async function initialize(userId: string) {
  setSyncStatus('connecting');
  databaseReady = false;
  activeUserId = userId;
  MemoraStore.initialize();

  const snapshot = await apiJson<SyncSnapshotResponse>('/api/db/sync');
  databaseReady = true;

  for (const doc of snapshot.albums || []) {
    if (isAlbumDocument(doc)) {
      applyCloudDocument(doc);
    }
  }

  const hasUnsyncedStickers = mergeStickersSnapshot(
    Array.isArray(snapshot.stickers) ? snapshot.stickers : []
  );
  const hasUnsyncedMessages = mergeMessagesSnapshot(
    snapshot.messages && typeof snapshot.messages === 'object' ? snapshot.messages : {}
  );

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

  if (hasUnsyncedStickers || hasUnsyncedMessages) {
    try {
      await pushLocalChanges();
    } catch (error) {
      initialSyncFailed = true;
      console.error('Unable to push initial local stickers/messages to MongoDB', error);
    }
  }

  if (unsubscribeStore) unsubscribeStore();
  unsubscribeStore = MemoraStore.subscribe(scheduleLocalPush);
  bindLiveRefreshListeners();

  setSyncStatus(initialSyncFailed ? 'error' : 'live');
}

export function startAlbumCloudSync(userId?: string): Promise<void> {
  const targetUserId = userId || MemoraStore.getUser().id;
  if (!targetUserId || targetUserId === 'guest' || !getStoredAccessToken()) {
    return Promise.resolve();
  }

  if (!startPromise || startUserId !== targetUserId) {
    if (startUserId && startUserId !== targetUserId) {
      stopAlbumCloudSync();
    }
    startUserId = targetUserId;
    startPromise = initialize(targetUserId).catch((error: unknown) => {
      console.error('Live album sync is unavailable', error);
      setSyncStatus('error');
      // Reset so the next startAlbumCloudSync call retries initialization
      // instead of staying wedged with databaseReady = false forever.
      startPromise = undefined;
      startUserId = null;
    });
  }
  return startPromise;
}

export async function joinCloudAlbumByCode(inviteCode: string): Promise<Album | undefined> {
  const userId = MemoraStore.getUser().id;
  await startAlbumCloudSync(userId);
  // Attempt the cloud join whenever a session exists. Gating on
  // `databaseReady` here meant a single transient sync failure made every
  // later join silently fall back to the local store with a misleading
  // "invalid invite code" error, so people could not connect at all.
  if (!getStoredAccessToken()) return undefined;

  const album = await joinByCode(inviteCode);
  applyCloudDocument(album);
  return album;
}
