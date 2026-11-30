# MOHIM STORE setup guide

Follow this once to start receiving customer orders, then optionally turn on email alerts.

## 1. Start saving orders (Supabase + Vercel)

### A. Supabase

1. Go to https://supabase.com/dashboard and create a project (or open your existing one).
2. Open **SQL Editor** in the left sidebar.
3. Open `supabase/schema.sql` from this repository, copy all of it, paste it into the SQL Editor, and click **Run**.
   - This creates the `public.orders` table and the insert-only policy for customers.
4. Go to **Project Settings → API**.
5. Copy these two values:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon / public key** — long string starting with `eyJ...`

   Use the **anon/public** key. Never use the `service_role` key in website code.

### B. Vercel

1. Go to https://vercel.com/dashboard and open the `eee-y5yh` project.
2. Open **Settings → Environment Variables**.
3. Add these two variables:

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | your Project URL from step A5 |
   | `VITE_SUPABASE_ANON_KEY` | your anon/public key from step A5 |

4. Tick **Production** (and Preview/Development if you want them too), then save.
5. Open **Deployments** → click the three dots on the latest deployment → **Redeploy**.
   - Vite bakes these values into the build, so a redeploy is required even if the code did not change.
6. Wait for the deployment to become **Ready**.

### C. Test it

1. Open https://eee-y5yh.vercel.app
2. Click **اطلب الآن** and submit a test order with a valid Moroccan phone number, e.g. `0612345678`.
3. Go back to Supabase → **Table Editor → orders**. Your test row should appear there.

If the form says it is not connected to a database, one of the two Vercel variables is missing or you have not redeployed yet.

Customers can only **insert** orders. They cannot read other people's orders. You can see everything in the Supabase dashboard.

## 2. Optional: get an email when a new order arrives

Supabase does not email you automatically. This repository includes a ready-to-use Edge Function that emails you through Resend.

1. Create a free account at https://resend.com and get an API key.
   - For testing, you can send from `onboarding@resend.dev` to the email address that owns your Resend account.
   - For production, verify your own domain in Resend and use an address like `MOHIM STORE <orders@yourdomain.com>`.
2. Install the Supabase CLI if you don't have it: https://supabase.com/docs/guides/local-development/cli/getting-started
3. Log in and link your project:

   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```

   The project ref is the first part of your Project URL: `https://YOUR_PROJECT_REF.supabase.co`.

4. Set the function secrets in Supabase:

   ```bash
   supabase secrets set RESEND_API_KEY=re_xxxxxxxx
   supabase secrets set NOTIFY_EMAIL=you@example.com
   supabase secrets set NOTIFY_FROM_EMAIL="MOHIM STORE <orders@yourdomain.com>"
   supabase secrets set ORDER_WEBHOOK_SECRET=choose-a-long-random-string
   ```

5. Deploy the function:

   ```bash
   supabase functions deploy notify-order --no-verify-jwt
   ```

   Your function URL will be shown, like `https://YOUR_PROJECT_REF.supabase.co/functions/v1/notify-order`.

6. In Supabase, go to **Database → Webhooks → Create a new webhook**:
   - Name: `notify-new-order`
   - Table: `public.orders`
   - Events: tick **INSERT**
   - HTTP method: `POST`
   - URL: the function URL from step 5
   - Add a header: `x-webhook-secret` = the same `ORDER_WEBHOOK_SECRET` value from step 4
7. Submit another test order. You should receive an email with the customer's details.

See `supabase/functions/notify-order/README.md` for more detail.

Without email notifications, orders are still safely stored in Supabase — you just have to check the dashboard.

## 3. Change the product later

Edit `src/config/product.ts`, commit and push. Vercel redeploys automatically.

- Set `image` to your main photo path, e.g. `/images/product-main.webp`, and put the file in `public/images/`.
- Set the real `price`. The form blocks orders while the price is `0`.
- Add `colors` and `sizes` only when the product actually has them. The selectors hide themselves otherwise.
- Social links, store details and trust-card text are in the `store` object in the same file.

## Security notes

- The anon/public key is safe to use in frontend code; it only allows what the RLS policy permits (insert orders).
- Never put the `service_role` key in this repository or in Vercel frontend variables.
- For a real store, add rate limiting/CAPTCHA to prevent spam orders, and verify prices on a server instead of trusting the browser total.
