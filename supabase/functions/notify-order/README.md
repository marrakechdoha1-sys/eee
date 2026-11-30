# notify-order Edge Function

Sends an email through Resend when a row is inserted into `public.orders`.

## Secrets

Set these in Supabase (Dashboard → Edge Functions → Secrets, or with the CLI):

| Secret | Required | Description |
|---|---|---|
| `RESEND_API_KEY` | yes | API key from https://resend.com |
| `NOTIFY_EMAIL` | yes | The email address that receives order alerts |
| `NOTIFY_FROM_EMAIL` | no | Sender, e.g. `MOHIM STORE <orders@yourdomain.com>`. Defaults to `onboarding@resend.dev` |
| `ORDER_WEBHOOK_SECRET` | no | Shared secret checked against the `x-webhook-secret` header |

## Deploy

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set RESEND_API_KEY=re_xxxx
supabase secrets set NOTIFY_EMAIL=you@example.com
supabase secrets set ORDER_WEBHOOK_SECRET=long-random-string
supabase functions deploy notify-order --no-verify-jwt
```

The `--no-verify-jwt` flag lets Supabase Database Webhooks call the function. The `x-webhook-secret` header still protects it when `ORDER_WEBHOOK_SECRET` is set.

## Webhook

In Supabase: **Database → Webhooks → Create a new webhook**

- Table: `public.orders`
- Events: **INSERT**
- URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/notify-order`
- HTTP method: `POST`
- Header: `x-webhook-secret: <same value as ORDER_WEBHOOK_SECRET>`

Then submit a test order on the live site. An email should arrive with the customer details. Orders are stored regardless of whether this function is enabled.
