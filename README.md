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

## Production
Set the env variables on Vercel with a Neon or Supabase database, run `npx prisma migrate deploy`, then `npm run build`. Do not seed.

## Working
Register and login, menu search and filters, cart, cash on delivery orders, order tracking and kitchen screen (5 s refresh), table booking with no double booking.

## To build next (schema is ready for most)
Razorpay, admin dashboard and analytics, delivery dashboard, food customization, coupons, reviews, loyalty, notifications, QR ordering, recommendations, food waste, image uploads, password reset, profile and addresses, cancel reservation, rate limiting, Socket.IO, animations, tests.
