import { afterEach, describe, expect, it, vi } from "vitest";
import { handleCommerceRequest } from "@/lib/commerce-api.server";

const env = {
  SUPABASE_URL: "https://supabase.example",
  SUPABASE_SERVICE_ROLE_KEY: "server-only-test-key",
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("commerce API", () => {
  it("requires a signed-in account before reading referral rewards", async () => {
    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/referrals/me"),
      env,
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Please sign in to continue.",
    });
  });

  it("requires verified email before creating a payment order", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        id: "user-1",
        email: "friend@example.com",
        email_confirmed_at: null,
        user_metadata: {},
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/billing/orders", {
        method: "POST",
        headers: {
          authorization: "Bearer user-access-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({ plan: "plus" }),
      }),
      env,
    );

    expect(response.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledOnce();
    await expect(response.json()).resolves.toEqual({
      error: "Please verify your email address before using referrals or billing.",
    });
  });

  it("uses a new Supabase secret key only as the apikey for admin requests", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          id: "user-1",
          email: "friend@example.com",
          email_confirmed_at: "2025-01-01T00:00:00.000Z",
          user_metadata: {},
        }),
      )
      .mockResolvedValueOnce(Response.json({ plan: "premium", expires_at: null }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/promo/redeem", {
        method: "POST",
        headers: {
          authorization: "Bearer user-access-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: "FOR-U<3" }),
      }),
      {
        ...env,
        SUPABASE_SERVICE_ROLE_KEY: "sb_secret_test",
      },
    );

    expect(response.status).toBe(200);
    const authRequestHeaders = new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
    expect(authRequestHeaders.get("authorization")).toBe("Bearer user-access-token");
    const rpcRequestHeaders = new Headers(fetchMock.mock.calls[1]?.[1]?.headers);
    expect(rpcRequestHeaders.get("apikey")).toBe("sb_secret_test");
    expect(rpcRequestHeaders.has("authorization")).toBe(false);
    await expect(response.json()).resolves.toEqual({
      plan: "premium",
      expiresAt: null,
    });
  });

  it("uses the server price instead of a client-supplied payment amount", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          id: "user-1",
          email: "friend@example.com",
          email_confirmed_at: "2025-01-01T00:00:00.000Z",
          user_metadata: {},
        }),
      )
      .mockResolvedValueOnce(Response.json({ id: "order_premium", amount: 24900 }))
      .mockResolvedValueOnce(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/billing/orders", {
        method: "POST",
        headers: {
          authorization: "Bearer user-access-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({ plan: "premium", amount: 1 }),
      }),
      {
        ...env,
        RAZORPAY_KEY_ID: "rzp_test_id",
        RAZORPAY_KEY_SECRET: "server-only-test-secret",
      },
    );

    expect(response.status).toBe(200);
    const razorpayRequest = fetchMock.mock.calls[1]?.[1];
    expect(JSON.parse(String(razorpayRequest?.body))).toMatchObject({
      amount: 24900,
      currency: "INR",
    });
    await expect(response.json()).resolves.toMatchObject({ finalPrice: 249 });
  });

  it("rejects administrator code management for non-admin accounts", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          id: "user-1",
          email: "friend@example.com",
          email_confirmed_at: "2025-01-01T00:00:00.000Z",
          user_metadata: {},
        }),
      )
      .mockResolvedValueOnce(Response.json([]));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        headers: { authorization: "Bearer user-access-token" },
      }),
      env,
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Administrator access is required.",
    });
  });

  it("creates the lifetime Premium code with the exact custom code and no redemption cap", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          id: "owner-1",
          email: "owner@example.com",
          email_confirmed_at: "2025-01-01T00:00:00.000Z",
          user_metadata: {},
        }),
      )
      .mockResolvedValueOnce(Response.json([{ role: "admin" }]))
      .mockResolvedValueOnce(Response.json([{ code: "FOR-U<3" }], { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        method: "POST",
        headers: {
          authorization: "Bearer owner-access-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          code: "FOR-U<3",
          plan: "premium",
          freeDays: null,
          maxRedemptions: null,
          expiresAt: null,
        }),
      }),
      env,
    );

    expect(response.status).toBe(201);
    const insertRequest = fetchMock.mock.calls[2]?.[1];
    expect(JSON.parse(String(insertRequest?.body))).toMatchObject({
      code: "FOR-U<3",
      plan_id: "premium",
      free_days: null,
      max_redemptions: null,
      expires_at: null,
    });
    await expect(response.json()).resolves.toEqual({ code: "FOR-U<3" });
  });

  it("allows only admins to deactivate a promotion code", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          id: "owner-1",
          email: "owner@example.com",
          email_confirmed_at: "2025-01-01T00:00:00.000Z",
          user_metadata: {},
        }),
      )
      .mockResolvedValueOnce(Response.json([{ role: "admin" }]))
      .mockResolvedValueOnce(Response.json([{ code: "FOR-U<3", active: false }]));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleCommerceRequest(
      new Request("https://memora.example/api/admin/promo-codes", {
        method: "PATCH",
        headers: {
          authorization: "Bearer owner-access-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: "FOR-U<3", active: false }),
      }),
      env,
    );

    expect(response.status).toBe(200);
    expect(fetchMock.mock.calls[2]?.[0]).toContain("code=eq.FOR-U%3C3");
    await expect(response.json()).resolves.toEqual({ code: "FOR-U<3", active: false });
  });
});
