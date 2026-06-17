# NestHunt — Technical deep-dive

A real-estate portal with map-based geospatial search, built to demonstrate the
**React / Node / MongoDB** stack end-to-end. This document is the interviewer
companion to the in-app [`/about`](https://github.com/LuisGxz/NestHunt) page.

---

## 1. Scope

- **Split-view search** — listing cards and an interactive map kept in sync:
  hovering a card highlights its map pin and vice-versa.
- **Geospatial search** — the listing query re-runs against the map's visible
  bounding box as the user pans/zooms, combined with filters (price, beds,
  type, amenities) and full server-side pagination.
- **Listing detail** — immersive gallery, specs, description, amenities and a
  neighborhood map; server-rendered with dynamic metadata.
- **Auth + RBAC** — two roles: *buyers* save favorites; *agents* publish, edit
  and delete their own listings (setting the location by dropping a map pin).
- **Bilingual EN/ES**, responsive across 3 breakpoints, with a role-aware
  guided-demo layer (orienting login, role badge, coach-mark tour, “how to
  explore” panel).

## 2. Stack

| Layer | Choice | Version |
|-------|--------|---------|
| Framework | Next.js (App Router) | 16 |
| UI | React + TypeScript (strict) + Tailwind | 19 / 5 / 4 |
| API | Next.js Route Handlers (layered) | — |
| Validation | Zod | 4 |
| Database | MongoDB Atlas + Mongoose | 7 / 9 |
| Auth | jose (JWT, HS256) + bcryptjs | 6 / 3 |
| Maps | Leaflet + react-leaflet + CARTO tiles | 1.9 / 5 |
| Tests | Vitest (unit) + Playwright (E2E) | 4 / 1.6 |
| Hosting | Vercel (Hobby) + MongoDB Atlas (M0) | free tier |

## 3. Architecture

A single Next.js application serves both the React UI (SSR for search and
listing pages) and the REST API (Route Handlers), so there's **one deploy and
one type system** end-to-end.

```
Browser — React 19 / Next.js client
  SSR pages · Leaflet map (CARTO) · providers: i18n / auth / favorites / tour
        │  fetch / SSR
        ▼
Route Handlers  /api/*          route → service → repository   (Zod at the edge)
        │  Mongoose
        ▼
MongoDB Atlas   listings + users + favorites      2dsphere geo-index · $geoWithin
```

The server code is split into clear layers under `src/server`:

- **Route handlers** (`src/app/api/**`) — thin; parse + validate input (Zod),
  call a service, shape the response. A single `handle()` wrapper maps thrown
  `ZodError`/`AuthError`/unexpected errors to a consistent
  `{ error: { message, fields } }` envelope.
- **Services** (`server/services`) — domain rules: ownership checks, draft
  visibility, favorite idempotency.
- **Repositories** (`server/repositories`) — all Mongo/Mongoose access,
  including the geospatial query builder. Returns lean docs mapped to DTOs.

### Design patterns

| Pattern | Where | Why |
|---------|-------|-----|
| Layered API | `src/server` (route → service → repository) | Thin handlers; isolate domain rules & data access for testability. |
| Repository + geo-query | `property.repository.ts` | Encapsulate Mongo and the `$geoWithin` box search behind one interface. |
| DTO + Zod validation | `server/dto/*` | Validate at the edge; return per-field error messages. |
| Provider / Context | `components/providers/*` | Cross-cutting client state: language, auth, favorites, tour. |
| `useSyncExternalStore` | language & media-query hooks | SSR-safe external state, no hydration mismatch / setState-in-effect. |
| Optimistic UI | `favorites-provider.tsx` | Toggle the heart instantly; revert on error. |
| Server Components + SSR | `app/page.tsx`, `property/[id]` | Fast first paint and crawlable listing pages. |

## 4. Auth & security

- **Stateless JWT** (HS256 via `jose`) stored in an **httpOnly, SameSite=Lax**
  cookie — unreachable from JS, mitigating XSS token theft.
- **bcrypt** password hashing. Login compares against a dummy hash when the
  account is missing and returns a single generic message, so it neither leaks
  which emails exist nor short-circuits the timing.
- **RBAC** enforced server-side: `requireRole("agent")` guards publish/edit
  routes, and the service verifies the listing's owner on every mutation
  (`403` on someone else's listing).
- **All input validated** server-side with Zod; field errors are surfaced
  individually in the UI, never a generic “something failed”.

## 5. Data integrity & domain rules

- A listing belongs to exactly one agent; ownership is checked on update/delete.
- **Draft** listings are excluded from public search and the public detail view
  — only the owner can load their own draft.
- **Favorites** use a unique compound index `(user, property)`, so saving is
  idempotent (upsert) — no duplicates even under double-clicks.
- Coordinates are stored as **GeoJSON `Point`** validated to `[lng, lat]`.

## 6. Maps & geospatial

- A **`2dsphere`** index powers `$geoWithin: { $box: [[swLng,swLat],[neLng,neLat]] }`
  queries that map exactly to the visible map rectangle.
- **Leaflet** with free **CARTO** light tiles (no API key). Price pins are
  custom `divIcon` markers; hovering a pin highlights the matching card and
  vice-versa, with the active pin lifted via `zIndexOffset`.
- Agents set a listing's location by clicking or dragging a pin on a Leaflet
  map; the form stores the resulting `lat/lng`.
- The search map is **mounted only when visible** (`useMediaQuery` + the mobile
  list/map toggle): a hidden, zero-size Leaflet map reports a degenerate
  bounding box that would otherwise wipe the results.

## 7. Performance

- **Server-side pagination** + load-more; map searches are **debounced** (280 ms)
  and stale responses discarded via a request counter.
- The Mongoose connection is **cached on `globalThis`** to survive serverless
  cold starts and stay within Atlas M0's connection limit.
- **Indexed** fields (`price`, `bedrooms`, `listingType`, `propertyType`,
  `status`, `2dsphere`); reads are `.lean()` and mapped to slim DTOs.
- The Leaflet map is **code-split** (`dynamic(..., { ssr: false })`) so it never
  blocks first paint or breaks SSR.
- Respects `prefers-reduced-motion`; fonts via `next/font`.

## 8. Testing

- **Unit (Vitest)** — the critical domain with no DB dependency:
  - JWT sign/verify: round-trip, tampered token, garbage input.
  - bcrypt hash/verify.
  - DTO validation (register/login field errors).
  - **Geo-filter builder**: asserts the exact `$geoWithin $box`, price range,
    `$all` amenities and case-insensitive `$or` text search are constructed.
- **E2E (Playwright)** — full user journeys, each asserting **zero console
  errors** (`console.error` + `pageerror`):
  - Guest browses, filters, opens a listing detail.
  - Buyer signs in, saves a favorite, sees it on the Saved page.
  - Agent publishes a listing, then deletes it (cleanup).
  - The first-visit guided tour appears and is dismissable.
- **CI** runs lint + unit tests + build on every push/PR.

## 9. Conscious trade-offs

- **Gradient photo placeholders** instead of hosted images — keeps the demo free
  and on-brand without an image pipeline or storage. The `ListingPhoto` shape
  (`{ gradient, label }`) leaves an obvious seam to swap in real URLs.
- **API in Next.js Route Handlers** rather than a standalone Node/Nest service —
  for this scope it keeps one deploy and one type system while preserving the
  same clean layering a separate API would have.
- **Bounding-box (`$geoWithin $box`)** rather than radius (`$near`) search —
  it matches the visible map rectangle exactly, which is what users reason about.
- **No image upload / payments** — out of scope for a portfolio demo.

## 10. What I'd build next

- Real image upload (S3/R2) behind the existing `ListingPhoto` seam, with blur
  placeholders.
- Saved searches + email alerts when new listings match a buyer's filters.
- Map clustering for dense areas and a `$near` "search this point" mode.
- Agent analytics (views, saves) and a messaging thread for tour requests.
- Rate limiting on auth/write endpoints and refresh-token rotation.
