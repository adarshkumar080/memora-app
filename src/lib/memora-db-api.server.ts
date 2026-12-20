import { createHash } from 'node:crypto';
import { Binary } from 'mongodb';
import { applyAlbumOperations, type AlbumSyncOperation } from '@/lib/album-sync-operations';
import { authenticateMongoRequest } from '@/lib/mongo-auth.server';
import { getMongoDb } from '@/lib/mongodb.server';
import { isRateLimited } from '@/lib/rate-limit.server';
import type { Album, ChatMessage, CustomSticker } from '@/lib/memora-store';

const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10MB max decoded size per uploaded photo/sticker/avatar

interface StoredAlbumDoc {
  id: string;
  inviteCode: string;
  ownerId: string;
  memberIds: string[];
  updatedAt: string;
  document: Album;
}

interface StoredStickerDoc {
  userId: string;
  id: string;
  sticker: CustomSticker;
  createdAt: string;
}

interface StoredMediaDoc {
  _id: string;
  mimeType: string;
  sha256: string;
  data: Binary | Buffer | Uint8Array;
  size: number;
  ownerId?: string | undefined;
  createdAt: string;
}

interface StoredMessageDoc {
  id: string;
  albumId: string;
  userId: string;
  message: ChatMessage;
  createdAt: string;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return Response.json(payload, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; buffer: Buffer } | null {
  // Raster formats only: SVGs can carry scripts and would execute in the app's
  // origin when opened directly, so they are rejected outright.
  const match = /^data:(image\/(?:png|jpe?g|webp|gif|avif));base64,([\s\S]+)$/i.exec(
    dataUrl.trim()
  );
  const rawMime = match?.[1];
  const rawBase64 = match?.[2];
  if (!rawMime || !rawBase64) return null;
  const mimeType = rawMime.toLowerCase();
  const base64Payload = rawBase64.replace(/\s+/g, '');
  const buffer = Buffer.from(base64Payload, 'base64');
  if (buffer.length === 0) return null;
  return { mimeType, buffer };
}

function extractBinaryBytes(data: Binary | Buffer | Uint8Array): Uint8Array {
  if (Buffer.isBuffer(data)) return new Uint8Array(data);
  if (data instanceof Uint8Array) return data;
  if (data && typeof data === 'object' && 'buffer' in data) {
    const bin = data as Binary;
    const len = typeof bin.position === 'number' ? bin.position : bin.buffer.byteLength;
    return new Uint8Array(bin.buffer.buffer, bin.buffer.byteOffset, len);
  }
  return new Uint8Array(0);
}

export async function handleMediaApiRequest(request: Request, env?: unknown): Promise<Response> {
  try {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/media' && request.method === 'POST') {
      const authUser = await authenticateMongoRequest(request, env);
      const body = (await request.json()) as { dataUrl?: string; ownerId?: string };
      if (!body.dataUrl || typeof body.dataUrl !== 'string') {
        return jsonResponse({ error: 'Missing image data payload.' }, 400);
      }

      const parsed = parseDataUrl(body.dataUrl);
      if (!parsed) {
        return jsonResponse({ error: 'Invalid base64 image data.' }, 400);
      }
      if (parsed.buffer.length > MAX_MEDIA_BYTES) {
        return jsonResponse({ error: 'Image exceeds the 10MB upload limit.' }, 413);
      }

      const sha256 = createHash('sha256').update(parsed.buffer).digest('hex');
      const db = await getMongoDb(env);
      const mediaCol = db.collection<StoredMediaDoc>('media');

      const existing = await mediaCol.findOne(
        { sha256 },
        { projection: { _id: 1, mimeType: 1, size: 1 } }
      );
      if (existing) {
        return jsonResponse({
          id: existing._id,
          url: `/api/media/${existing._id}`,
          mimeType: existing.mimeType,
          size: existing.size,
        });
      }

      const id = `med_${sha256.slice(0, 24)}`;
      const ownerId = authUser?.id || body.ownerId;
      try {
        await mediaCol.insertOne({
          _id: id,
          mimeType: parsed.mimeType,
          sha256,
          data: new Binary(parsed.buffer),
          size: parsed.buffer.length,
          ...(ownerId ? { ownerId } : {}),
          createdAt: new Date().toISOString(),
        });
      } catch (error: unknown) {
        if ((error as { code?: number })?.code === 11000) {
          const raced = await mediaCol.findOne(
            { sha256 },
            { projection: { _id: 1, mimeType: 1, size: 1 } }
          );
          if (raced) {
            return jsonResponse({
              id: raced._id,
              url: `/api/media/${raced._id}`,
              mimeType: raced.mimeType,
              size: raced.size,
            });
          }
        }
        throw error;
      }

      return jsonResponse(
        {
          id,
          url: `/api/media/${id}`,
          mimeType: parsed.mimeType,
          size: parsed.buffer.length,
        },
        201
      );
    }

    const mediaMatch = /^\/api\/media\/([a-zA-Z0-9_-]+)$/.exec(path);
    const mediaId = mediaMatch?.[1];
    if (mediaId && request.method === 'GET') {
      const db = await getMongoDb(env);
      const doc = await db.collection<StoredMediaDoc>('media').findOne({ _id: mediaId });
      if (!doc) {
        return jsonResponse({ error: 'Media not found.' }, 404);
      }

      const bytes = extractBinaryBytes(doc.data);
      return new Response(Buffer.from(bytes), {
        status: 200,
        headers: {
          'Content-Type': doc.mimeType || 'image/png',
          'Content-Length': String(bytes.byteLength),
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    return jsonResponse({ error: 'Media route not found.' }, 404);
  } catch (error) {
    console.error('[MongoDB Media API]', error);
    // Never echo internal error details (driver messages can leak topology,
    // collection, or index names) back to the client.
    return jsonResponse({ error: 'Media storage request failed. Please try again.' }, 500);
  }
}

export async function handleDbApiRequest(request: Request, env?: unknown): Promise<Response> {
  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const db = await getMongoDb(env);

    if (path === '/api/db/health' && request.method === 'GET') {
      await db.command({ ping: 1 });
      return jsonResponse({ ok: true, database: db.databaseName });
    }

    const authUser = await authenticateMongoRequest(request, env);
    if (!authUser) {
      return jsonResponse({ error: 'Please sign in to sync your albums, photos, and stickers.' }, 401);
    }
    const userId = authUser.id;

    const albumsCol = db.collection<StoredAlbumDoc>('albums');
    const stickersCol = db.collection<StoredStickerDoc>('custom_stickers');
    const messagesCol = db.collection<StoredMessageDoc>('album_messages');

    // Sync initial/polling snapshot
    if (path === '/api/db/sync' && request.method === 'GET') {
      const [albumRows, stickerRows] = await Promise.all([
        albumsCol.find({ memberIds: userId }).sort({ updatedAt: -1 }).toArray(),
        stickersCol.find({ userId }).sort({ createdAt: -1 }).toArray(),
      ]);

      const albumIds = albumRows.map((row) => row.id);
      const messagesByAlbum: Record<string, ChatMessage[]> = {};

      if (albumIds.length > 0) {
        const msgRows = await messagesCol
          .find({ albumId: { $in: albumIds } })
          .sort({ createdAt: 1 })
          .toArray();
        for (const row of msgRows) {
          const list = (messagesByAlbum[row.albumId] ??= []);
          list.push(row.message);
        }
      }

      return jsonResponse({
        albums: albumRows.map((row) => row.document),
        stickers: stickerRows.map((row) => row.sticker),
        messages: messagesByAlbum,
      });
    }

    // Save newly created album
    if (path === '/api/db/albums' && request.method === 'POST') {
      const body = (await request.json()) as { album?: Album };
      const album = body.album;
      if (!album || typeof album.id !== 'string') {
        return jsonResponse({ error: 'Invalid album payload.' }, 400);
      }

      const normalizedCode = (album.inviteCode || '').trim().toUpperCase();
      const existing = await albumsCol.findOne({ id: album.id });
      if (existing) {
        if (existing.memberIds.includes(userId)) {
          return jsonResponse({ album: existing.document });
        }
        return jsonResponse({ conflict: true, error: 'Album already exists.' }, 409);
      }

      const memberIds = Array.from(
        new Set([userId, ...(Array.isArray(album.members) ? album.members.map((m) => m.userId) : [])])
      );

      const safeAlbum: Album = {
        ...album,
        ownerId: userId,
        inviteCode: normalizedCode,
      };

      const record: StoredAlbumDoc = {
        id: album.id,
        inviteCode: normalizedCode,
        ownerId: userId,
        memberIds,
        updatedAt: album.updatedAt || new Date().toISOString(),
        document: safeAlbum,
      };

      try {
        await albumsCol.insertOne(record);
      } catch (error: unknown) {
        if ((error as { code?: number })?.code === 11000) {
          const raced = await albumsCol.findOne({ id: album.id });
          if (raced && raced.memberIds.includes(userId)) {
            return jsonResponse({ album: raced.document });
          }
          return jsonResponse({ conflict: true }, 409);
        }
        throw error;
      }

      return jsonResponse({ album: safeAlbum }, 201);
    }

    // Join album by invite code
    if (path === '/api/db/albums/join' && request.method === 'POST') {
      // Invite codes gate private albums, so also throttle guessing attempts.
      if (isRateLimited(request)) {
        return jsonResponse({ error: 'Too many attempts. Please wait a minute and try again.' }, 429);
      }
      const body = (await request.json()) as {
        inviteCode?: string;
        member?: { displayName?: string; email?: string; avatarUrl?: string };
      };
      const inviteCode = body.inviteCode?.trim().toUpperCase();
      if (!inviteCode) {
        return jsonResponse({ error: 'Please enter an album invite code.' }, 400);
      }

      const target = await albumsCol.findOne({ inviteCode });
      if (!target) {
        return jsonResponse(
          { error: 'Invalid or expired invite code. Please check and try again.' },
          404
        );
      }

      if (target.memberIds.includes(userId)) {
        return jsonResponse({ album: target.document });
      }

      const doc = structuredClone(target.document);
      if (doc.type === 'two-person' && doc.members.length >= 2) {
        return jsonResponse(
          { error: 'This private two-person album already has its maximum 2 members.' },
          403
        );
      }

      const now = new Date().toISOString();
      const avatarUrl =
        body.member?.avatarUrl ??
        (typeof authUser.userMetadata['avatar_url'] === 'string'
          ? authUser.userMetadata['avatar_url']
          : undefined);
      const displayName =
        body.member?.displayName?.trim() ||
        (typeof authUser.userMetadata['display_name'] === 'string'
          ? authUser.userMetadata['display_name']
          : authUser.email.split('@')[0] || 'Friend');

      if (!doc.members.some((m) => m.userId === userId)) {
        doc.members.push({
          userId,
          displayName,
          email: authUser.email,
          ...(avatarUrl ? { avatarUrl } : {}),
          role: 'editor',
          joinedAt: now,
          isOnline: true,
          color: '#2a9d8f',
        });
      }
      doc.updatedAt = now;

      const updatedMemberIds = Array.from(new Set([...target.memberIds, userId]));
      await albumsCol.updateOne(
        { id: target.id },
        {
          $set: {
            memberIds: updatedMemberIds,
            updatedAt: now,
            document: doc,
          },
        }
      );

      return jsonResponse({ album: doc });
    }

    // Patch / Delete single album
    const albumMatch = /^\/api\/db\/albums\/([^/]+)$/.exec(path);
    const rawAlbumId = albumMatch?.[1];
    if (rawAlbumId) {
      const albumId = decodeURIComponent(rawAlbumId);

      if (request.method === 'PATCH') {
        const body = (await request.json()) as { operations?: AlbumSyncOperation[] };
        const operations = Array.isArray(body.operations) ? body.operations : [];

        const existing = await albumsCol.findOne({ id: albumId, memberIds: userId });
        if (!existing) {
          return jsonResponse({ error: 'Album not found or access denied.' }, 404);
        }

        const updatedAlbum = applyAlbumOperations(existing.document, operations);
        const memberIds = Array.from(
          new Set([existing.ownerId, ...updatedAlbum.members.map((m) => m.userId)])
        );

        await albumsCol.updateOne(
          { id: existing.id },
          {
            $set: {
              document: updatedAlbum,
              inviteCode: (updatedAlbum.inviteCode || existing.inviteCode).toUpperCase(),
              updatedAt: updatedAlbum.updatedAt || new Date().toISOString(),
              memberIds,
            },
          }
        );

        return jsonResponse({ album: updatedAlbum });
      }

      if (request.method === 'DELETE') {
        const result = await albumsCol.deleteOne({ id: albumId, ownerId: userId });
        if (result.deletedCount === 0) {
          return jsonResponse({ deleted: false });
        }
        await messagesCol.deleteMany({ albumId });
        return jsonResponse({ deleted: true });
      }
    }

    // Custom stickers collection persistence
    if (path === '/api/db/stickers' && request.method === 'PUT') {
      const body = (await request.json()) as { stickers?: CustomSticker[] };
      const stickers = Array.isArray(body.stickers) ? body.stickers : null;
      if (!stickers) {
        return jsonResponse({ error: 'Invalid stickers payload.' }, 400);
      }

      const keepIds = stickers.map((s) => s.id);
      if (keepIds.length === 0) {
        await stickersCol.deleteMany({ userId });
        return jsonResponse({ stickers: [] });
      }

      await stickersCol.deleteMany({ userId, id: { $nin: keepIds } });
      await stickersCol.bulkWrite(
        stickers.map((sticker) => ({
          updateOne: {
            filter: { userId, id: sticker.id },
            update: {
              $set: {
                userId,
                id: sticker.id,
                sticker,
                createdAt: sticker.createdAt || new Date().toISOString(),
              },
            },
            upsert: true,
          },
        }))
      );

      return jsonResponse({ stickers });
    }

    // Chat messages persistence
    if (path === '/api/db/messages' && request.method === 'POST') {
      const body = (await request.json()) as { albumId?: string; message?: ChatMessage };
      const albumId = body.albumId?.trim();
      const message = body.message;
      if (!albumId || !message || typeof message.id !== 'string') {
        return jsonResponse({ error: 'Invalid chat message payload.' }, 400);
      }

      const hasAccess = await albumsCol.findOne(
        { id: albumId, memberIds: userId },
        { projection: { _id: 1 } }
      );
      if (!hasAccess) {
        return jsonResponse({ error: 'Not authorized to post to this album.' }, 403);
      }

      await messagesCol.updateOne(
        { id: message.id },
        {
          $set: {
            id: message.id,
            albumId,
            userId,
            message,
            createdAt: message.createdAt || new Date().toISOString(),
          },
        },
        { upsert: true }
      );

      return jsonResponse({ message }, 201);
    }

    return jsonResponse({ error: 'Database route not found.' }, 404);
  } catch (error) {
    console.error('[MongoDB DB API]', error);
    // Never echo internal error details back to the client.
    return jsonResponse({ error: 'Database request failed. Please try again.' }, 500);
  }
}
