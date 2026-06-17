# NestHunt — Portal inmobiliario con mapas

Proyecto #8 del portfolio (tier 🟢 **Amplitud**: el diferenciador **React/Next + Node + MongoDB** fuera del núcleo Angular/.NET). Repo git propio en el workspace `C:\Emprendimiento\Portfolio`.

> **Next.js 16 tiene breaking changes** vs versiones previas. Ver `@AGENTS.md`: leer la guía en `node_modules/next/dist/docs/` antes de escribir código de Next.

## Al iniciar sesión
1. Leer `docs/PHASES.md`. No releer fases ✅.
2. Mockup: `../docs/portfolio-designs/08-nesthunt.html` · Estándares: sección 2 de `../docs/PORTFOLIO_PROJECTS.md`.
3. Reutilizar los **patrones** (no el código Angular) de FinPulse/MediTrack/FleetGo: i18n EN/ES a mano, /about a paridad de referencia, Capa de Demo Guiada (tour role-aware), api-error legible. Aquí se reimplementan en **React**.

## Stack real
- **Full-stack:** **Next.js 16 (App Router) + React 19 + TypeScript estricto + Tailwind v4** — front con SSR/RSC + Route Handlers (`src/app/api/*`) como API REST con capas limpias (route → service → repository → modelos Mongoose).
- **DB:** **MongoDB Atlas M0** (free) vía **Mongoose**, índice geoespacial `2dsphere` para búsqueda por mapa.
- **Mapas:** **Leaflet** + tiles **CARTO** (sin API key). Marcadores de precio sincronizados con las cards al hover.
- **Auth:** **JWT** (cookie httpOnly) + **bcrypt** + RBAC (`user` / `agent`). El agent publica/edita sus propiedades; el user guarda favoritos.
- **Deploy:** **Vercel Hobby** (free, login con GitHub) + **MongoDB Atlas M0**. Secretos en env vars de Vercel + `.env.local` (gitignored).

## Reglas del dominio
- Búsqueda geoespacial: `$geoWithin` por bounding box del mapa + filtros (precio, hab, baños, tipo, amenities). Paginación server-side.
- Una propiedad pertenece a un `agent`; solo su dueño la edita/borra (403 ajenas). El `user` solo lee y guarda favoritos.
- Favoritos por usuario (no duplicados). Estado `published`/`draft`.
- Precios y métricas con `tabular-nums` (font mono para cifras y códigos).

## Sistema de diseño (cálido/aspiracional, estilo Airbnb)
- Fuente: **Plus Jakarta Sans** (body) + mono para cifras. Paleta en `globals.css` (`@theme`):
  - `coral` 600 `#D96850` / 500 `#E07856` / 100 `#FBE9E2` / 50 `#FDF5F1` (acento, CTAs)
  - `sand` 50 `#FCFAF7` (bg) / 100 `#F6F1EA` / 200 `#EAE2D6` (bordes)
  - `earth` 900 `#33302B` (texto) / 700 `#56514A` / 500 `#7E776D` / 400 `#A39B8F`
  - `sage` 600 `#73876D` (secundario)
- Bordes redondeados generosos (`rounded-3xl` en cards), fotografía grande protagonista, microinteracciones (hover resalta pin en mapa, card `-translate-y`).

## Comandos
```bash
npm run dev        # http://localhost:3000
npm run build && npm start
npm run seed       # carga propiedades + usuarios demo en Atlas (script en scripts/seed.ts)
npm test           # Vitest — dominio crítico (geo-query, auth, favoritos)
npm run lint
```
Demo: `agent@nesthunt.dev` (publica) · `user@nesthunt.dev` (favoritos) / `Demo1234!`

## Convenciones
- TS estricto sin `any` injustificado; capas backend separadas (route handler delgado → service → repository → Mongoose model + DTO/validación con Zod).
- i18n EN/ES a mano en TODA pantalla (`LanguageProvider` + objetos de copy tipados), persistido en `localStorage`, auto-detección `navigator.language`.
- Estados loading/empty/error en toda vista; errores de formulario legibles (parsear el problema del API por campo).
- Evitar `cd X && <escritura>` en un mismo comando.
- Al cerrar cada fase: actualizar `docs/PHASES.md` y screenshots en 3 breakpoints (390/768/1280).
