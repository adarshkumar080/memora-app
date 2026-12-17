// @vitest-environment node
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { handleCommerceRequest } from "@/lib/commerce-api.server";
import { getMongoDb } from "@/lib/mongodb.server";

function loadEnvUriIfNeeded() {
  if (process.env["MONGODB_URI"]) return;
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const match = /^\s*MONGODB_URI\s*=\s*(.+?)\s*$/.exec(line);
    if (match?.[1]) {
      process.env["MONGODB_URI"] = match[1].replace(/^['"]|['"]$/g, "");
      break;
    }
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

describe("commerce API (MongoDB)", () => {
  const runId = Date.now().toString(36).toUpperCase();
  const confirmedUserId = randomUUID();
  const unconfirmedUserId = randomUUID();
  const adminUserId = randomUUID();

  const confirmedToken = `tok_confirmed_${runId}`;
  const unconfirmedToken = `tok_unconfirmed_${runId}`;
  const adminToken = `tok_admin_${runId}`;
  const customPromoCode = `TST_${runId}`;

  beforeAll(async () => {
    loadEnvUriIfNeeded();
    const db = await getMongoDb();
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await db.collection("users").insertMany([
      {
        userId: confirmedUserId,
        email: `friend_${runId}@example.com`,
        displayName: "Friend",
        passwordHash: "salt:hash",
        emailConfirmed: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        userId: unconfirmedUserId,
        email: `unverified_${runId}@example.com`,
        displayName: "Unverified",
        passwordHash: "salt:hash",
        emailConfirmed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        userId: adminUserId,
        email: `admin_${runId}@example.com`,
        displayName: "Owner",
        passwordHash: "salt:hash",
        emailConfirmed: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ]);

    await db.collection("sessions").insertMany([
      { tokenHash: hashToken(confirmedToken), userId: confirmedUserId, createdAt: nowIso, expiresAt },
      { tokenHash: hashToken(unconfirmedToken), userId: unconfirmedUserId, createdAt: nowIso, expiresAt },
      { tokenHash: hashToken(adminToken), userId: adminUserId, createdAt: nowIso, expiresAt },
    ]);

    await db.collection("user_roles").insertOne({ userId: adminUserId, role: "admin" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    const db = await getMongoDb();
    const userIds = [confirmedUserId, unconfirmedUserId, adminUserId];
    await Promise.all([
      db.collection("users").deleteMany({ userId: { $in: userIds } }),
      db.collection("sessions").deleteMany({ userId: { $in: userIds } }),
      db.collection("user_roles").deleteMany({ userId: { $in: userIds } }),
      db.collection("subscriptions").deleteMany({ user_id: { $in: userIds } }),
      db.collection("promo_redemptions").deleteMany({ user_id: { $in: userIds } }),
      db.collection("payments").deleteMany({ user_id: { $in: userIds } }),
      db.collection("referral_codes").deleteMany({ user_id: { $in: userIds } }),
      db.collection("promo_codes").deleteMany({ code: customPromoCode }),
    ]);
  });

  it("requires a signed-in account before reading referral rewards", async () => {
    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/referrals/me"),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Please sign in to continue.",
    });
  });

  it("requires verified email before creating a payment order", async () => {
    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/billing/orders", {
        method: "POST",
        headers: {
          authorization: `Bearer ${unconfirmedToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ plan: "plus" }),
      }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Please verify your email address before using referrals or billing.",
    });
  });

  it("redeems the seeded lifetime Premium code FOR-U<3 in MongoDB", async () => {
    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/promo/redeem", {
        method: "POST",
        headers: {
          authorization: `Bearer ${confirmedToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: "FOR-U<3" }),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      plan: "premium",
      expiresAt: null,
    });
  });

  it("uses the server price instead of a client-supplied payment amount", async () => {
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      Response.json({ id: `order_premium_${runId}`, amount: 24900 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/billing/orders", {
        method: "POST",
        headers: {
          authorization: `Bearer ${confirmedToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ plan: "premium", amount: 1 }),
      }),
      {
        RAZORPAY_KEY_ID: "rzp_test_id",
        RAZORPAY_KEY_SECRET: "server-only-test-secret",
      },
    );

    expect(response.status).toBe(200);
    const razorpayRequest = fetchMock.mock.calls[0]?.[1];
    expect(JSON.parse(String(razorpayRequest?.body))).toMatchObject({
      amount: 24900,
      currency: "INR",
    });
    await expect(response.json()).resolves.toMatchObject({ finalPrice: 249 });
  });

  it("rejects administrator code management for non-admin accounts", async () => {
    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        headers: { authorization: `Bearer ${confirmedToken}` },
      }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Administrator access is required.",
    });
  });

  it("creates and deactivates a lifetime Premium code for administrators", async () => {
    const createRes = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        method: "POST",
        headers: {
          authorization: `Bearer ${adminToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          code: customPromoCode,
          plan: "premium",
          freeDays: null,
          maxRedemptions: null,
          expiresAt: null,
        }),
      }),
    );

    expect(createRes.status).toBe(201);
    await expect(createRes.json()).resolves.toEqual({ code: customPromoCode });

    const deactivateRes = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${adminToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: customPromoCode, active: false }),
      }),
    );

    expect(deactivateRes.status).toBe(200);
    await expect(deactivateRes.json()).resolves.toEqual({ code: customPromoCode, active: false });
  });
});
