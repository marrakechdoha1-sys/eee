# MOHIM STORE — React + Vite + TypeScript

A mobile-first, single-product storefront. One featured product, one clean homepage.

## Start locally

1. Install Node.js (LTS).
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm run build` before deployment.

## Change the store or the featured product

Everything visible comes from `src/config/product.ts`. No layout edits are needed.

`store`:
- name, arabicName, currency
- aboutText, contactPhone, whatsappNumber, contactEmail
- instagramUrl, tiktokUrl, facebookUrl, youtubeUrl, developerUrl
- deliveryFee (use `null` until confirmed)
- trustCards (exactly three; edit titles/descriptions here)

`product`:
- name, description
- image (main) and `images` (optional extra photos)
- price, previousPrice (`null` unless a real previous price exists)
- colors (`{ name, hex }[]`; hidden unless there are 2+)
- sizes (`string[]`; hidden when empty)
- available, orderButtonText
- faqs (used by the footer FAQ accordion)

Images: put optimized `.webp` files in `public/images/` and use paths such as `/images/main.webp`. Leave image fields empty to show the neutral placeholder — no product image is invented.

The price starts at `0` intentionally. The order form blocks submission until a real price is configured. The previous price is hidden unless it is greater than the current price.

## Order flow

The orange order button opens a mobile-friendly order dialog (also available from the header bag icon and the sticky mobile CTA). It validates the Moroccan phone number, quantity and required details, then inserts the order into Supabase. Selected color/size are shown in the order summary.

## Connect order storage (Supabase)

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` (or as Vercel build environment variables).
4. Restart the dev server / redeploy.

Orders are inserted into `public.orders`. View them in Supabase Dashboard → Table Editor → orders. The public website has insert-only access; customers cannot read other orders. Never expose a service-role key in frontend code.

For a production store, add server-side spam protection/rate limiting (e.g. a Supabase Edge Function + CAPTCHA), verify prices on the server rather than trusting browser-submitted totals, and configure backups/retention. Do not advertise payment methods, COD, delivery times, guarantees, or contact channels until confirmed.

## First-time setup

See [SETUP.md](./SETUP.md) for the exact steps to connect Supabase in Vercel, test that orders are saved, and optionally enable email alerts via `supabase/functions/notify-order`.

## Deploy

Deploy the Vite project to Vercel, Netlify, or another static host. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables. Add your final domain to Supabase Auth/API allowed origins if you later enable related features.

## Notes

- Arabic RTL layout, sticky header, compact mobile menu, mobile sticky order CTA, FAQ accordion, quantity total and Moroccan phone validation are included.
- Tested at 360, 390, 430, 768 and 1440px widths with no horizontal overflow.
- No fake testimonials, product facts, delivery promises, or discounts are included.
- Without Supabase configuration, the form explicitly reports that no order was saved.
