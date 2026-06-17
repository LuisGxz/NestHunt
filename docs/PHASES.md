# NestHunt — Plan de fases

Portal inmobiliario con búsqueda por mapa. **Next.js 16 (App Router) + React 19 + TS estricto + Tailwind v4 + MongoDB Atlas (Mongoose) + Leaflet**, deploy en **Vercel Hobby + Atlas M0** (todo free). Ver `CLAUDE.md` para stack y reglas, y la sección 2 de `../docs/PORTFOLIO_PROJECTS.md` para los estándares no negociables.

Vara de calidad: **FinPulse** (/about, demo guiada, i18n, E2E estricto). Cada fase de UI cierra con screenshots en 390/768/1280 y 0 console.error.

---

## Fase 0 — Setup ✅
- [x] Scaffold Next.js 16 (App Router, TS, Tailwind v4, src-dir, eslint, turbopack).
- [x] CLAUDE.md + PHASES.md del proyecto.
- [ ] Sistema de diseño en `globals.css` (paleta NestHunt + Plus Jakarta Sans + mono).
- [ ] Estructura de carpetas (lib/db, lib/auth, models, server/services, server/repositories, components).
- [ ] Deps: mongoose, bcryptjs, jose (JWT), zod, leaflet/react-leaflet, lucide-react, vitest.
- [ ] `.env.local` + `.env.example`, `.gitignore` (ya cubre .env*), README inicial.

## Fase 1 — Backend: datos y dominio
- [ ] Conexión Mongoose con cache global (serverless-safe).
- [ ] Modelos: `User` (role user/agent, passwordHash), `Property` (location GeoJSON Point + 2dsphere index, precio, hab, baños, sqft, tipo, amenities, fotos, agentId, status), `Favorite` (userId+propertyId único).
- [ ] DTOs/validación Zod. Repositories (PropertyRepository con geo-query `$geoWithin`, paginación).
- [ ] Seed script: ~30 propiedades realistas (Asheville NC, coords reales por barrio) + 2 usuarios demo. `npm run seed`.

## Fase 2 — Auth (JWT + RBAC)
- [ ] Register/login: bcrypt, JWT firmado con `jose`, cookie httpOnly. Logout.
- [ ] Helper `getSession()` server-side + `requireRole`. Middleware de rutas protegidas.
- [ ] Route handlers `/api/auth/*` con errores legibles (Zod → mensajes por campo).
- [ ] Tests: hash/verify, emisión/validación JWT, RBAC.

## Fase 3 — API de propiedades y favoritos
- [ ] `GET /api/properties` (geo bbox + filtros + paginación), `GET /api/properties/:id`.
- [ ] `POST/PATCH/DELETE /api/properties` (solo agent dueño → 403 ajenas).
- [ ] `GET/POST/DELETE /api/favorites` (user).
- [ ] Tests de geo-query, ownership, favoritos sin duplicados.

## Fase 4 — Frontend foundation
- [ ] LanguageProvider (EN/ES a mano, localStorage, navigator.language) + LangToggle.
- [ ] AuthProvider (sesión cliente), api client con manejo de errores tipado (api-error).
- [ ] Header/layout con paleta NestHunt, fuentes, favicon propio.
- [ ] Estados base: skeletons, empty, error con retry. Respeta prefers-reduced-motion.

## Fase 5 — Pantalla 1: Búsqueda split-view
- [ ] Lista de cards (SSR inicial) + mapa Leaflet sincronizado (hover card ↔ pin).
- [ ] Filtros como chips/sliders (precio, hab, tipo, amenities). Mapa colapsable en móvil.
- [ ] Buscar al mover el mapa (bbox). Paginación / infinite scroll.

## Fase 6 — Pantalla 2: Detalle de propiedad
- [ ] Galería inmersiva, specs, descripción, mapa de zona con POIs, card de contacto sticky.
- [ ] Guardar favorito, "Request a tour" (modal demo). SSR + metadata dinámica.

## Fase 7 — Auth UI + favoritos + publicar
- [ ] Login/registro (orientador), página de guardados, panel agent para publicar/editar propiedad (form con upload de fotos por URL/placeholder).
- [ ] RBAC visible: agent ve "Mis propiedades"; user ve "Guardados".

## Fase 8 — Capa de Demo Guiada + /about
- [ ] Login orientador, badge de rol (qué puede/no), tour coach-marks por rol, panel "Cómo explorar", empty states que enseñan, hint cross-rol ("publica como agent y búscala en el mapa como user").
- [ ] `/about` pública a paridad FinPulse (bilingüe): lead+chips+botones+credenciales · Alcance · Arquitectura+diagrama · Tabla de patrones · Auth/seguridad · Integridad/dominio · Mapas/geo · Performance · Testing · Trade-offs + link a TECHNICAL.md.

## Fase 9 — Pulido + tests + docs
- [ ] Responsive real 3 breakpoints (screenshots Playwright), animaciones, microdetalles, 0 console.error.
- [ ] Lighthouse > 90. README con capturas + `docs/TECHNICAL.md`. CI (lint+build+test).
- [ ] E2E Playwright (flujo guest→login→favorito→publicar; test del tour; falla con cualquier console.error).

## Fase 10 — Deploy + entrega
- [ ] Atlas M0 (cluster + user + IP allowlist + URI), seed en prod.
- [ ] Vercel Hobby (conectar repo GitHub, env vars). Deploy.
- [ ] E2E en producción (0 errores de consola). Card en `website/src/data/site.ts`.
- [ ] Actualizar tabla de estado en el CLAUDE.md del workspace + memoria.

---

### Estado actual: **Fase 0 en curso**
