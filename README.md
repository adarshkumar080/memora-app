# MEMORA — a private collaborative digital scrapbook

A private digital scrapbook where you and the people you love can create, edit, and keep
memories together like a real physical notebook. Albums are invite-only (secret codes or
direct links), with live editing, chat, drawings, stickers, and a realistic page flipbook.

## Stack

- **TanStack Start** (SSR + API routes) · React · Tailwind CSS
- **MongoDB** (accounts, sessions, albums, photos, stickers, chat, billing records)
- **Razorpay** (optional — Plus/Premium subscriptions)
- **Gemini** (optional — AI Studio theme/page generation)

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
npm i
npm run dev
```

## Environment variables

Set these in `.env` locally and in your deployment's server environment (never prefix
secrets with `VITE_` — that would expose them to browsers):

| Variable | Required for | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Everything | MongoDB Atlas connection string. On Vercel the MongoDB integration provides it as `MEMORA_APP_MONGODB_URI`, which the app also accepts. |
| `RAZORPAY_KEY_ID` | Paid plans | From the Razorpay dashboard → Settings → API Keys. |
| `RAZORPAY_KEY_SECRET` | Paid plans | Server-only. |
| `RAZORPAY_WEBHOOK_SECRET` | Paid plans | Signing secret of a Razorpay webhook pointing at `/api/razorpay/webhook` for the `payment.captured` event. |
| `GEMINI_API_KEY` | AI Studio | From Google AI Studio. |

## Deployment

The project deploys from `main`:

- **Vercel** (current production): auto-deploys on push. The MongoDB Atlas integration
  provides `MEMORA_APP_MONGODB_URI`, which the app accepts as a fallback for `MONGODB_URI`.
- **Netlify**: supported via `netlify.toml` (build `npm run build`, publish `dist`,
  Node 22). Add the site from the Netlify dashboard, import this repository, and set
  the environment variables below in Site configuration → Environment variables
  **before** the first deploy.

The app keeps its own account system, so end users sign up inside MEMORA — no
hosting-platform accounts needed for them.

## Security notes

- Passwords are hashed with scrypt (random per-user salt); sessions are random tokens
  stored only as SHA-256 hashes.
- All secrets live in server-side environment variables; none are bundled into the client.
- Photo uploads accept raster image formats only (no SVG), and responses carry
  `X-Content-Type-Options: nosniff` and related hardening headers.
- Auth and album-join endpoints are rate limited per IP.
- Payment webhooks are verified with Razorpay's HMAC signature before anything is applied.

Razorpay settles successful payments to the merchant account associated with the
configured Razorpay keys. Hosting on Vercel does not itself receive or hold payment funds.
