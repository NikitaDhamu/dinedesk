# DineDesk

## Setup (Node 20+, Docker or any PostgreSQL)
1. Open this folder in VS Code and open a terminal.
2. `cp .env.example .env` (Windows: `copy .env.example .env`), then edit the secret and SEED_PASSWORD.
3. `docker compose up -d`
4. `npm install`
5. `npx prisma migrate dev --name init` (creates tables and seeds sample data)
6. `npm run dev`, then open http://localhost:3000

If the menu is empty, run `npx prisma db seed`.

## Demo logins (development only)
customer@ / admin@ / kitchen@ / delivery@dinedesk.test, password = your SEED_PASSWORD

## Production (Vercel + Neon)
1. Create a Neon project and copy its pooled connection string into Vercel as `DATABASE_URL`.
2. Copy the direct (non-pooled) connection string into Vercel as `DIRECT_URL`. Both values are secrets; do not commit them.
3. Set `NEXTAUTH_URL` to the production site URL and `NEXTAUTH_SECRET` to a new random secret (for example, generate one locally with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).
4. In Vercel, import `NikitaDhamu/dinedesk`, add the environment variables for Production, and deploy.
5. Before accepting orders, apply the checked-in database migrations with `npx prisma migrate deploy`. Do not seed production.

The production database must have the Prisma schema applied before the menu and ordering APIs can be used. For local setup, use the direct PostgreSQL connection for both URLs in `.env`.

## Working
Register and login, menu search and filters, cart, cash on delivery orders, order tracking and kitchen screen (5 s refresh), table booking with no double booking.

## To build next (schema is ready for most)
Razorpay, admin dashboard and analytics, delivery dashboard, food customization, coupons, reviews, loyalty, notifications, QR ordering, recommendations, food waste, image uploads, password reset, profile and addresses, cancel reservation, rate limiting, Socket.IO, animations, tests.
