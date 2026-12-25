# Whop Pro webhook setup

Elua Pro is still sold through Stripe inside the app. Buyers who purchase **Elua Pro ($19/month)** on [whop.com/elua](https://whop.com/elua) get the same in-app Pro unlock after this webhook is configured.

The live Whop product also sells a $99 Starter Pack and $179 Done-For-You Social. Those plans do **not** unlock in-app Pro.

## Webhook URL

Use the host that returns `200` directly. Production currently redirects `https://eluaapp.com` to `https://www.eluaapp.com`, and Whop does not follow redirects.

```
https://www.eluaapp.com/api/webhooks/whop
```

`https://eluaapp.com/api/webhooks/whop` is the same path, but only after that redirect is removed.

## SQL

Run [`docs/supabase-whop-pro.sql`](./supabase-whop-pro.sql) in the Elua Supabase SQL editor before sending live events. The same SQL is in `supabase/migrations/20261225220000_whop_pro_entitlements.sql`.

This creates:

- `whop_webhook_events` for idempotent `webhook-id` handling
- `whop_pro_entitlements` for pending and claimed Pro grants, keyed by Whop membership ID and normalized buyer email

## Vercel environment variables

Required:

| Name | Value |
| --- | --- |
| `WHOP_WEBHOOK_SECRET` | The webhook signing secret from Whop. Current secrets start with `ws_`. Paste it unchanged. |

Optional overrides (defaults match the live Elua Whop catalog):

| Name | Default |
| --- | --- |
| `WHOP_COMPANY_ID` | `biz_kU5DmCj5ynVrUQ` |
| `WHOP_PRO_PRODUCT_ID` | `prod_6h7kYR5NCC23c` |
| `WHOP_PRO_PLAN_ID` | `plan_8OOBll86EyXrk` |

Strongly recommended:

| Name | Why |
| --- | --- |
| `WHOP_API_KEY` | Membership webhooks may omit the buyer email. With this key, Elua looks up `GET /members/{member_id}` so Pro can still be granted or stored as pending. |

Existing Stripe, Clerk, and Supabase variables stay as they are. Do not remove `STRIPE_SECRET_KEY`; Whop cancellations use it to avoid downgrading an active Stripe Pro subscriber.

## Whop dashboard

1. Open the Elua Whop developer webhooks page.
2. Create a webhook for `https://eluaapp.com/api/webhooks/whop`.
3. Subscribe to:
   - `payment.succeeded`
   - `membership.activated`
   - `membership.deactivated`
   - `membership.updated`
4. Enable member email permission on the webhook if the dashboard asks for it.
5. Copy the signing secret into Vercel as `WHOP_WEBHOOK_SECRET`.
6. Redeploy.

## What the webhook does

- Rejects missing `WHOP_WEBHOOK_SECRET` with `500` and a clear error.
- Rejects invalid signatures with `401`.
- Grants Pro immediately when a Clerk user already exists for the buyer email.
- If the buyer has not signed up yet, stores a pending entitlement for that lowercase email and Whop membership ID.
- The next time that person signs in or creates an account with the same email, `/api/generate` claims the pending grant and Pro is active.
- When the Whop membership is canceled or expired, Pro is removed only if the user does **not** have an active Stripe Pro subscription (`active`, `trialing`, or `past_due`).

## Buyer path

After paying on Whop, the buyer opens [https://eluaapp.com](https://eluaapp.com) and signs in with the same email used at checkout.
