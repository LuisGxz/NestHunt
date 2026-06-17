# NestHunt — Plan de fases

Portal inmobiliario con búsqueda por mapa. **Next.js 16 (App Router) + React 19 + TS estricto + Tailwind v4 + MongoDB Atlas (Mongoose) + Leaflet**, deploy en **Vercel Hobby + Atlas M0** (todo free). Ver `CLAUDE.md` para stack y reglas, y la sección 2 de `../docs/PORTFOLIO_PROJECTS.md` para los estándares no negociables.

Vara de calidad: **FinPulse** (/about, demo guiada, i18n, E2E estricto). Cada fase de UI cierra con screenshots en 390/768/1280 y 0 console.error.

---

## Fase 0 — Setup ✅
- [x] Scaffold Next.js 16 (App Router, TS, Tailwind v4, src-dir, eslint, turbopack).
- [x] CLAUDE.md + PHASES.md del proyecto.
- [x] Sistema de diseño en `globals.css` (paleta NestHunt + Plus Jakarta Sans + mono).
- [x] Deps: mongoose, bcryptjs, jose (JWT), zod, leaflet/react-leaflet, lucide-react, vitest, tsx.
- [x] `lib/env` (zod) + `lib/db` (Mongoose serverless-safe). `.env.local` + `.env.example`, README inicial. Build verde.

## Fase 1 — Backend: datos y dominio ✅
- [x] Conexión Mongoose con cache global (serverless-safe) — `lib/db`.
- [x] Modelos: `User`, `Property` (GeoJSON Point + `2dsphere`), `Favorite` (índice único user+property).
- [x] DTOs/validación Zod (`server/dto/property.dto`). Repositories (`property` con geo-query `$geoWithin $box` + paginación + sort; `favorite` idempotente). Mapper a DTO.
- [x] Seed script: 25 propiedades realistas (Asheville NC, coords por barrio) + 3 usuarios demo (2 agents + user). `npm run seed` (carga real diferida a Atlas, Fase 10). Build + lint verdes.

## Fase 2 — Auth (JWT + RBAC) ✅
- [x] Register/login: bcrypt (timing-safe compare), JWT `jose` HS256 7d, cookie httpOnly. Logout.
- [x] `lib/jwt` (sign/verify), `lib/auth` (getSession/requireSession/requireRole, AuthError con fields), `lib/api` (envelope `{error:{message,fields}}` + `handle` que mapea Zod/Auth/500).
- [x] Route handlers `/api/auth/{register,login,logout,me}` con errores legibles por campo.
- [x] Tests (13): JWT round-trip/tamper/garbage, bcrypt, validación DTO, geo-filter. Build+lint verdes.

## Fase 3 — API de propiedades y favoritos ✅
- [x] `GET /api/properties` (geo bbox + filtros + paginación + sort), `GET /api/properties/[id]` (draft solo dueño), `GET /api/properties/mine`.
- [x] `POST/PATCH/DELETE /api/properties[/id]` (agent; ownership → 403 ajenas) vía `propertyService`.
- [x] Favoritos: `GET /api/favorites` (items), `GET /api/favorites/ids`, `POST /api/favorites`, `DELETE /api/favorites/[id]` (upsert idempotente).
- [x] 11 rutas compilan; servicios con capas limpias. (Tests de servicio con DB → cubiertos por E2E en prod, Fase 10.)

## Fase 4 — Frontend foundation ✅
- [x] `LanguageProvider` (EN/ES, localStorage, `navigator.language`, sin hydration mismatch) + `useCopy` + `LangToggle`. Helpers `formatPrice/Number`.
- [x] `AuthProvider` (me/login/register/logout) + `FavoritesProvider` (ids + toggle optimista) + `api-client` (`ApiError` con fields, `isInfra`).
- [x] Header sticky con paleta, avatar+menú rol, nav (Saved/About/My listings), favicon (pendiente icono propio → Fase 9). Layout envuelve Providers+Header.
- [x] Primitivas: `Photo` (gradiente sin layout shift), `Skeleton`, `Spinner`, `EmptyState`, `ErrorState`. `prefers-reduced-motion` global. Build verde, home 200.

## Fase 5 — Pantalla 1: Búsqueda split-view ✅
- [x] Lista de cards (SSR inicial vía server component) + mapa Leaflet (tiles CARTO, sin key) sincronizado hover card ↔ pin de precio.
- [x] Filtros: segmentado Buy/Rent/All + popovers precio/hab/tipo/amenities (chips), contador, clear. Mapa colapsable en móvil (botón flotante list/map).
- [x] Búsqueda al mover el mapa (bbox `$geoWithin`, debounce 280ms, stale-guard) + load-more. Mapa montado solo si visible (fix bounds 0 en móvil).
- [x] Screenshots 390/768/1280 verificados (split-view / 2-col / 1-col), 0 console.error. Datos reales vía Docker Mongo local + seed.
- **Tooling:** `scripts/shots.mjs` (headless-shell de esta máquina: requiere scroll-repaint, fullPage, y SIN `page.on(console/pageerror)` o el render sale en blanco — console-errors se chequean en el E2E).

## Fase 6 — Pantalla 2: Detalle de propiedad ✅
- [x] `/property/[id]` SSR + `generateMetadata` dinámico + `notFound()`. Galería (facade grande + tiles + "+N"), specs, descripción, amenities, mapa de zona (pin coral, Leaflet) y card de contacto sticky.
- [x] Guardar favorito (gating a /login), "Request a tour"/"Ask a question" → modal demo bilingüe. Draft solo visible para el dueño.
- [x] Screenshots 390/768/1280 verificados (galería, specs, mapa, contacto). 0 console.error.
- **Screenshot recipe (headless-shell de esta máquina):** esperar ~5s (tiles), fullPage, browser fresco por proceso, SIN listeners. Ver `scripts/shots.mjs`.

## Fase 7 — Auth UI + favoritos + publicar ✅
- [x] `/login` orientador (qué es + roles + tip cross-rol + quick-fill demo) con login/registro, errores por campo. `/saved` (gating auth, grid favoritos, empty que enseña).
- [x] Panel agent `/agent` (listings, badge draft/published, editar/borrar) + `/agent/new` y `/agent/[id]/edit` con `PropertyForm` (secciones, **LocationPicker** Leaflet click/drag, amenities, fotos-gradiente, status).
- [x] RBAC visible (agent ve "Mis propiedades", user ve "Guardados"); ownership en edit (403/redirect ajenas). Flujo verificado funcionalmente (login→dashboard→form, 0 errores).
- [x] Screenshots 390/desktop verificados (login, saved, agent, new form).
- **Fix clave:** `scripts/shots.mjs` fallaba por **MSYS path conversion** del arg `/ruta` (git-bash lo volvía ruta Windows → URL inválida → captura en blanco). Solución: `MSYS_NO_PATHCONV=1` (en `npm run shots`). Era la causa real de todos los "blancos", no GPU/listeners.

## Fase 8 — Capa de Demo Guiada + /about ✅
- [x] 6 piezas: login orientador (F7) · `RoleBadge` "Demo · {rol}" con can/can't (RBAC) · tour coach-marks por rol (`TourProvider`+`CoachMark` spotlight, auto-arranque, replay) en search y /agent · panel "Cómo explorar" (`HelpLauncher`, aha cross-rol primero + escenarios + replay) · empty states que enseñan (F7) · hint cross-rol.
- [x] `/about` pública a paridad FinPulse (bilingüe): lead+chips+botones+credenciales · Alcance · Arquitectura+diagrama · Tabla de patrones · Auth/seguridad · Integridad/dominio · Mapas/geo · Performance · Testing · Trade-offs + link a TECHNICAL.md.
- [x] Verificado funcional+visual (tour spotlight, role badge, help panel, /about). lucide v1 sin icono `Github` → `Code2`. Tour usa `data-tour` + auto-start con delay (sin set-state-in-effect).

## Fase 9 — Pulido + tests + docs ✅
- [x] Responsive verificado 3 breakpoints en todas las pantallas (search/detail/login/saved/agent/new/about/tour). Animaciones + `prefers-reduced-motion`. 0 console.error.
- [x] **E2E Playwright** (4 tests): guest browse+detail, buyer favorito→saved, agent publicar→borrar, tour aparece+descartable. Cada test falla ante cualquier `console.error`/`pageerror`. Fix: posicionamiento de la card del coach-mark (clamp a viewport).
- [x] `docs/TECHNICAL.md` (deep-dive) + README con capturas. **CI** `.github/workflows/ci.yml` (lint+unit+build). gitignore de artefactos Playwright.

## Fase 10 — Deploy + entrega (autónomo ✅ / manual ⏳)
- [x] Repo GitHub público `LuisGxz/NestHunt` creado + push (rama master). **CI verde**.
- [x] Card del portfolio actualizada (`website/src/data/site.ts`, stack real + source) — en "soon" hasta verificar prod.
- [x] `docs/DEPLOY.md` con pasos manuales + `JWT_SECRET` generado.
- [ ] ⏳ **Manual (usuario):** crear cluster **Atlas M0** + dar el URI · **Vercel** (importar repo + env vars + deploy). Ver `docs/DEPLOY.md`.
- [ ] Tras eso (yo): seed en Atlas · **E2E en producción** (0 console.error) · flip card a "live" + URL · actualizar tabla del CLAUDE.md del workspace.

---

### Estado actual: **Fases 0–9 ✅ · F10 autónomo ✅ · esperando deploy manual (Atlas + Vercel)**
