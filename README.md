# NestHunt 🏡

Real-estate portal with **interactive map search**, geospatial filtering, and saved favorites. Browse homes for sale/rent on a split-view (cards ↔ map synced on hover), open immersive listing detail, and — as an agent — publish your own properties.

Part of [Luis Chiquito Vera's portfolio](https://luisgxz.github.io/portfolio/). Bilingual EN/ES.

🔗 **Live demo:** _deploying to Vercel_ · **About this project:** `/about`

![Split-view search](docs/screenshots/search-desktop.png)

## Features

- 🗺️ **Split-view search** — listing cards + interactive map synced on hover; search re-runs as you pan/zoom the map (geospatial `$geoWithin`).
- 🔎 **Filters** — buy/rent, price, beds, property type, amenities; server-side pagination + load-more.
- 🏡 **Immersive listing detail** — gallery, specs, description, neighborhood map.
- ❤️ **Favorites** — save listings (optimistic), revisit on the Saved page.
- 🧑‍💼 **Agent dashboard** — publish/edit/delete listings, set location by dropping a map pin, draft vs published.
- 🔐 **JWT auth + RBAC** — buyers vs agents; ownership enforced server-side.
- 🌎 **Bilingual EN/ES**, responsive, with a role-aware guided demo (orienting login, role badge, coach-mark tour, “how to explore”).

|  Listing detail | Guided tour | About |
|---|---|---|
| ![Detail](docs/screenshots/detail-desktop.png) | ![Tour](docs/screenshots/tour-desktop.png) | ![About](docs/screenshots/about-desktop.png) |

## Stack

| Layer | Tech |
|-------|------|
| Full-stack | Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind v4 |
| API | Route Handlers (layered: route → service → repository) · Zod validation |
| Database | MongoDB Atlas (Mongoose) · `2dsphere` geospatial index |
| Maps | Leaflet + CARTO tiles (no API key) |
| Auth | JWT (httpOnly cookie) · bcrypt · RBAC (`user` / `agent`) |
| Deploy | Vercel (Hobby) + MongoDB Atlas M0 — free tier |

## Run locally

```bash
npm install
cp .env.example .env.local   # fill MONGODB_URI + JWT_SECRET
npm run seed                 # load demo properties + users
npm run dev                  # http://localhost:3000
```

**Demo accounts** — `agent@nesthunt.dev` (publishes listings) · `user@nesthunt.dev` (saves favorites) · password `Demo1234!`

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve |
| `npm run seed` | Seed Atlas with realistic data |
| `npm test` | Vitest — geo-query, auth, favorites |
| `npm run lint` | ESLint |

See [`docs/PHASES.md`](docs/PHASES.md) for build progress and `docs/TECHNICAL.md` for the architecture deep-dive.
