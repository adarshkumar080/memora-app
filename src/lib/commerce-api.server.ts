type RuntimeEnv = Record<string, unknown>;

type AuthenticatedUser = {
  id: string;
  email: string;
  emailConfirmed: boolean;
  userMetadata: Record<string, unknown>;
};

type PaymentRecord = {
  id: string;
  user_id: string;
  plan_id: "plus" | "premium";
  amount: number;
  original_amount: number;
  referral_reward_id: string | null;
  student_discount: boolean;
};

type ApiFailure = Error & { status: number };

const PLAN_PRICES = { plus: 149, premium: 249 } as const;
const CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function failure(status: number, message: string): ApiFailure {
  return Object.assign(new Error(message), { status });
}

function envValue(env: unknown, key: string): string | undefined {
  if (env && typeof env === "object") {
    const value = (env as RuntimeEnv)[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  const value = process.env[key];
  return value && value.length > 0 ? value : undefined;
}

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function getConfig(env: unknown) {
  const supabaseUrl = envValue(env, "SUPABASE_URL") ?? envValue(env, "VITE_SUPABASE_URL");
  const serviceKey = envValue(env, "SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    throw failure(503, "Billing and referral services are not configured.");
  }
  return { supabaseUrl: supabaseUrl.replace(/\/$/, ""), serviceKey };
}

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await request.json();
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  } catch {
    throw failure(400, "Request body must be valid JSON.");
  }
  throw failure(400, "Request body must be a JSON object.");
}

function getBearerToken(request: Request): string {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) throw failure(401, "Please sign in to continue.");
  return match[1];
}

async function serviceRequest(
  env: unknown,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const { supabaseUrl, serviceKey } = getConfig(env);
  const headers = new Headers(init.headers);
  headers.set("apikey", serviceKey);
  if (isNewSupabaseApiKey(serviceKey)) {
    headers.delete("authorization");
  } else {
    headers.set("authorization", `Bearer ${serviceKey}`);
  }
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  return fetch(`${supabaseUrl}${path}`, { ...init, headers });
}

async function serviceJson<T>(env: unknown, path: string, init: RequestInit = {}): Promise<T> {
  const response = await serviceRequest(env, path, init);
  if (!response.ok) {
    const detail = await response.text();
    console.error(`Supabase request failed (${response.status}): ${detail}`);
    throw failure(
      response.status >= 500 ? 503 : 400,
      "The requested account operation could not be completed.",
    );
  }
  const body = await response.text();
  if (!body) return undefined as T;
  try {
    return JSON.parse(body) as T;
  } catch {
    throw failure(502, "Supabase returned an invalid response.");
  }
}

async function authenticateUser(request: Request, env: unknown): Promise<AuthenticatedUser> {
  const token = getBearerToken(request);
  const { supabaseUrl, serviceKey } = getConfig(env);
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: serviceKey, authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw failure(401, "Your sign-in session is invalid or expired.");

  const user = (await response.json()) as {
    id?: unknown;
    email?: unknown;
    email_confirmed_at?: unknown;
    confirmed_at?: unknown;
    user_metadata?: unknown;
  };
  if (typeof user.id !== "string" || typeof user.email !== "string") {
    throw failure(401, "Your sign-in session is invalid.");
  }
  const metadata =
    user.user_metadata && typeof user.user_metadata === "object"
      ? (user.user_metadata as Record<string, unknown>)
      : {};
  return {
    id: user.id,
    email: user.email,
    emailConfirmed: Boolean(user.email_confirmed_at || user.confirmed_at),
    userMetadata: metadata,
  };
}

async function requireConfirmedUser(request: Request, env: unknown): Promise<AuthenticatedUser> {
  const user = await authenticateUser(request, env);
  if (!user.emailConfirmed) {
    throw failure(403, "Please verify your email address before using referrals or billing.");
  }
  return user;
}

function randomCode(length: number): string {
  const values = new Uint8Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => CODE_CHARACTERS[value % CODE_CHARACTERS.length]).join("");
}

async function hmacSha256Hex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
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

async function createOrReadReferralCode(userId: string, env: unknown): Promise<string> {
  const rows = await serviceJson<Array<{ code: string }>>(
    env,
    `/rest/v1/referral_codes?user_id=eq.${encodeURIComponent(userId)}&select=code&limit=1`,
  );
  if (rows[0]?.code) return rows[0].code;

  const code = `MEM${randomCode(8)}`;
  const response = await serviceRequest(env, "/rest/v1/referral_codes", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ user_id: userId, code }),
  });
  if (response.ok) return code;

  if (response.status === 409) {
    const existing = await serviceJson<Array<{ code: string }>>(
      env,
      `/rest/v1/referral_codes?user_id=eq.${encodeURIComponent(userId)}&select=code&limit=1`,
    );
    if (existing[0]?.code) return existing[0].code;
  }
  const detail = await response.text();
  console.error(`Unable to create referral code (${response.status}): ${detail}`);
  throw failure(503, "Unable to create a referral link right now.");
}

async function getReferralDetails(user: AuthenticatedUser, env: unknown): Promise<Response> {
  const code = await createOrReadReferralCode(user.id, env);
  const appliedCode = user.userMetadata["referral_code"];
  if (typeof appliedCode === "string" && appliedCode.trim()) {
    await serviceJson(env, "/rest/v1/rpc/record_verified_referral", {
      method: "POST",
      body: JSON.stringify({ _new_user_id: user.id, _code: appliedCode }),
    });
  }

  const [conversions, rewards, milestones] = await Promise.all([
    serviceJson<Array<{ referred_user_id: string }>>(
      env,
      `/rest/v1/referral_conversions?referrer_user_id=eq.${encodeURIComponent(user.id)}&select=referred_user_id`,
    ),
    serviceJson<
      Array<{
        id: string;
        coupon_code: string;
        discount_percent: number;
        expires_at: string;
        redeemed_at: string | null;
        created_at: string;
      }>
    >(
      env,
      `/rest/v1/referral_rewards?referrer_user_id=eq.${encodeURIComponent(user.id)}&select=id,coupon_code,discount_percent,expires_at,redeemed_at,created_at&order=created_at.desc`,
    ),
    serviceJson<Array<{ milestone: number }>>(
      env,
      `/rest/v1/referral_milestone_rewards?user_id=eq.${encodeURIComponent(user.id)}&select=milestone`,
    ),
  ]);
  const planDetails = await serviceJson<{
    plan: "free" | "plus" | "premium";
    expires_at: string | null;
  }>(env, "/rest/v1/rpc/get_plan_for_user", {
    method: "POST",
    body: JSON.stringify({ _uid: user.id }),
  });
  return jsonResponse({
    code,
    referralCount: conversions.length,
    milestoneClaimed: milestones.some((item) => item.milestone === 15),
    rewards,
    plan: planDetails.plan,
    planExpiresAt: planDetails.expires_at,
  });
}

async function createRazorpayOrder(
  user: AuthenticatedUser,
  body: Record<string, unknown>,
  env: unknown,
): Promise<Response> {
  const plan = body["plan"];
  if (plan !== "plus" && plan !== "premium")
    throw failure(400, "Choose a valid subscription plan.");

  const keyId = envValue(env, "RAZORPAY_KEY_ID");
  const keySecret = envValue(env, "RAZORPAY_KEY_SECRET");
  if (!keyId || !keySecret) throw failure(503, "Razorpay is not configured for this deployment.");

  const basePrice = PLAN_PRICES[plan];
  const coupon =
    typeof body["couponCode"] === "string" ? body["couponCode"].trim().toUpperCase() : "";
  let finalPrice: number = basePrice;
  let referralRewardId: string | null = null;
  let referralRewardCode: string | null = null;
  let studentDiscount = false;

  if (coupon === "STUDENT50") {
    const verifiedStudents = await serviceJson<Array<{ id: string }>>(
      env,
      `/rest/v1/student_verifications?user_id=eq.${encodeURIComponent(user.id)}&status=eq.approved&select=id&limit=1`,
    );
    if (verifiedStudents.length === 0) {
      throw failure(
        400,
        "The student discount is available only after your student verification is approved.",
      );
    }
    finalPrice = Math.round(basePrice * 0.5);
    studentDiscount = true;
  } else if (coupon) {
    const rewards = await serviceJson<
      Array<{
        discount_percent: number;
        expires_at: string;
        reserved_until: string | null;
      }>
    >(
      env,
      `/rest/v1/referral_rewards?referrer_user_id=eq.${encodeURIComponent(user.id)}&coupon_code=eq.${encodeURIComponent(coupon)}&redeemed_at=is.null&select=discount_percent,expires_at,reserved_until&limit=1`,
    );
    const reward = rewards[0];
    if (!reward || new Date(reward.expires_at).getTime() <= Date.now()) {
      throw failure(400, "This referral discount code is invalid, expired, or already used.");
    }
    if (reward.reserved_until && new Date(reward.reserved_until).getTime() > Date.now()) {
      throw failure(409, "This referral discount is already being used in another checkout.");
    }
    referralRewardCode = coupon;
    finalPrice = Math.max(1, Math.round((basePrice * (100 - reward.discount_percent)) / 100));
  }

  const razorpayOrderResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      amount: finalPrice * 100,
      currency: "INR",
      receipt: `memora_${crypto.randomUUID()}`,
      expire_by: Math.floor(Date.now() / 1000) + 60 * 60,
      notes: { user_id: user.id, plan_id: plan },
    }),
  });
  if (!razorpayOrderResponse.ok) {
    const detail = await razorpayOrderResponse.text();
    console.error(`Razorpay order creation failed (${razorpayOrderResponse.status}): ${detail}`);
    throw failure(502, "Razorpay could not create the payment order. Please try again.");
  }
  const order = (await razorpayOrderResponse.json()) as { id?: unknown; amount?: unknown };
  if (typeof order.id !== "string" || typeof order.amount !== "number") {
    throw failure(502, "Razorpay returned an invalid payment order.");
  }

  if (referralRewardCode) {
    const reservationResponse = await serviceRequest(env, "/rest/v1/rpc/reserve_referral_reward", {
      method: "POST",
      body: JSON.stringify({
        _user_id: user.id,
        _coupon_code: referralRewardCode,
        _order_id: order.id,
      }),
    });
    if (!reservationResponse.ok) {
      const detail = await reservationResponse.text();
      console.error(`Referral reservation failed (${reservationResponse.status}): ${detail}`);
      throw failure(409, "This referral discount is no longer available. Please retry checkout.");
    }
    const reservation = (await reservationResponse.json()) as Array<{
      reward_id: string;
      discount_percent: number;
    }>;
    referralRewardId = reservation[0]?.reward_id ?? null;
    if (!referralRewardId) {
      throw failure(409, "The referral discount could not be reserved. Please retry checkout.");
    }
  }

  await serviceJson<void>(env, "/rest/v1/payments", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: user.id,
      plan_id: plan,
      razorpay_order_id: order.id,
      amount: finalPrice,
      original_amount: basePrice,
      currency: "INR",
      referral_reward_id: referralRewardId,
      student_discount: studentDiscount,
    }),
  });
  return jsonResponse({
    keyId,
    orderId: order.id,
    amount: order.amount,
    currency: "INR",
    plan,
    originalPrice: basePrice,
    finalPrice,
  });
}

async function verifyRazorpayPayment(
  user: AuthenticatedUser,
  body: Record<string, unknown>,
  env: unknown,
): Promise<Response> {
  const orderId = body["orderId"];
  const paymentId = body["paymentId"];
  const signature = body["signature"];
  const method = typeof body["method"] === "string" ? body["method"] : null;
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    throw failure(400, "Payment verification details are incomplete.");
  }

  const keyId = envValue(env, "RAZORPAY_KEY_ID");
  const keySecret = envValue(env, "RAZORPAY_KEY_SECRET");
  if (!keyId || !keySecret) throw failure(503, "Razorpay is not configured for this deployment.");

  const payments = await serviceJson<PaymentRecord[]>(
    env,
    `/rest/v1/payments?user_id=eq.${encodeURIComponent(user.id)}&razorpay_order_id=eq.${encodeURIComponent(orderId)}&select=id,user_id,plan_id,amount,original_amount,referral_reward_id,student_discount&limit=1`,
  );
  const payment = payments[0];
  if (!payment) throw failure(404, "Payment order was not found for this account.");

  const expectedSignature = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
  if (!safeEqual(expectedSignature, signature)) {
    throw failure(400, "Razorpay payment signature could not be verified.");
  }

  const capturedResponse = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
    },
  );
  if (!capturedResponse.ok) {
    const detail = await capturedResponse.text();
    console.error(`Razorpay payment lookup failed (${capturedResponse.status}): ${detail}`);
    throw failure(502, "Unable to confirm payment status with Razorpay.");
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
    captured.currency !== "INR" ||
    captured.status !== "captured"
  ) {
    throw failure(400, "Razorpay has not confirmed this payment as captured.");
  }

  const subscriptionId = await serviceJson<string>(env, "/rest/v1/rpc/activate_payment", {
    method: "POST",
    body: JSON.stringify({
      _order_id: orderId,
      _payment_id: paymentId,
      _method: method ?? (typeof captured.method === "string" ? captured.method : null),
    }),
  });
  const subscriptions = await serviceJson<
    Array<{ plan_id: "plus" | "premium"; expires_at: string }>
  >(
    env,
    `/rest/v1/subscriptions?id=eq.${encodeURIComponent(subscriptionId)}&user_id=eq.${encodeURIComponent(user.id)}&select=plan_id,expires_at&limit=1`,
  );
  const subscription = subscriptions[0];
  if (!subscription)
    throw failure(503, "Payment was captured, but plan activation could not be confirmed.");
  return jsonResponse({ plan: subscription.plan_id, expiresAt: subscription.expires_at });
}

async function redeemPromoCode(
  user: AuthenticatedUser,
  body: Record<string, unknown>,
  env: unknown,
): Promise<Response> {
  if (typeof body["code"] !== "string" || body["code"].trim().length === 0) {
    throw failure(400, "Enter a promo code.");
  }
  const result = await serviceJson<{
    plan: "plus" | "premium";
    expires_at: string;
  }>(env, "/rest/v1/rpc/redeem_promo_code", {
    method: "POST",
    body: JSON.stringify({ _user_id: user.id, _code: body["code"].trim().toUpperCase() }),
  });
  return jsonResponse({ plan: result.plan, expiresAt: result.expires_at });
}

async function requireAdmin(user: AuthenticatedUser, env: unknown): Promise<void> {
  const roles = await serviceJson<Array<{ role: string }>>(
    env,
    `/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&role=eq.admin&select=role&limit=1`,
  );
  if (roles.length === 0) throw failure(403, "Administrator access is required.");
}

async function adminPromoCodes(
  request: Request,
  user: AuthenticatedUser,
  env: unknown,
): Promise<Response> {
  await requireAdmin(user, env);
  if (request.method === "GET") {
    const codes = await serviceJson<
      Array<{
        code: string;
        plan_id: "plus" | "premium";
        free_days: number | null;
        max_redemptions: number | null;
        starts_at: string;
        expires_at: string | null;
        active: boolean;
        created_at: string;
      }>
    >(
      env,
      "/rest/v1/promo_codes?select=code,plan_id,free_days,max_redemptions,starts_at,expires_at,active,created_at&order=created_at.desc",
    );
    return jsonResponse({ codes });
  }

  const body = await readJson(request);
  if (request.method === "PATCH") {
    const code = typeof body["code"] === "string" ? body["code"].trim().toUpperCase() : "";
    const active = body["active"];
    if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) {
      throw failure(400, "Code must be 4–32 letters, numbers, underscores, dashes, or <.");
    }
    if (typeof active !== "boolean") {
      throw failure(400, "Choose whether this code should be active.");
    }
    const updated = await serviceJson<Array<{ code: string; active: boolean }>>(
      env,
      `/rest/v1/promo_codes?code=eq.${encodeURIComponent(code)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ active }),
      },
    );
    if (!updated[0]) throw failure(404, "Subscription code was not found.");
    return jsonResponse({ code: updated[0].code, active: updated[0].active });
  }

  const code = typeof body["code"] === "string" ? body["code"].trim().toUpperCase() : "";
  const plan = body["plan"];
  const freeDays = body["freeDays"];
  const maxRedemptions = body["maxRedemptions"];
  const expiresAt = body["expiresAt"];
  if (!/^[A-Z0-9][A-Z0-9_<-]{3,31}$/.test(code)) {
    throw failure(400, "Code must be 4–32 letters, numbers, underscores, dashes, or <.");
  }
  if (plan !== "plus" && plan !== "premium")
    throw failure(400, "Choose a valid subscription plan.");
  if (
    freeDays !== null &&
    (typeof freeDays !== "number" || !Number.isInteger(freeDays) || freeDays < 1 || freeDays > 365)
  ) {
    throw failure(400, "Free duration must be from 1 to 365 days.");
  }
  if (
    maxRedemptions !== null &&
    (typeof maxRedemptions !== "number" ||
      !Number.isInteger(maxRedemptions) ||
      maxRedemptions < 1 ||
      maxRedemptions > 10000)
  ) {
    throw failure(400, "Redemption limit must be from 1 to 10,000.");
  }
  let expiry: string | null = null;
  if (typeof expiresAt === "string" && expiresAt) {
    const parsedDate = new Date(expiresAt);
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      throw failure(400, "Expiry must be a valid future date.");
    }
    expiry = parsedDate.toISOString();
  } else if (expiresAt !== null && expiresAt !== undefined && expiresAt !== "") {
    throw failure(400, "Expiry must be a valid date or left blank.");
  }

  const created = await serviceJson<Array<{ code: string }>>(env, "/rest/v1/promo_codes", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      code,
      plan_id: plan,
      free_days: freeDays,
      max_redemptions: maxRedemptions,
      expires_at: expiry,
      created_by: user.id,
    }),
  });
  return jsonResponse({ code: created[0]?.code ?? code }, 201);
}

async function handleWebhook(request: Request, env: unknown): Promise<Response> {
  const webhookSecret = envValue(env, "RAZORPAY_WEBHOOK_SECRET");
  if (!webhookSecret) throw failure(503, "Razorpay webhook is not configured.");
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) throw failure(400, "Razorpay webhook signature is missing.");

  const rawBody = await request.text();
  const expected = await hmacSha256Hex(webhookSecret, rawBody);
  if (!safeEqual(expected, signature)) throw failure(400, "Razorpay webhook signature is invalid.");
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
    throw failure(400, "Razorpay webhook body is not valid JSON.");
  }
  const event = typeof payload.event === "string" ? payload.event : "";
  const payment = payload.payload?.payment?.entity;
  if (event !== "payment.captured" || !payment || payment.status !== "captured") {
    return jsonResponse({ received: true });
  }
  if (typeof payment.id !== "string" || typeof payment.order_id !== "string") {
    throw failure(400, "Razorpay webhook payment details are incomplete.");
  }

  const rows = await serviceJson<Array<{ user_id: string }>>(
    env,
    `/rest/v1/payments?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&select=user_id&limit=1`,
  );
  if (rows[0]) {
    await serviceJson(env, "/rest/v1/rpc/activate_payment", {
      method: "POST",
      body: JSON.stringify({
        _order_id: payment.order_id,
        _payment_id: payment.id,
        _method: typeof payment.method === "string" ? payment.method : null,
      }),
    });
  }

  const eventId = typeof payload.id === "string" ? payload.id : `${event}_${payment.id}`;
  const response = await serviceRequest(env, "/rest/v1/webhook_events", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ id: eventId, event }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error(`Unable to record Razorpay webhook (${response.status}): ${detail}`);
    throw failure(503, "Webhook event could not be recorded.");
  }
  return jsonResponse({ received: true });
}

export async function handleCommerceRequest(request: Request, env: unknown): Promise<Response> {
  try {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/razorpay/webhook" && request.method === "POST") {
      return await handleWebhook(request, env);
    }

    if (pathname === "/api/referrals/me" && request.method === "GET") {
      const user = await requireConfirmedUser(request, env);
      return await getReferralDetails(user, env);
    }

    if (pathname === "/api/billing/orders" && request.method === "POST") {
      const user = await requireConfirmedUser(request, env);
      return await createRazorpayOrder(user, await readJson(request), env);
    }

    if (pathname === "/api/billing/verify" && request.method === "POST") {
      const user = await requireConfirmedUser(request, env);
      return await verifyRazorpayPayment(user, await readJson(request), env);
    }

    if (pathname === "/api/promo/redeem" && request.method === "POST") {
      const user = await requireConfirmedUser(request, env);
      return await redeemPromoCode(user, await readJson(request), env);
    }

    if (
      pathname === "/api/admin/promo-codes" &&
      (request.method === "GET" || request.method === "POST" || request.method === "PATCH")
    ) {
      const user = await requireConfirmedUser(request, env);
      return await adminPromoCodes(request, user, env);
    }

    return jsonResponse({ error: "Not found." }, 404);
  } catch (error) {
    if (error && typeof error === "object" && "status" in error) {
      const apiError = error as ApiFailure;
      return jsonResponse({ error: apiError.message }, apiError.status);
    }
    console.error("Commerce API error:", error);
    return jsonResponse({ error: "The request could not be completed. Please try again." }, 500);
  }
}
