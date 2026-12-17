import { randomUUID } from 'node:crypto';
import type { Db } from 'mongodb';
import {
  authenticateMongoRequest,
  getPlanForUserMongo,
  recordVerifiedReferralMongo,
  seedDefaultPromoCodeIfNeeded,
  type AuthenticatedMongoUser,
} from '@/lib/mongo-auth.server';
import { getMongoDb } from '@/lib/mongodb.server';

type RuntimeEnv = Record<string, unknown>;
type ApiFailure = Error & { status: number };

const PLAN_PRICES = { plus: 149, premium: 249 } as const;
const CODE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function failure(status: number, message: string): ApiFailure {
  return Object.assign(new Error(message), { status });
}

function envValue(env: unknown, key: string): string | undefined {
  if (env && typeof env === 'object') {
    const value = (env as RuntimeEnv)[key];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  const value = process.env[key];
  return value && value.length > 0 ? value : undefined;
}

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await request.json();
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  } catch {
    throw failure(400, 'Request body must be valid JSON.');
  }
  throw failure(400, 'Request body must be a JSON object.');
}

async function requireConfirmedUser(
  request: Request,
  env: unknown
): Promise<AuthenticatedMongoUser> {
  const user = await authenticateMongoRequest(request, env);
  if (!user) throw failure(401, 'Please sign in to continue.');
  if (!user.emailConfirmed) {
    throw failure(403, 'Please verify your email address before using referrals or billing.');
  }
  return user;
}

function randomCode(length: number): string {
  const values = new Uint8Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => CODE_CHARACTERS[value % CODE_CHARACTERS.length]).join('');
}

async function hmacSha256Hex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join(
    ''
  );
}

function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

async function createOrReadReferralCode(db: Db, userId: string): Promise<string> {
  const col = db.collection<{ user_id: string; code: string; created_at: string }>('referral_codes');
  const existing = await col.findOne({ user_id: userId });
  if (existing?.code) return existing.code;

  const code = `MEM${randomCode(8)}`;
  try {
    await col.insertOne({ user_id: userId, code, created_at: new Date().toISOString() });
    return code;
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 11000) {
      const raced = await col.findOne({ user_id: userId });
      if (raced?.code) return raced.code;
    }
    console.error('Unable to create referral code:', error);
    throw failure(503, 'Unable to create a referral link right now.');
  }
}

async function getReferralDetails(
  db: Db,
  user: AuthenticatedMongoUser
): Promise<Response> {
  const code = await createOrReadReferralCode(db, user.id);
  const appliedCode = user.userMetadata['referral_code'];
  if (typeof appliedCode === 'string' && appliedCode.trim()) {
    await recordVerifiedReferralMongo(db, user.id, appliedCode);
  }

  const [conversions, rewards, milestones, planDetails] = await Promise.all([
    db
      .collection<{ referred_user_id: string; referrer_user_id: string }>('referral_conversions')
      .find({ referrer_user_id: user.id })
      .toArray(),
    db
      .collection<{
        id: string;
        coupon_code: string;
        discount_percent: number;
        expires_at: string;
        redeemed_at: string | null;
        created_at: string;
      }>('referral_rewards')
      .find({ referrer_user_id: user.id })
      .sort({ created_at: -1 })
      .toArray(),
    db
      .collection<{ user_id: string; milestone: number }>('referral_milestone_rewards')
      .find({ user_id: user.id })
      .toArray(),
    getPlanForUserMongo(db, user.id),
  ]);

  return jsonResponse({
    code,
    referralCount: conversions.length,
    milestoneClaimed: milestones.some((item) => item.milestone === 15),
    rewards: rewards.map((r) => ({
      id: r.id,
      coupon_code: r.coupon_code,
      discount_percent: r.discount_percent,
      expires_at: r.expires_at,
      redeemed_at: r.redeemed_at,
      created_at: r.created_at,
    })),
    plan: planDetails.plan,
    planExpiresAt: planDetails.expires_at,
  });
}

async function activatePaymentMongo(
  db: Db,
  params: { orderId: string; paymentId: string; method: string | null }
): Promise<string | null> {
  const paymentsCol = db.collection<{
    id: string;
    user_id: string;
    plan_id: 'plus' | 'premium';
    razorpay_order_id: string;
    razorpay_payment_id?: string | null;
    method?: string | null;
    status: string;
    amount: number;
    original_amount: number;
    currency: string;
    referral_reward_id: string | null;
    subscription_id?: string | null;
  }>('payments');

  const payment = await paymentsCol.findOne({ razorpay_order_id: params.orderId });
  if (!payment) return null;

  if (payment.status === 'captured' && payment.subscription_id) {
    return payment.subscription_id;
  }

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

  const existingActiveSubs = await subsCol
    .find({ user_id: payment.user_id, plan_id: payment.plan_id, status: 'active' })
    .toArray();

  const nowMs = Date.now();
  const maxActiveExpiry = existingActiveSubs
    .filter((s) => s.expires_at && new Date(s.expires_at).getTime() > nowMs)
    .map((s) => new Date(s.expires_at).getTime())
    .sort((a, b) => b - a)[0];

  const startMs = maxActiveExpiry ?? nowMs;
  const startedAt = new Date(startMs).toISOString();
  const expiresAt = new Date(startMs + 30 * 24 * 60 * 60 * 1000).toISOString();
  const subscriptionId = randomUUID();

  await subsCol.insertOne({
    id: subscriptionId,
    user_id: payment.user_id,
    plan_id: payment.plan_id,
    status: 'active',
    amount: payment.amount,
    original_amount: payment.original_amount,
    currency: payment.currency || 'INR',
    started_at: startedAt,
    expires_at: expiresAt,
  });

  await paymentsCol.updateOne(
    { razorpay_order_id: params.orderId },
    {
      $set: {
        status: 'captured',
        razorpay_payment_id: params.paymentId,
        method: params.method,
        subscription_id: subscriptionId,
        captured_at: new Date().toISOString(),
      },
    }
  );

  if (payment.referral_reward_id) {
    await db.collection('referral_rewards').updateOne(
      { id: payment.referral_reward_id },
      {
        $set: {
          redeemed_at: new Date().toISOString(),
          reserved_until: null,
        },
      }
    );
  }

  return subscriptionId;
}

async function createRazorpayOrder(
  db: Db,
  user: AuthenticatedMongoUser,
  body: Record<string, unknown>,
  env: unknown
): Promise<Response> {
  const plan = body['plan'];
  if (plan !== 'plus' && plan !== 'premium') {
    throw failure(400, 'Choose a valid subscription plan.');
  }

  const keyId = envValue(env, 'RAZORPAY_KEY_ID');
  const keySecret = envValue(env, 'RAZORPAY_KEY_SECRET');
  if (!keyId || !keySecret) {
    throw failure(503, 'Razorpay is not configured for this deployment.');
  }

  const basePrice = PLAN_PRICES[plan];
  const coupon =
    typeof body['couponCode'] === 'string' ? body['couponCode'].trim().toUpperCase() : '';
  let finalPrice: number = basePrice;
  let referralRewardId: string | null = null;
  let referralRewardCode: string | null = null;
  let studentDiscount = false;

  if (coupon === 'STUDENT50') {
    const verifiedStudent = await db
      .collection('student_verifications')
      .findOne({ user_id: user.id, status: 'approved' });
    if (!verifiedStudent) {
      throw failure(
        400,
        'The student discount is available only after your student verification is approved.'
      );
    }
    finalPrice = Math.round(basePrice * 0.5);
    studentDiscount = true;
  } else if (coupon) {
    const reward = await db
      .collection<{
        id: string;
        discount_percent: number;
        expires_at: string;
        reserved_until: string | null;
        redeemed_at: string | null;
      }>('referral_rewards')
      .findOne({ referrer_user_id: user.id, coupon_code: coupon, redeemed_at: null });

    if (!reward || new Date(reward.expires_at).getTime() <= Date.now()) {
      throw failure(400, 'This referral discount code is invalid, expired, or already used.');
    }
    if (reward.reserved_until && new Date(reward.reserved_until).getTime() > Date.now()) {
      throw failure(409, 'This referral discount is already being used in another checkout.');
    }
    referralRewardCode = coupon;
    finalPrice = Math.max(1, Math.round((basePrice * (100 - reward.discount_percent)) / 100));
  }

  const razorpayOrderResponse = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      amount: finalPrice * 100,
      currency: 'INR',
      receipt: `memora_${randomUUID()}`,
      expire_by: Math.floor(Date.now() / 1000) + 60 * 60,
      notes: { user_id: user.id, plan_id: plan },
    }),
  });

  if (!razorpayOrderResponse.ok) {
    const detail = await razorpayOrderResponse.text();
    console.error(`Razorpay order creation failed (${razorpayOrderResponse.status}): ${detail}`);
    throw failure(502, 'Razorpay could not create the payment order. Please try again.');
  }

  const order = (await razorpayOrderResponse.json()) as { id?: unknown; amount?: unknown };
  if (typeof order.id !== 'string' || typeof order.amount !== 'number') {
    throw failure(502, 'Razorpay returned an invalid payment order.');
  }

  if (referralRewardCode) {
    const nowIso = new Date().toISOString();
    const reserveUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const reserved = await db.collection<{ id: string }>('referral_rewards').findOneAndUpdate(
      {
        referrer_user_id: user.id,
        coupon_code: referralRewardCode,
        redeemed_at: null,
        expires_at: { $gt: nowIso },
        $or: [{ reserved_until: null }, { reserved_until: { $lte: nowIso } }],
      },
      {
        $set: {
          reserved_order_id: order.id,
          reserved_until: reserveUntil,
        },
      },
      { returnDocument: 'after' }
    );
    if (!reserved?.id) {
      throw failure(409, 'This referral discount is no longer available. Please retry checkout.');
    }
    referralRewardId = reserved.id;
  }

  await db.collection('payments').insertOne({
    id: randomUUID(),
    user_id: user.id,
    plan_id: plan,
    razorpay_order_id: order.id,
    amount: finalPrice,
    original_amount: basePrice,
    currency: 'INR',
    referral_reward_id: referralRewardId,
    student_discount: studentDiscount,
    status: 'created',
    created_at: new Date().toISOString(),
  });

  return jsonResponse({
    keyId,
    orderId: order.id,
    amount: order.amount,
    currency: 'INR',
    plan,
    originalPrice: basePrice,
    finalPrice,
  });
}

async function verifyRazorpayPayment(
  db: Db,
  user: AuthenticatedMongoUser,
  body: Record<string, unknown>,
  env: unknown
): Promise<Response> {
  const orderId = body['orderId'];
  const paymentId = body['paymentId'];
  const signature = body['signature'];
  const method = typeof body['method'] === 'string' ? body['method'] : null;

  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string'
  ) {
    throw failure(400, 'Payment verification details are incomplete.');
  }

  const keyId = envValue(env, 'RAZORPAY_KEY_ID');
  const keySecret = envValue(env, 'RAZORPAY_KEY_SECRET');
  if (!keyId || !keySecret) {
    throw failure(503, 'Razorpay is not configured for this deployment.');
  }

  const payment = await db
    .collection<{ user_id: string; razorpay_order_id: string; amount: number }>('payments')
    .findOne({ user_id: user.id, razorpay_order_id: orderId });
  if (!payment) throw failure(404, 'Payment order was not found for this account.');

  const expectedSignature = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
  if (!safeEqual(expectedSignature, signature)) {
    throw failure(400, 'Razorpay payment signature could not be verified.');
  }

  const capturedResponse = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
    }
  );
  if (!capturedResponse.ok) {
    const detail = await capturedResponse.text();
    console.error(`Razorpay payment lookup failed (${capturedResponse.status}): ${detail}`);
    throw failure(502, 'Unable to confirm payment status with Razorpay.');
  }

  const captured = (await capturedResponse.json()) as {
    order_id?: unknown;
    amount?: unknown;
    currency?: unknown;
    status?: unknown;
    method?: unknown;
  };
  if (
    captured.order_id !== orderId ||
    captured.amount !== payment.amount * 100 ||
    captured.currency !== 'INR' ||
    captured.status !== 'captured'
  ) {
    throw failure(400, 'Razorpay has not confirmed this payment as captured.');
  }

  const subscriptionId = await activatePaymentMongo(db, {
    orderId,
    paymentId,
    method: method ?? (typeof captured.method === 'string' ? captured.method : null),
  });
  if (!subscriptionId) {
    throw failure(503, 'Payment was captured, but plan activation could not be confirmed.');
  }

  const subscription = await db
    .collection<{ id: string; user_id: string; plan_id: 'plus' | 'premium'; expires_at: string }>(
      'subscriptions'
    )
    .findOne({ id: subscriptionId, user_id: user.id });

  if (!subscription) {
    throw failure(503, 'Payment was captured, but plan activation could not be confirmed.');
  }

  return jsonResponse({ plan: subscription.plan_id, expiresAt: subscription.expires_at });
}

async function redeemPromoCode(
  db: Db,
  user: AuthenticatedMongoUser,
  body: Record<string, unknown>
): Promise<Response> {
  if (typeof body['code'] !== 'string' || body['code'].trim().length === 0) {
    throw failure(400, 'Enter a promo code.');
  }

  const normalizedCode = body['code'].trim().toUpperCase();
  const promoCol = db.collection<{
    code: string;
    plan_id: 'plus' | 'premium';
    free_days: number | null;
    max_redemptions: number | null;
    starts_at: string;
    expires_at: string | null;
    active: boolean;
  }>('promo_codes');

  const promo = await promoCol.findOne({ code: normalizedCode });
  const nowMs = Date.now();
  if (
    !promo ||
    !promo.active ||
    new Date(promo.starts_at).getTime() > nowMs ||
    (promo.expires_at !== null && new Date(promo.expires_at).getTime() <= nowMs)
  ) {
    throw failure(400, 'Promo code is invalid or expired.');
  }

  const redemptionsCol = db.collection<{
    id: string;
    code: string;
    user_id: string;
    subscription_id: string;
    redeemed_at: string;
  }>('promo_redemptions');

  const alreadyRedeemed = await redemptionsCol.findOne({ code: promo.code, user_id: user.id });
  if (alreadyRedeemed) {
    throw failure(409, 'Promo code has already been used by this account.');
  }

  if (promo.max_redemptions !== null) {
    const count = await redemptionsCol.countDocuments({ code: promo.code });
    if (count >= promo.max_redemptions) {
      throw failure(409, 'Promo code redemption limit reached.');
    }
  }

  const subsCol = db.collection<{
    id: string;
    user_id: string;
    plan_id: 'plus' | 'premium';
    status: string;
    amount: number;
    original_amount: number;
    currency: string;
    started_at: string;
    expires_at: string | null;
  }>('subscriptions');

  const activeSubs = await subsCol
    .find({ user_id: user.id, plan_id: promo.plan_id, status: 'active' })
    .toArray();

  const maxExistingMs = activeSubs
    .filter((s) => s.expires_at !== null && new Date(s.expires_at).getTime() > nowMs)
    .map((s) => new Date(s.expires_at!).getTime())
    .sort((a, b) => b - a)[0];

  const startMs = maxExistingMs ?? nowMs;
  const startAt = new Date(startMs).toISOString();
  const endAt =
    promo.free_days === null
      ? null
      : new Date(startMs + promo.free_days * 24 * 60 * 60 * 1000).toISOString();
  const subscriptionId = randomUUID();

  await subsCol.insertOne({
    id: subscriptionId,
    user_id: user.id,
    plan_id: promo.plan_id,
    status: 'active',
    amount: 0,
    original_amount: 0,
    currency: 'INR',
    started_at: startAt,
    expires_at: endAt,
  });

  await redemptionsCol.insertOne({
    id: randomUUID(),
    code: promo.code,
    user_id: user.id,
    subscription_id: subscriptionId,
    redeemed_at: new Date().toISOString(),
  });

  return jsonResponse({ plan: promo.plan_id, expiresAt: endAt });
}

async function requireAdmin(db: Db, user: AuthenticatedMongoUser): Promise<void> {
  const roleDoc = await db
    .collection<{ userId: string; role: string }>('user_roles')
    .findOne({ userId: user.id, role: 'admin' });
  if (!roleDoc) throw failure(403, 'Administrator access is required.');
}

async function adminPromoCodes(
  db: Db,
  request: Request,
  user: AuthenticatedMongoUser
): Promise<Response> {
  await requireAdmin(db, user);

  const promoCol = db.collection<{
    code: string;
    plan_id: 'plus' | 'premium';
    free_days: number | null;
    max_redemptions: number | null;
    starts_at: string;
    expires_at: string | null;
    active: boolean;
    created_by: string | null;
    created_at: string;
  }>('promo_codes');

  if (request.method === 'GET') {
    const codes = await promoCol.find({}).sort({ created_at: -1 }).toArray();
    return jsonResponse({
      codes: codes.map((c) => ({
        code: c.code,
        plan_id: c.plan_id,
        free_days: c.free_days,
        max_redemptions: c.max_redemptions,
        starts_at: c.starts_at,
        expires_at: c.expires_at,
        active: c.active,
        created_at: c.created_at,
      })),
    });
  }

  const body = await readJson(request);
  if (request.method === 'PATCH') {
    const code = typeof body['code'] === 'string' ? body['code'].trim().toUpperCase() : '';
    const active = body['active'];
    if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) {
      throw failure(400, 'Code must be 4–32 letters, numbers, underscores, dashes, or <.');
    }
    if (typeof active !== 'boolean') {
      throw failure(400, 'Choose whether this code should be active.');
    }
    const updated = await promoCol.findOneAndUpdate(
      { code },
      { $set: { active } },
      { returnDocument: 'after' }
    );
    if (!updated) throw failure(404, 'Subscription code was not found.');
    return jsonResponse({ code: updated.code, active: updated.active });
  }

  const code = typeof body['code'] === 'string' ? body['code'].trim().toUpperCase() : '';
  const plan = body['plan'];
  const freeDays = body['freeDays'];
  const maxRedemptions = body['maxRedemptions'];
  const expiresAt = body['expiresAt'];

  if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) {
    throw failure(400, 'Code must be 4–32 letters, numbers, underscores, dashes, or <.');
  }
  if (plan !== 'plus' && plan !== 'premium') {
    throw failure(400, 'Choose a valid subscription plan.');
  }
  if (
    freeDays !== null &&
    (typeof freeDays !== 'number' || !Number.isInteger(freeDays) || freeDays < 1 || freeDays > 365)
  ) {
    throw failure(400, 'Free duration must be from 1 to 365 days.');
  }
  if (
    maxRedemptions !== null &&
    (typeof maxRedemptions !== 'number' ||
      !Number.isInteger(maxRedemptions) ||
      maxRedemptions < 1 ||
      maxRedemptions > 10000)
  ) {
    throw failure(400, 'Redemption limit must be from 1 to 10,000.');
  }

  let expiry: string | null = null;
  if (typeof expiresAt === 'string' && expiresAt) {
    const parsedDate = new Date(expiresAt);
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      throw failure(400, 'Expiry must be a valid future date.');
    }
    expiry = parsedDate.toISOString();
  } else if (expiresAt !== null && expiresAt !== undefined && expiresAt !== '') {
    throw failure(400, 'Expiry must be a valid date or left blank.');
  }

  const nowIso = new Date().toISOString();
  try {
    await promoCol.insertOne({
      code,
      plan_id: plan,
      free_days: freeDays as number | null,
      max_redemptions: maxRedemptions as number | null,
      starts_at: nowIso,
      expires_at: expiry,
      active: true,
      created_by: user.id,
      created_at: nowIso,
    });
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 11000) {
      throw failure(409, 'This subscription code already exists.');
    }
    throw error;
  }

  return jsonResponse({ code }, 201);
}

async function handleWebhook(db: Db, request: Request, env: unknown): Promise<Response> {
  const webhookSecret = envValue(env, 'RAZORPAY_WEBHOOK_SECRET');
  if (!webhookSecret) throw failure(503, 'Razorpay webhook is not configured.');
  const signature = request.headers.get('x-razorpay-signature');
  if (!signature) throw failure(400, 'Razorpay webhook signature is missing.');

  const rawBody = await request.text();
  const expected = await hmacSha256Hex(webhookSecret, rawBody);
  if (!safeEqual(expected, signature)) {
    throw failure(400, 'Razorpay webhook signature is invalid.');
  }

  let payload: {
    event?: unknown;
    id?: unknown;
    payload?: {
      payment?: {
        entity?: { id?: unknown; order_id?: unknown; method?: unknown; status?: unknown };
      };
    };
  };
  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    throw failure(400, 'Razorpay webhook body is not valid JSON.');
  }

  const event = typeof payload.event === 'string' ? payload.event : '';
  const payment = payload.payload?.payment?.entity;
  if (event !== 'payment.captured' || !payment || payment.status !== 'captured') {
    return jsonResponse({ received: true });
  }
  if (typeof payment.id !== 'string' || typeof payment.order_id !== 'string') {
    throw failure(400, 'Razorpay webhook payment details are incomplete.');
  }

  await activatePaymentMongo(db, {
    orderId: payment.order_id,
    paymentId: payment.id,
    method: typeof payment.method === 'string' ? payment.method : null,
  });

  const eventId = typeof payload.id === 'string' ? payload.id : `${event}_${payment.id}`;
  await db
    .collection('webhook_events')
    .updateOne(
      { id: eventId },
      { $setOnInsert: { id: eventId, event, received_at: new Date().toISOString() } },
      { upsert: true }
    );

  return jsonResponse({ received: true });
}

export async function handleCommerceRequest(request: Request, env?: unknown): Promise<Response> {
  try {
    const { pathname } = new URL(request.url);
    const db = await getMongoDb(env);
    await seedDefaultPromoCodeIfNeeded(db);

    if (pathname === '/api/razorpay/webhook' && request.method === 'POST') {
      return await handleWebhook(db, request, env);
    }

    if (pathname === '/api/referrals/me' && request.method === 'GET') {
      const user = await requireConfirmedUser(request, env);
      return await getReferralDetails(db, user);
    }

    if (pathname === '/api/billing/orders' && request.method === 'POST') {
      const user = await requireConfirmedUser(request, env);
      return await createRazorpayOrder(db, user, await readJson(request), env);
    }

    if (pathname === '/api/billing/verify' && request.method === 'POST') {
      const user = await requireConfirmedUser(request, env);
      return await verifyRazorpayPayment(db, user, await readJson(request), env);
    }

    if (pathname === '/api/promo/redeem' && request.method === 'POST') {
      const user = await requireConfirmedUser(request, env);
      return await redeemPromoCode(db, user, await readJson(request));
    }

    if (
      pathname === '/api/admin/promo-codes' &&
      (request.method === 'GET' || request.method === 'POST' || request.method === 'PATCH')
    ) {
      const user = await requireConfirmedUser(request, env);
      return await adminPromoCodes(db, request, user);
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  } catch (error) {
    if (error && typeof error === 'object' && 'status' in error) {
      const apiError = error as ApiFailure;
      return jsonResponse({ error: apiError.message }, apiError.status);
    }
    console.error('Commerce API error:', error);
    return jsonResponse({ error: 'The request could not be completed. Please try again.' }, 500);
  }
}
