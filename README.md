# NestHunt 🏡

Real-estate portal with **interactive map search**, geospatial filtering, and saved favorites. Browse homes for sale/rent on a split-view (cards ↔ map synced on hover), open immersive listing detail, and — as an agent — publish your own properties.

Part of [Luis Chiquito Vera's portfolio](https://luisgxz.github.io/portfolio/). Bilingual EN/ES.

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
