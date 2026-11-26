# fiverr — Reference Implementation

A reference implementation inspired by Fiverr's freelance-services marketplace. Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, MongoDB/Mongoose, Zod, bcrypt, and signed JWT cookies. It is an independent demo for learning and reference purposes, not an official Fiverr product.

## Features

- **Auth** — register, login, logout, current user. Every account can both buy and sell.
- **Gigs** — create with title, description, category, tags, base price, delivery days, revisions, and image URLs; edit or delete only your own.
- **Browse & search** — full-text-style regex search, category chips, tag filter, price and rating sorts, skip/limit pagination.
- **Gig detail** — photo gallery, seller card, auto-generated Basic/Standard/Premium packages, rating summary, and paginated reviews.
- **Orders** — place an order as a buyer; seller accepts and marks complete; buyer or seller can cancel; one order per buyer + gig enforced by a unique compound index.
- **Reviews** — 1–5 stars with a comment, only after a completed order, one per order; gig and seller aggregates are recalculated atomically after each review.
- **Favorites** — save and unsave gigs, with a dedicated saved-gigs page.
- **Seller profile** — gigs, aggregate rating, completed orders, level badge, country, and response time.
- **Dashboards** — buyer: orders, purchases, spend, saved gigs; seller: gigs, incoming orders, completed orders, earnings.
- **UI** — responsive Fiverr-inspired marketplace with search bar, category chips, gig cards, order-status badges, and star ratings.

## Scalability notes

- One cached Mongoose connection with a bounded pool avoids reconnect storms.
- `.lean()` queries with explicit projections; passwords are never selected by default.
- Unique compound indexes enforce one-order-per-buyer/gig, one-review-per-order, and one-favorite-per-user/gig.
- Counters (orders, completed orders, reviews) use `$inc` or aggregated `$set` updates instead of full document rewrites.
- All list endpoints are paginated with skip + limit.

## Local setup

1. Install dependencies: `npm install`
2. Start MongoDB locally on `127.0.0.1:27017` (or set `MONGODB_URI`).
3. Copy `.env.example` to `.env.local` and set a real random `JWT_SECRET`.
4. Seed demo data: `npm run seed`
5. Start the app: `npm run dev`

Open http://localhost:3000 (or the port set via `PORT`).

### Demo accounts

All demo passwords are `password123`:

| Email | Role in seed data |
| --- | --- |
| `seller@fiverr.test` | Seller with two development gigs |
| `buyer@fiverr.test` | Buyer with orders in every status and saved gigs |
| `maya@fiverr.test` | Brand designer, both seller and buyer |
| `arjun@fiverr.test` | Full-stack developer, both seller and buyer |
| `elena@fiverr.test`, `sam@fiverr.test`, `noah@fiverr.test`, `priya@fiverr.test` | Additional sellers/buyers |

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
```

## Pages

| Route | Description |
| --- | --- |
| `/` | Browse/search gigs |
| `/gig/[id]` | Gig detail, packages, reviews, order panel |
| `/seller/[id]` | Seller profile |
| `/orders` | Buyer dashboard |
| `/selling` | Seller dashboard |
| `/favorites` | Saved gigs |
| `/gigs/new`, `/gigs/[id]/edit` | Gig create/edit forms |
| `/login`, `/register` | Authentication |

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/gigs` | Search/list gigs / create gig |
| GET/PATCH/DELETE | `/api/gigs/[id]` | Gig detail / edit / delete |
| GET/POST | `/api/orders` | List my orders / place order |
| GET/PATCH | `/api/orders/[id]` | Order detail / accept, complete, cancel |
| GET/POST | `/api/reviews` | List reviews for a gig / review a completed order |
| GET/POST | `/api/favorites` | Saved gigs / save a gig |
| DELETE | `/api/favorites/[gigId]` | Unsaved a gig |
| GET | `/api/sellers` | List/search sellers |
| GET | `/api/sellers/[id]` | Seller profile with gigs and stats |
| GET | `/api/dashboard?view=buyer\|seller` | Dashboard summary |
| GET | `/api/categories` | Available categories |
