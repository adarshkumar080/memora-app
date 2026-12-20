import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Db } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb.server';
import { isRateLimited } from '@/lib/rate-limit.server';
import type { UserProfile } from '@/lib/memora-store';

export interface StoredUserRecord {
  userId: string;
  email: string;
  displayName: string;
  phoneNumber?: string | undefined;
  bio?: string | undefined;
  avatarUrl?: string | undefined;
  referralCodeUsed?: string | undefined;
  passwordHash: string;
  emailConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSessionRecord {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: Date;
}

export interface AuthenticatedMongoUser {
  id: string;
  email: string;
  emailConfirmed: boolean;
  userMetadata: Record<string, unknown>;
}

const SESSION_TTL_DAYS = 30;
const SEEDED_LIFETIME_PROMO_CODE = 'FOR-U<3';

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  const salt = parts[0];
  const hexKey = parts[1];
  if (!salt || !hexKey) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const stored = Buffer.from(hexKey, 'hex');
    if (derived.length !== stored.length) return false;
    return timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export function getBearerTokenFromRequest(request: Request): string | null {
  const auth = request.headers.get('authorization');
  const match = auth?.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export async function seedDefaultPromoCodeIfNeeded(db: Db): Promise<void> {
  const promoCol = db.collection('promo_codes');
  const exists = await promoCol.findOne({ code: SEEDED_LIFETIME_PROMO_CODE }, { projection: { _id: 1 } });
  if (exists) return;

  await promoCol
    .updateOne(
      { code: SEEDED_LIFETIME_PROMO_CODE },
      {
        $setOnInsert: {
          code: SEEDED_LIFETIME_PROMO_CODE,
          plan_id: 'premium',
          free_days: null,
          max_redemptions: null,
          starts_at: new Date().toISOString(),
          expires_at: null,
          active: true,
          created_by: null,
          created_at: new Date().toISOString(),
        },
      },
      { upsert: true }
    )
    .catch(() => undefined);
}

export async function getPlanForUserMongo(
  db: Db,
  userId: string
): Promise<{ plan: 'free' | 'plus' | 'premium'; expires_at: string | null }> {
  const subsCol = db.collection<{
    id: string;
    user_id: string;
    plan_id: 'plus' | 'premium';
    status: string;
    expires_at: string | null;
  }>('subscriptions');
  const redemptionsCol = db.collection<{ subscription_id: string; code: string }>('promo_redemptions');
  const promoCol = db.collection<{ code: string; active: boolean }>('promo_codes');

  const activeSubs = await subsCol.find({ user_id: userId, status: 'active' }).toArray();
  const nowMs = Date.now();
  const validSubs: typeof activeSubs = [];

  for (const sub of activeSubs) {
    if (sub.expires_at !== null) {
      if (new Date(sub.expires_at).getTime() > nowMs) {
        validSubs.push(sub);
      }
      continue;
    }

    // Lifetime subscription: active while linked promo code remains active
    const redemption = await redemptionsCol.findOne({ subscription_id: sub.id });
    if (!redemption) {
      validSubs.push(sub);
      continue;
    }
    const promo = await promoCol.findOne({ code: redemption.code });
    if (promo?.active) {
      validSubs.push(sub);
    }
  }

  if (validSubs.length === 0) {
    return { plan: 'free', expires_at: null };
  }

  validSubs.sort((a, b) => {
    const rankA = a.plan_id === 'premium' ? 2 : 1;
    const rankB = b.plan_id === 'premium' ? 2 : 1;
    if (rankA !== rankB) return rankB - rankA;
    if (a.expires_at === null && b.expires_at !== null) return -1;
    if (b.expires_at === null && a.expires_at !== null) return 1;
    if (a.expires_at === null && b.expires_at === null) return 0;
    return new Date(b.expires_at!).getTime() - new Date(a.expires_at!).getTime();
  });

  const best = validSubs[0]!;
  const hasLifetime = validSubs.some((s) => s.plan_id === best.plan_id && s.expires_at === null);
  if (hasLifetime) {
    return { plan: best.plan_id, expires_at: null };
  }

  const maxExpiry = validSubs
    .filter((s) => s.plan_id === best.plan_id && s.expires_at !== null)
    .map((s) => s.expires_at!)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;

  return { plan: best.plan_id, expires_at: maxExpiry };
}

export async function recordVerifiedReferralMongo(
  db: Db,
  newUserId: string,
  code: string
): Promise<void> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;

  const referralCodesCol = db.collection<{ user_id: string; code: string }>('referral_codes');
  const conversionsCol = db.collection<{
    referred_user_id: string;
    referrer_user_id: string;
    referral_code: string;
    verified_at: string;
  }>('referral_conversions');
  const rewardsCol = db.collection<{
    id: string;
    referrer_user_id: string;
    conversion_user_id: string;
    coupon_code: string;
    discount_percent: number;
    expires_at: string;
    redeemed_at: string | null;
    reserved_order_id: string | null;
    reserved_until: string | null;
    created_at: string;
  }>('referral_rewards');
  const milestonesCol = db.collection<{
    id: string;
    user_id: string;
    milestone: number;
    subscription_id: string;
    created_at: string;
  }>('referral_milestone_rewards');
  const subsCol = db.collection<{
    id: string;
    user_id: string;
    plan_id: 'plus' | 'premium';
    status: string;
    amount: number;
    original_amount: number;
    currency: string;
    started_at: string;
    expires_at: string;
  }>('subscriptions');

  const alreadyRecorded = await conversionsCol.findOne(
    { referred_user_id: newUserId },
    { projection: { _id: 1 } }
  );
  if (alreadyRecorded) return;

  const codeDoc = await referralCodesCol.findOne({ code: normalized });
  if (!codeDoc || codeDoc.user_id === newUserId) return;

  const nowIso = new Date().toISOString();
  try {
    await conversionsCol.insertOne({
      referred_user_id: newUserId,
      referrer_user_id: codeDoc.user_id,
      referral_code: normalized,
      verified_at: nowIso,
    });
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 11000) return;
    throw error;
  }

  const discountPercent = Math.floor(Math.random() * 6) + 5; // 5-10%
  const expiresAt = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();
  const couponCode = `REF-${randomBytes(4).toString('hex').toUpperCase()}`;

  await rewardsCol
    .insertOne({
      id: randomUUID(),
      referrer_user_id: codeDoc.user_id,
      conversion_user_id: newUserId,
      coupon_code: couponCode,
      discount_percent: discountPercent,
      expires_at: expiresAt,
      redeemed_at: null,
      reserved_order_id: null,
      reserved_until: null,
      created_at: nowIso,
    })
    .catch(() => undefined);

  const count = await conversionsCol.countDocuments({ referrer_user_id: codeDoc.user_id });
  if (count >= 15) {
    const milestoneExists = await milestonesCol.findOne({
      user_id: codeDoc.user_id,
      milestone: 15,
    });
    if (!milestoneExists) {
      const subscriptionId = randomUUID();
      const milestoneExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      await subsCol.insertOne({
        id: subscriptionId,
        user_id: codeDoc.user_id,
        plan_id: 'premium',
        status: 'active',
        amount: 0,
        original_amount: 0,
        currency: 'INR',
        started_at: nowIso,
        expires_at: milestoneExpiry,
      });
      await milestonesCol
        .insertOne({
          id: randomUUID(),
          user_id: codeDoc.user_id,
          milestone: 15,
          subscription_id: subscriptionId,
          created_at: nowIso,
        })
        .catch(() => undefined);
    }
  }
}

export async function buildClientUserProfile(
  db: Db,
  user: StoredUserRecord
): Promise<UserProfile> {
  const [roleDocs, planInfo, studentDoc] = await Promise.all([
    db.collection<{ userId: string; role: string }>('user_roles').find({ userId: user.userId }).toArray(),
    getPlanForUserMongo(db, user.userId),
    db
      .collection<{ userId: string; status: string }>('student_verifications')
      .findOne({ userId: user.userId, status: 'approved' }),
  ]);

  const isAdmin = roleDocs.some((r) => r.role === 'admin');
  return {
    id: user.userId,
    email: user.email,
    displayName: user.displayName,
    ...(user.phoneNumber ? { phoneNumber: user.phoneNumber } : {}),
    ...(user.bio ? { bio: user.bio } : {}),
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    role: isAdmin ? 'admin' : 'user',
    plan: planInfo.plan,
    ...(planInfo.expires_at ? { planExpiresAt: planInfo.expires_at } : {}),
    isStudentVerified: Boolean(studentDoc),
  };
}

export async function authenticateMongoRequest(
  request: Request,
  env?: unknown
): Promise<AuthenticatedMongoUser | null> {
  const token = getBearerTokenFromRequest(request);
  if (!token) return null;

  const db = await getMongoDb(env);
  const tokenHash = hashToken(token);
  const session = await db
    .collection<StoredSessionRecord>('sessions')
    .findOne({ tokenHash });

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const user = await db
    .collection<StoredUserRecord>('users')
    .findOne({ userId: session.userId });
  if (!user) return null;

  return {
    id: user.userId,
    email: user.email,
    emailConfirmed: user.emailConfirmed,
    userMetadata: {
      display_name: user.displayName,
      ...(user.phoneNumber ? { phone_number: user.phoneNumber } : {}),
      ...(user.bio ? { bio: user.bio } : {}),
      ...(user.avatarUrl ? { avatar_url: user.avatarUrl } : {}),
      ...(user.referralCodeUsed ? { referral_code: user.referralCodeUsed } : {}),
    },
  };
}

async function createSessionForUser(db: Db, userId: string): Promise<string> {
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.collection<StoredSessionRecord>('sessions').insertOne({
    tokenHash,
    userId,
    createdAt: now.toISOString(),
    expiresAt,
  });

  return rawToken;
}

export async function handleAuthRequest(request: Request, env?: unknown): Promise<Response> {
  try {
    const url = new URL(request.url);

    // Throttle credential-sensitive POSTs (sign-up, sign-in, password reset).
    if (request.method === 'POST' && isRateLimited(request)) {
      return jsonResponse({ error: 'Too many attempts. Please wait a minute and try again.' }, 429);
    }

    const db = await getMongoDb(env);
    await seedDefaultPromoCodeIfNeeded(db);

    if (url.pathname === '/api/auth/session' && request.method === 'GET') {
      const token = getBearerTokenFromRequest(request);
      if (!token) return jsonResponse({ session: null });

      const tokenHash = hashToken(token);
      const session = await db.collection<StoredSessionRecord>('sessions').findOne({ tokenHash });
      if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
        return jsonResponse({ session: null });
      }

      const user = await db.collection<StoredUserRecord>('users').findOne({ userId: session.userId });
      if (!user) return jsonResponse({ session: null });

      const profile = await buildClientUserProfile(db, user);
      return jsonResponse({
        session: {
          access_token: token,
          user: profile,
        },
      });
    }

    if (url.pathname === '/api/auth/signup' && request.method === 'POST') {
      const body = (await request.json()) as {
        email?: string;
        password?: string;
        displayName?: string;
        referralCode?: string;
      };
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
      const referralCode =
        typeof body.referralCode === 'string' ? body.referralCode.trim().toUpperCase() : '';

      if (!email || !email.includes('@')) {
        return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
      }
      if (password.length < 6) {
        return jsonResponse({ error: 'Password must be at least 6 characters.' }, 400);
      }
      if (!displayName) {
        return jsonResponse({ error: 'Please enter your name.' }, 400);
      }

      const usersCol = db.collection<StoredUserRecord>('users');
      const existing = await usersCol.findOne({ email });
      if (existing) {
        return jsonResponse({ error: 'An account with this email already exists.' }, 409);
      }

      const userId = randomUUID();
      const nowIso = new Date().toISOString();
      const newUser: StoredUserRecord = {
        userId,
        email,
        displayName,
        ...(referralCode ? { referralCodeUsed: referralCode } : {}),
        passwordHash: hashPassword(password),
        emailConfirmed: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await usersCol.insertOne(newUser);
      if (referralCode) {
        await recordVerifiedReferralMongo(db, userId, referralCode);
      }

      const accessToken = await createSessionForUser(db, userId);
      const profile = await buildClientUserProfile(db, newUser);
      return jsonResponse(
        {
          session: {
            access_token: accessToken,
            user: profile,
          },
        },
        201
      );
    }

    if (url.pathname === '/api/auth/signin' && request.method === 'POST') {
      const body = (await request.json()) as { email?: string; password?: string };
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!email || !password) {
        return jsonResponse({ error: 'Please enter an email and password.' }, 400);
      }

      const user = await db.collection<StoredUserRecord>('users').findOne({ email });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return jsonResponse({ error: 'Invalid email or password.' }, 401);
      }

      const accessToken = await createSessionForUser(db, user.userId);
      const profile = await buildClientUserProfile(db, user);
      return jsonResponse({
        session: {
          access_token: accessToken,
          user: profile,
        },
      });
    }

    if (url.pathname === '/api/auth/signout' && request.method === 'POST') {
      const token = getBearerTokenFromRequest(request);
      if (token) {
        await db.collection<StoredSessionRecord>('sessions').deleteOne({ tokenHash: hashToken(token) });
      }
      return jsonResponse({ ok: true });
    }

    if (url.pathname === '/api/auth/profile' && request.method === 'PATCH') {
      const authUser = await authenticateMongoRequest(request, env);
      if (!authUser) {
        return jsonResponse({ error: 'Sign in again before updating your profile.' }, 401);
      }

      const body = (await request.json()) as {
        displayName?: string;
        phoneNumber?: string;
        bio?: string;
        avatarUrl?: string;
      };

      const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
      if (!displayName) {
        return jsonResponse({ error: 'Please enter your name.' }, 400);
      }

      const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : '';
      const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
      const avatarUrl = typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : undefined;

      const usersCol = db.collection<StoredUserRecord>('users');
      await usersCol.updateOne(
        { userId: authUser.id },
        {
          $set: {
            displayName,
            phoneNumber,
            bio,
            ...(avatarUrl !== undefined ? { avatarUrl } : {}),
            updatedAt: new Date().toISOString(),
          },
        }
      );

      const updated = await usersCol.findOne({ userId: authUser.id });
      if (!updated) {
        return jsonResponse({ error: 'Account not found.' }, 404);
      }
      const profile = await buildClientUserProfile(db, updated);
      return jsonResponse({ user: profile });
    }

    if (url.pathname === '/api/auth/forgot-password' && request.method === 'POST') {
      const body = (await request.json()) as { email?: string };
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!email) {
        return jsonResponse({ error: 'Please enter your email address.' }, 400);
      }
      return jsonResponse({
        ok: true,
        message: 'If an account matches this email, recovery instructions have been registered.',
      });
    }

    return jsonResponse({ error: 'Auth route not found.' }, 404);
  } catch (error) {
    console.error('[MongoDB Auth API]', error);
    // Never echo internal error details back to the client.
    return jsonResponse({ error: 'Authentication request failed. Please try again.' }, 500);
  }
}
