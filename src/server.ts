import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { composeAlbumThemeServer, composeSinglePageServer } from "./lib/studio-brain.server";
import { handleCommerceRequest } from "./lib/commerce-api.server";
import { handleAuthRequest } from "./lib/mongo-auth.server";
import { handleDbApiRequest, handleMediaApiRequest } from "./lib/memora-db-api.server";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

async function handleStudioCompose(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      kind?: "theme" | "page";
      prompt?: string;
      preferences?: { scenery?: string; lighting?: string; mood?: string };
    };
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return Response.json({ error: "Please enter a theme or memory description." }, { status: 400 });
    }

    if (body.kind === "page") {
      const result = await composeSinglePageServer(prompt);
      return Response.json({ ok: true, data: result });
    }

    const result = await composeAlbumThemeServer(prompt, body.preferences);
    return Response.json({ ok: true, data: result });
  } catch (err) {
    console.error("Studio compose error:", err);
    return Response.json({ error: "Unable to compose design right now." }, { status: 500 });
  }
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function withSecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response);
  secured.headers.set("X-Content-Type-Options", "nosniff");
  secured.headers.set("X-Frame-Options", "SAMEORIGIN");
  secured.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return secured;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    return withSecurityHeaders(await handleRequest(request, env, ctx));
  },
};

async function handleRequest(request: Request, env: unknown, ctx: unknown): Promise<Response> {
  try {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/auth/")) {
      return await handleAuthRequest(request, env);
    }
    if (url.pathname.startsWith("/api/media")) {
      return await handleMediaApiRequest(request, env);
    }
    if (url.pathname.startsWith("/api/db/")) {
      return await handleDbApiRequest(request, env);
    }
    if (
      url.pathname.startsWith("/api/referrals/") ||
      url.pathname.startsWith("/api/billing/") ||
      url.pathname.startsWith("/api/promo/") ||
      url.pathname.startsWith("/api/admin/promo-codes") ||
      url.pathname === "/api/razorpay/webhook"
    ) {
      return await handleCommerceRequest(request, env);
    }
    if (url.pathname === "/api/studio/compose" && request.method === "POST") {
      return await handleStudioCompose(request);
    }

    const handler = await getServerEntry();
    const response = await handler.fetch(request, env, ctx);
    return await normalizeCatastrophicSsrResponse(response);
  } catch (error) {
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
}
