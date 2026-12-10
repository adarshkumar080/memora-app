# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Billing, referrals, and subscription codes

The client uses Supabase Auth. Billing, referral rewards, and promo-code redemption are verified by the server; never put the Supabase service-role key or Razorpay secret in a `VITE_` variable.

1. Apply `drizzle/migrations/0000_memora_core_and_billing.sql`, `drizzle/migrations/0001_referrals_promos.sql`, and `drizzle/migrations/0002_lifetime_promo_codes.sql` to the Supabase project.
2. Set the variables from `.env.example` locally and in the deployment platform's server environment. `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are build-time client settings; all other values are server-only. Add them to the production, preview, and development environments as appropriate.
3. Use your Razorpay account's test key pair for testing, then switch to its live key pair for production. Configure a Razorpay webhook at `/api/razorpay/webhook` for the `payment.captured` event and save its signing secret as `RAZORPAY_WEBHOOK_SECRET`.
4. After creating and verifying the owner account, grant it the admin role from the Supabase SQL editor:

   ```sql
   insert into public.user_roles (user_id, role)
   values ('YOUR_SUPABASE_AUTH_USER_UUID', 'admin')
   on conflict (user_id, role) do nothing;
   ```

   The Admin Console then allows that account to create and deactivate free subscription codes. The UUID is available in Supabase Authentication → Users. The latest migration seeds `FOR-U<3` as an unlimited, no-expiry Premium code. Deactivating that code also removes the lifetime Premium entitlement from accounts that redeemed it.

Razorpay settles successful payments to the merchant account associated with the configured Razorpay keys. Hosting on Vercel does not itself receive or hold payment funds.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
