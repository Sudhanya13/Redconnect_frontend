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

The donor dashboard reads its latest donation requests from the Express API.
Set the server-only API origin in `.env`:

```env
API_URL=http://localhost:5000
```

The donor create form submits through the authenticated Next.js API route to
`POST /create` on the Express server. New requests are saved with `pending`
status. The "My donation requests" page loads the signed-in donor's requests
from `GET /donationRequests?donorId=...`.

The admin overview uses `GET /admin/stats` for donor, funding, and request
totals. It reads funding from the `funds` collection's numeric `amount` field.
The "All requests" page shows requests from the whole community, and "All
users" uses `GET /admin/users`; blocking and unblocking uses
`PATCH /admin/users/:id/status`.

Next.js verifies the signed-in Better Auth admin session before forwarding
requests to Express. The Express admin endpoints do not yet verify a JWT, so
keep the backend private until JWT authentication is added.

In production, set `API_URL` to the deployed Express server origin.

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
