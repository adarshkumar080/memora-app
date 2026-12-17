// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { diffAlbumOperations } from '@/lib/album-sync-operations';
import { handleAuthRequest } from '@/lib/mongo-auth.server';
import { handleDbApiRequest, handleMediaApiRequest } from '@/lib/memora-db-api.server';
import { getMongoDb } from '@/lib/mongodb.server';
import type { Album, ChatMessage, CustomSticker } from '@/lib/memora-store';

function loadEnvUriIfNeeded() {
  if (process.env['MONGODB_URI']) return;
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = /^\s*MONGODB_URI\s*=\s*(.+?)\s*$/.exec(line);
    if (match?.[1]) {
      process.env['MONGODB_URI'] = match[1].replace(/^['"]|['"]$/g, '');
      break;
    }
  }
}

const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('MongoDB persistence for auth, albums, photos, stickers, and chat', () => {
  const testRunId = `test_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const ownerEmail = `owner_${testRunId}@example.com`;
  const partnerEmail = `partner_${testRunId}@example.com`;
  const albumId = `alb_${testRunId}`;
  const inviteCode = `MEM-${testRunId.slice(-5).toUpperCase()}`;
  const createdUserIds: string[] = [];
  const uploadedMediaIds: string[] = [];

  beforeAll(() => {
    loadEnvUriIfNeeded();
  });

  afterAll(async () => {
    if (!process.env['MONGODB_URI']) return;
    const db = await getMongoDb();
    await Promise.all([
      db.collection('albums').deleteMany({ id: albumId }),
      db.collection('album_messages').deleteMany({ albumId }),
      ...(createdUserIds.length > 0
        ? [
            db.collection('users').deleteMany({ userId: { $in: createdUserIds } }),
            db.collection('sessions').deleteMany({ userId: { $in: createdUserIds } }),
            db.collection('custom_stickers').deleteMany({ userId: { $in: createdUserIds } }),
          ]
        : []),
      ...(uploadedMediaIds.length > 0
        ? [db.collection<{ _id: string }>('media').deleteMany({ _id: { $in: uploadedMediaIds } })]
        : []),
    ]);
  });

  it('persists signup, photos, albums, custom stickers, chat, and invite join in MongoDB', async () => {
    // 1. Sign up owner & partner in MongoDB
    const signupOwnerRes = await handleAuthRequest(
      new Request('http://localhost/api/auth/signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: ownerEmail,
          password: 'password123',
          displayName: 'Test Owner',
        }),
      })
    );
    expect(signupOwnerRes.status).toBe(201);
    const ownerAuth = (await signupOwnerRes.json()) as {
      session: { access_token: string; user: { id: string } };
    };
    const ownerId = ownerAuth.session.user.id;
    const ownerToken = ownerAuth.session.access_token;
    createdUserIds.push(ownerId);

    const signupPartnerRes = await handleAuthRequest(
      new Request('http://localhost/api/auth/signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: partnerEmail,
          password: 'password123',
          displayName: 'Test Partner',
        }),
      })
    );
    expect(signupPartnerRes.status).toBe(201);
    const partnerAuth = (await signupPartnerRes.json()) as {
      session: { access_token: string; user: { id: string } };
    };
    createdUserIds.push(partnerAuth.session.user.id);

    // 2. Upload photo binary & retrieve it from /api/media/:id
    const mediaRes = await handleMediaApiRequest(
      new Request('http://localhost/api/media', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ dataUrl: TINY_PNG_DATA_URL, ownerId }),
      })
    );
    expect([200, 201]).toContain(mediaRes.status);
    const mediaPayload = (await mediaRes.json()) as { id: string; url: string };
    expect(mediaPayload.url).toBe(`/api/media/${mediaPayload.id}`);
    uploadedMediaIds.push(mediaPayload.id);

    const fetchMediaRes = await handleMediaApiRequest(
      new Request(`http://localhost${mediaPayload.url}`, { method: 'GET' })
    );
    expect(fetchMediaRes.status).toBe(200);
    expect(fetchMediaRes.headers.get('content-type')).toBe('image/png');
    expect((await fetchMediaRes.arrayBuffer()).byteLength).toBeGreaterThan(20);

    // 3. Save album with uploaded photo element
    const now = new Date().toISOString();
    const initialAlbum: Album = {
      id: albumId,
      title: 'Initial Scrapbook',
      ownerId,
      type: 'two-person',
      theme: 'minimal',
      coverColor: '#f5f0e8',
      inviteCode,
      createdAt: now,
      updatedAt: now,
      members: [
        {
          userId: ownerId,
          displayName: 'Test Owner',
          email: ownerEmail,
          role: 'owner',
          joinedAt: now,
          isOnline: true,
        },
      ],
      pages: [
        {
          id: `pg_${testRunId}_1`,
          albumId,
          position: 0,
          title: 'First Page',
          background: 'paper-cream',
          elements: [
            {
              id: `el_${testRunId}_photo`,
              pageId: `pg_${testRunId}_1`,
              albumId,
              kind: 'photo',
              content: mediaPayload.url,
              x: 10,
              y: 10,
              w: 40,
              h: 40,
              rotation: 0,
              z: 1,
              createdBy: ownerId,
              updatedAt: now,
            },
          ],
          createdAt: now,
        },
      ],
    };

    const createRes = await handleDbApiRequest(
      new Request('http://localhost/api/db/albums', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ album: initialAlbum }),
      })
    );
    expect(createRes.status).toBe(201);

    // 4. Patch album title using diffAlbumOperations
    const modifiedAlbum: Album = {
      ...initialAlbum,
      title: 'Saved MongoDB Scrapbook',
      updatedAt: new Date(Date.now() + 1000).toISOString(),
    };
    const operations = diffAlbumOperations(initialAlbum, modifiedAlbum);
    const patchRes = await handleDbApiRequest(
      new Request(`http://localhost/api/db/albums/${albumId}`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ operations }),
      })
    );
    expect(patchRes.status).toBe(200);

    // 5. Save custom sticker in MongoDB
    const customSticker: CustomSticker = {
      id: `cstk_${testRunId}`,
      label: 'Test Cutout',
      kind: 'image',
      content: mediaPayload.url,
      createdAt: now,
    };
    const stickerRes = await handleDbApiRequest(
      new Request('http://localhost/api/db/stickers', {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ stickers: [customSticker] }),
      })
    );
    expect(stickerRes.status).toBe(200);

    // 6. Save chat message
    const chatMessage: ChatMessage = {
      id: `msg_${testRunId}`,
      albumId,
      userId: ownerId,
      userName: 'Test Owner',
      userColor: '#e07a5f',
      body: 'Saved to MongoDB!',
      createdAt: now,
    };
    const msgRes = await handleDbApiRequest(
      new Request('http://localhost/api/db/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ albumId, message: chatMessage }),
      })
    );
    expect(msgRes.status).toBe(201);

    // 7. Re-sign-in owner and read full sync snapshot
    const signInRes = await handleAuthRequest(
      new Request('http://localhost/api/auth/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: ownerEmail, password: 'password123' }),
      })
    );
    expect(signInRes.status).toBe(200);
    const freshSession = (await signInRes.json()) as {
      session: { access_token: string };
    };

    const syncRes = await handleDbApiRequest(
      new Request('http://localhost/api/db/sync', {
        method: 'GET',
        headers: { authorization: `Bearer ${freshSession.session.access_token}` },
      })
    );
    expect(syncRes.status).toBe(200);
    const snapshot = (await syncRes.json()) as {
      albums: Album[];
      stickers: CustomSticker[];
      messages: Record<string, ChatMessage[]>;
    };

    expect(snapshot.albums).toHaveLength(1);
    expect(snapshot.albums[0]?.title).toBe('Saved MongoDB Scrapbook');
    expect(snapshot.albums[0]?.pages[0]?.elements[0]?.content).toBe(mediaPayload.url);
    expect(snapshot.stickers).toHaveLength(1);
    expect(snapshot.stickers[0]?.content).toBe(mediaPayload.url);
    expect(snapshot.messages[albumId]?.[0]?.body).toBe('Saved to MongoDB!');

    // 8. Partner joins via inviteCode
    const joinRes = await handleDbApiRequest(
      new Request('http://localhost/api/db/albums/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${partnerAuth.session.access_token}`,
        },
        body: JSON.stringify({
          inviteCode,
          member: { displayName: 'Test Partner', email: partnerEmail },
        }),
      })
    );
    expect(joinRes.status).toBe(200);
    const joinPayload = (await joinRes.json()) as { album: Album };
    expect(joinPayload.album.members).toHaveLength(2);
  }, 20000);
});
