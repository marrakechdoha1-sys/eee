# MOHIM STORE — React + Vite + TypeScript

## Start locally
1. Install Node.js (LTS).
2. In this folder run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm run build` before deployment.

## Replace product placeholders
Edit `src/config/product.ts`:
- Product name, description, price, previous price
- Product images: put optimized `.webp` images in `public/images/` and use paths such as `/images/main.webp`
- Benefits, specifications, FAQs
- Delivery fee and store contact/social links

The price starts at 0 intentionally. The order form blocks submission until a real price is configured. Previous price is hidden unless you set a genuine previous price greater than the current price.

## Connect order storage (Supabase)
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Add your project URL and anon/public key to `.env.local`.
5. Restart the dev server.

Orders are inserted into `public.orders`. View them in Supabase Dashboard → Table Editor → orders. The public website has insert-only access; customers cannot read other orders. Never expose a service-role key in frontend code.

For a production store, add server-side spam protection/rate limiting (e.g. a Supabase Edge Function + CAPTCHA), verify prices on the server rather than trusting browser-submitted totals, and configure backups/retention. Do not advertise COD, delivery times, guarantees, or contact channels until you have confirmed them.

## Deploy
Deploy the Vite project to Vercel, Netlify, or another static host. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables. Add your final domain to Supabase Auth/API allowed origins if you later enable related features.

## Notes
- Arabic RTL layout, responsive navigation, mobile sticky order CTA, FAQ accordion, quantity total and Moroccan phone validation are included.
- No fake testimonials, product facts, delivery promises, or discounts are included.
- Without Supabase configuration, the form explicitly reports that no order was saved.
