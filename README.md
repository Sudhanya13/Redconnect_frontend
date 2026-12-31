This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication setup

Email/password authentication uses MongoDB through Better Auth. Configure
`MONGO_URI`, `BETTER_AUTH_URL`, and `BETTER_AUTH_SECRET` in `.env`.

Profile photo uploads use ImageBB. Add the ImageBB API key as
`IMGBB_API_KEY` in `.env` (do not prefix it with `NEXT_PUBLIC_`; the key is
used only by the server). Avatar uploads are limited to 5 MB and require a
signed-in session.

Donation requests are stored in the `Redconnect.DonationRequests` collection.
Set the server-only Express API origin in the frontend `.env`:

```env
API_URL=https://redconnect-server.vercel.app/
```

The authenticated Next.js API routes derive donor identity from the Better
Auth session and forward it to Express. Keep `API_URL` server-only, and keep
the Express API private so callers cannot bypass the session-checked Next.js
routes.

The public `/donation-requests` page reads only pending requests and omits
requester and donor contact data. Request details require sign-in. Donors can
accept requests, update in-progress statuses, and edit or delete their own
pending requests. Edit and delete are intentionally locked after a request has
been accepted or otherwise resolved.

Volunteers use `/dashboard/volunteer` for the community overview and
`/dashboard/all-blood-donation-request` to search/filter all requests and
update donation status. Volunteer Next.js API routes require a volunteer
session; the Express API should remain private to the application.

The admin overview uses `GET /admin/stats` and
`GET /admin/donationRequests/latest`; "All requests" uses
`GET /admin/donationRequests`. Funding is summed from the `funds` collection's
numeric `amount` field; paid contribution details are loaded through
`GET /funds` and shown on the funding pages. "All users" uses `GET /admin/users`; blocking and
unblocking uses `PATCH /admin/users/:id/status`.

Next.js verifies the signed-in Better Auth admin session before forwarding
admin requests to Express. The existing admin endpoints do not yet verify a
JWT, so keep the backend private from untrusted networks.

In production, set `API_URL` to the deployed Express server origin.

## Stripe contributions

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in the frontend server
environment. Register `https://<your-app-domain>/api/stripe/webhook` in Stripe
and subscribe it to `checkout.session.completed` and
`checkout.session.async_payment_succeeded`. The webhook verifies Stripe's raw
request signature and stores only paid RedConnect checkout sessions in
`Redconnect.funds`. Repeated webhook deliveries are idempotent by Checkout
Session ID.

For local testing, run
`stripe listen --forward-to localhost:3000/api/stripe/webhook` and set
`STRIPE_WEBHOOK_SECRET` to the signing secret printed by the CLI. Restart
Next.js after changing environment variables.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
