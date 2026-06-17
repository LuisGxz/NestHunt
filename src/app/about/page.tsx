"use client";

import Link from "next/link";
import {
  Home,
  ExternalLink,
  Code2,
  Layers,
  ShieldCheck,
  Database,
  MapPin,
  Gauge,
  FlaskConical,
  Scale,
  FileText,
} from "lucide-react";
import { useCopy } from "@/components/providers/language-provider";
import type { Dict } from "@/lib/i18n";

const STACK = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind v4",
  "MongoDB Atlas",
  "Mongoose",
  "Leaflet",
  "JWT + bcrypt",
  "Zod",
  "Vitest",
];

const SOURCE_URL = "https://github.com/LuisGxz/NestHunt";

export default function AboutPage() {
  const t = useCopy(COPY);
  return (
    <main className="flex-1">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-coral-50 px-3 py-1.5 text-xs font-bold text-coral-600">
          <Home className="h-3.5 w-3.5" />
          {t.tag}
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t.title}
        </h1>
        <p className="mt-3 text-lg text-earth-600">{t.lead}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {STACK.map((s) => (
            <span
              key={s}
              className="rounded-full border border-sand-200 bg-white px-3 py-1 text-xs font-semibold text-earth-700"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-coral-600 active:scale-[0.98]"
          >
            <ExternalLink className="h-4 w-4" />
            {t.tryDemo}
          </Link>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-earth-900 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-sand-100"
          >
            <Code2 className="h-4 w-4" />
            {t.sourceCode}
          </a>
        </div>

        {/* Demo credentials */}
        <div className="mt-6 rounded-2xl border border-dashed border-sand-200 bg-white p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-earth-400">
            {t.demoCreds}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <code className="rounded-xl bg-sand-100 px-3 py-2 text-xs font-semibold">
              🏷️ agent@nesthunt.dev
            </code>
            <code className="rounded-xl bg-sand-100 px-3 py-2 text-xs font-semibold">
              ❤️ user@nesthunt.dev
            </code>
          </div>
          <p className="mt-2 text-[11px] text-earth-400">{t.demoPass}</p>
        </div>

        {/* Scope */}
        <Section icon={Layers} title={t.scopeTitle}>
          <ul className="space-y-1.5">
            {t.scope.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Architecture */}
        <Section icon={Layers} title={t.archTitle}>
          <p className="mb-4 text-earth-600">{t.archLead}</p>
          <Diagram t={t} />
        </Section>

        {/* Patterns table */}
        <Section icon={Layers} title={t.patternsTitle}>
          <div className="overflow-x-auto rounded-2xl border border-sand-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand-100 text-xs uppercase tracking-wide text-earth-500">
                <tr>
                  <th className="px-4 py-2.5 font-bold">{t.colPattern}</th>
                  <th className="px-4 py-2.5 font-bold">{t.colWhere}</th>
                  <th className="px-4 py-2.5 font-bold">{t.colWhy}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {t.patterns.map((row) => (
                  <tr key={row[0]} className="align-top">
                    <td className="px-4 py-3 font-semibold">{row[0]}</td>
                    <td className="px-4 py-3 font-mono text-xs text-earth-500">
                      {row[1]}
                    </td>
                    <td className="px-4 py-3 text-earth-600">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* Auth & security */}
        <Section icon={ShieldCheck} title={t.authTitle}>
          <ul className="space-y-1.5">
            {t.auth.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Data integrity / domain rules */}
        <Section icon={Database} title={t.dataTitle}>
          <ul className="space-y-1.5">
            {t.data.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Maps / geospatial (domain-specific) */}
        <Section icon={MapPin} title={t.geoTitle}>
          <ul className="space-y-1.5">
            {t.geo.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Performance */}
        <Section icon={Gauge} title={t.perfTitle}>
          <ul className="space-y-1.5">
            {t.perf.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Testing */}
        <Section icon={FlaskConical} title={t.testTitle}>
          <ul className="space-y-1.5">
            {t.testing.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        {/* Trade-offs */}
        <Section icon={Scale} title={t.tradeoffsTitle}>
          <ul className="space-y-1.5">
            {t.tradeoffs.map((x) => (
              <Bullet key={x}>{x}</Bullet>
            ))}
          </ul>
        </Section>

        <div className="mt-8 flex items-center gap-2 rounded-2xl border border-sand-200 bg-white p-4 text-sm">
          <FileText className="h-4 w-4 shrink-0 text-coral-600" />
          <span>
            {t.technicalNote}{" "}
            <a
              href={`${SOURCE_URL}/blob/main/docs/TECHNICAL.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-coral-600 underline-offset-2 hover:underline"
            >
              docs/TECHNICAL.md
            </a>
            .
          </span>
        </div>
      </div>
    </main>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Layers;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold tracking-tight">
        <Icon className="h-5 w-5 text-coral-600" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5 text-earth-700">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" />
      <span>{children}</span>
    </li>
  );
}

function Diagram({ t }: { t: (typeof COPY)["en"] }) {
  const box = "rounded-2xl border border-sand-200 bg-white px-4 py-3 text-center";
  const arrow = "text-center font-mono text-earth-400";
  return (
    <div className="space-y-2 rounded-2xl bg-sand-100 p-5 text-sm font-semibold">
      <div className={box}>
        {t.dgBrowser}
        <span className="mt-0.5 block text-xs font-normal text-earth-500">
          {t.dgBrowserSub}
        </span>
      </div>
      <div className={arrow}>↓ fetch / SSR</div>
      <div className={box}>
        {t.dgApi}
        <span className="mt-0.5 block text-xs font-normal text-earth-500">
          route → service → repository · Zod
        </span>
      </div>
      <div className={arrow}>↓ Mongoose</div>
      <div className={box}>
        {t.dgDb}
        <span className="mt-0.5 block text-xs font-normal text-earth-500">
          2dsphere geo-index · $geoWithin
        </span>
      </div>
      <p className="pt-1 text-center text-xs font-normal text-earth-400">
        {t.dgSide}
      </p>
    </div>
  );
}

const COPY: Dict<{
  tag: string; title: string; lead: string;
  tryDemo: string; sourceCode: string; demoCreds: string; demoPass: string;
  scopeTitle: string; scope: string[];
  archTitle: string; archLead: string;
  dgBrowser: string; dgBrowserSub: string; dgApi: string; dgDb: string; dgSide: string;
  patternsTitle: string; colPattern: string; colWhere: string; colWhy: string; patterns: [string, string, string][];
  authTitle: string; auth: string[];
  dataTitle: string; data: string[];
  geoTitle: string; geo: string[];
  perfTitle: string; perf: string[];
  testTitle: string; testing: string[];
  tradeoffsTitle: string; tradeoffs: string[];
  technicalNote: string;
}> = {
  en: {
    tag: "About this project",
    title: "NestHunt — real-estate search on the map",
    lead: "A full-stack real-estate portal: browse homes on a synced split-view map, filter geospatially, save favorites, and — as an agent — publish your own listings.",
    tryDemo: "Try the demo",
    sourceCode: "Source code",
    demoCreds: "Demo accounts",
    demoPass: "Password for both: Demo1234!",
    scopeTitle: "Scope",
    scope: [
      "Split-view search: listing cards and an interactive map that stay in sync (hover a card → its pin highlights, and vice-versa).",
      "Geospatial search that re-queries as you pan/zoom the map, plus filters for price, beds, type and amenities.",
      "Immersive listing detail with gallery, specs, description and a neighborhood map.",
      "JWT auth with two roles: buyers save favorites; agents publish, edit and manage their own listings.",
      "Fully bilingual (EN/ES) and responsive, with a role-aware guided demo layer.",
    ],
    archTitle: "Architecture",
    archLead:
      "One Next.js app serves both the React UI (with SSR for search and listing pages) and the REST API as Route Handlers, organized in clean layers. MongoDB Atlas stores listings with a geospatial index.",
    dgBrowser: "Browser — React 19 / Next.js client",
    dgBrowserSub: "SSR pages · Leaflet map (CARTO tiles) · i18n / auth / favorites / tour providers",
    dgApi: "Route Handlers (/api/*)",
    dgDb: "MongoDB Atlas (Mongoose)",
    dgSide: "Auth: JWT in an httpOnly cookie (jose) · passwords hashed with bcrypt",
    patternsTitle: "Design patterns",
    colPattern: "Pattern",
    colWhere: "Where",
    colWhy: "Why",
    patterns: [
      ["Layered API", "src/server (route → service → repository)", "Keep handlers thin; isolate domain rules and data access for testability."],
      ["Repository + geo-query", "property.repository.ts", "Encapsulate Mongo and the $geoWithin bounding-box search behind one interface."],
      ["DTO + Zod validation", "server/dto/*", "Validate input at the edge and return per-field error messages the UI can show."],
      ["Provider / Context", "components/providers/*", "Cross-cutting client state: language, auth, favorites and the guided tour."],
      ["useSyncExternalStore", "language & media-query hooks", "SSR-safe external state with no hydration mismatch or setState-in-effect."],
      ["Optimistic UI", "favorites-provider.tsx", "Toggle the heart instantly and revert on error for snappy feedback."],
      ["Server Components + SSR", "app/page.tsx, property/[id]", "Fast first paint and crawlable listing pages."],
    ],
    authTitle: "Auth & security",
    auth: [
      "Stateless JWT (HS256, jose) stored in an httpOnly, SameSite=Lax cookie — not reachable from JS.",
      "Passwords hashed with bcrypt; login uses a constant-time compare and a uniform error to avoid leaking which accounts exist.",
      "RBAC: only agents reach publish/edit endpoints, and an agent can only mutate their own listings (403 on others).",
      "All input validated server-side with Zod; errors surface per-field, never a generic failure.",
    ],
    dataTitle: "Data integrity & domain rules",
    data: [
      "Listings belong to one agent; ownership is enforced on every update and delete.",
      "Draft listings are hidden from public search and only visible to their owner.",
      "Favorites use a unique (user, property) index, so saving is idempotent — no duplicates.",
      "Property coordinates are stored as GeoJSON Points validated to [lng, lat].",
    ],
    geoTitle: "Maps & geospatial",
    geo: [
      "A 2dsphere index powers $geoWithin bounding-box queries as the user pans the map.",
      "Leaflet with free CARTO tiles (no API key); price pins are custom markers synced to the list on hover.",
      "Agents set a listing's location by dropping or dragging a pin on a Leaflet map.",
      "The map is mounted only when visible — a hidden, zero-size map would otherwise wipe results.",
    ],
    perfTitle: "Performance",
    perf: [
      "Server-side pagination + load-more; map searches are debounced and stale responses discarded.",
      "Mongoose connection cached on globalThis to survive serverless cold starts (Atlas connection limits).",
      "Indexed queries (price, beds, type, status, 2dsphere) and lean reads mapped to slim DTOs.",
      "The Leaflet map is code-split (dynamic import, ssr:false) so it never blocks first paint.",
    ],
    testTitle: "Testing",
    testing: [
      "Vitest unit tests for the critical domain: JWT sign/verify (round-trip, tamper, garbage), bcrypt hashing, DTO validation, and the geo-filter builder.",
      "The geo-filter test asserts the exact $geoWithin $box, price range, $all amenities and text $or are constructed correctly.",
      "An end-to-end Playwright pass exercises the guest → login → favorite → publish flow and fails on any console error.",
    ],
    tradeoffsTitle: "Conscious trade-offs",
    tradeoffs: [
      "Listing photos are styled gradient placeholders, not hosted images — it keeps the demo free and on-brand without an image pipeline.",
      "The API lives in Next.js Route Handlers rather than a separate service; for this scope it keeps one deploy and one type system, with the same clean layering a standalone Node API would have.",
      "Geospatial search uses a bounding box ($geoWithin $box) rather than radius ($near) because it maps exactly to the visible map rectangle.",
      "No image upload or payments — out of scope for a portfolio demo; the architecture leaves clear seams to add them.",
    ],
    technicalNote: "Full interviewer deep-dive in",
  },
  es: {
    tag: "Acerca de este proyecto",
    title: "NestHunt — búsqueda inmobiliaria en el mapa",
    lead: "Portal inmobiliario full-stack: explora casas en un split-view con mapa sincronizado, filtra geoespacialmente, guarda favoritos y —como agente— publica tus propias propiedades.",
    tryDemo: "Probar la demo",
    sourceCode: "Código fuente",
    demoCreds: "Cuentas demo",
    demoPass: "Contraseña para ambas: Demo1234!",
    scopeTitle: "Alcance",
    scope: [
      "Búsqueda split-view: las cards y un mapa interactivo se mantienen sincronizados (hover en una card → se resalta su pin, y viceversa).",
      "Búsqueda geoespacial que re-consulta al mover/hacer zoom en el mapa, más filtros de precio, habitaciones, tipo y comodidades.",
      "Detalle inmersivo con galería, specs, descripción y mapa de la zona.",
      "Auth JWT con dos roles: el comprador guarda favoritos; el agente publica, edita y gestiona sus propiedades.",
      "Totalmente bilingüe (EN/ES) y responsive, con una capa de demo guiada según el rol.",
    ],
    archTitle: "Arquitectura",
    archLead:
      "Una sola app Next.js sirve la UI React (con SSR en búsqueda y detalle) y la API REST como Route Handlers, organizada en capas limpias. MongoDB Atlas guarda las propiedades con un índice geoespacial.",
    dgBrowser: "Navegador — cliente React 19 / Next.js",
    dgBrowserSub: "Páginas SSR · mapa Leaflet (tiles CARTO) · providers de i18n / auth / favoritos / tour",
    dgApi: "Route Handlers (/api/*)",
    dgDb: "MongoDB Atlas (Mongoose)",
    dgSide: "Auth: JWT en cookie httpOnly (jose) · contraseñas con bcrypt",
    patternsTitle: "Patrones de diseño",
    colPattern: "Patrón",
    colWhere: "Dónde",
    colWhy: "Por qué",
    patterns: [
      ["API por capas", "src/server (route → service → repository)", "Handlers delgados; aísla reglas de dominio y acceso a datos para testear."],
      ["Repository + geo-query", "property.repository.ts", "Encapsula Mongo y la búsqueda $geoWithin por bounding box tras una interfaz."],
      ["DTO + validación Zod", "server/dto/*", "Valida la entrada en el borde y devuelve errores por campo que la UI muestra."],
      ["Provider / Context", "components/providers/*", "Estado cliente transversal: idioma, auth, favoritos y el tour guiado."],
      ["useSyncExternalStore", "hooks de idioma y media-query", "Estado externo SSR-safe sin desajuste de hidratación ni setState-en-effect."],
      ["UI optimista", "favorites-provider.tsx", "El corazón cambia al instante y revierte si falla, para feedback ágil."],
      ["Server Components + SSR", "app/page.tsx, property/[id]", "Primer pintado rápido y páginas de detalle indexables."],
    ],
    authTitle: "Auth y seguridad",
    auth: [
      "JWT sin estado (HS256, jose) en cookie httpOnly y SameSite=Lax — inaccesible desde JS.",
      "Contraseñas con bcrypt; el login compara en tiempo constante y devuelve un error uniforme para no filtrar qué cuentas existen.",
      "RBAC: solo los agentes llegan a publicar/editar, y cada agente solo modifica sus propias propiedades (403 en ajenas).",
      "Toda la entrada validada en servidor con Zod; los errores salen por campo, nunca un fallo genérico.",
    ],
    dataTitle: "Integridad de datos y reglas de dominio",
    data: [
      "Cada propiedad pertenece a un agente; la propiedad se verifica en cada update y delete.",
      "Los borradores quedan fuera de la búsqueda pública y solo los ve su dueño.",
      "Los favoritos usan un índice único (user, property), así guardar es idempotente — sin duplicados.",
      "Las coordenadas se guardan como GeoJSON Point validado a [lng, lat].",
    ],
    geoTitle: "Mapas y geoespacial",
    geo: [
      "Un índice 2dsphere alimenta las consultas $geoWithin por bounding box al mover el mapa.",
      "Leaflet con tiles CARTO gratis (sin API key); los pines de precio son marcadores propios sincronizados con la lista al hover.",
      "El agente fija la ubicación colocando o arrastrando un pin en un mapa Leaflet.",
      "El mapa se monta solo cuando es visible — uno oculto de tamaño cero borraría los resultados.",
    ],
    perfTitle: "Performance",
    perf: [
      "Paginación server-side + load-more; las búsquedas por mapa van con debounce y se descartan respuestas obsoletas.",
      "Conexión Mongoose cacheada en globalThis para sobrevivir cold starts serverless (límites de conexión de Atlas).",
      "Consultas indexadas (precio, habitaciones, tipo, estado, 2dsphere) y lecturas lean mapeadas a DTOs ligeros.",
      "El mapa Leaflet va en code-split (dynamic import, ssr:false) para no bloquear el primer pintado.",
    ],
    testTitle: "Testing",
    testing: [
      "Tests unitarios Vitest del dominio crítico: JWT firmar/verificar (round-trip, manipulado, basura), hashing bcrypt, validación de DTOs y el constructor del geo-filtro.",
      "El test del geo-filtro verifica que se construyen exactamente el $geoWithin $box, el rango de precio, $all de amenities y el $or de texto.",
      "Un pase E2E con Playwright recorre el flujo invitado → login → favorito → publicar y falla ante cualquier error de consola.",
    ],
    tradeoffsTitle: "Trade-offs conscientes",
    tradeoffs: [
      "Las fotos son placeholders de gradiente, no imágenes hospedadas — mantiene la demo gratis y on-brand sin un pipeline de imágenes.",
      "La API vive en Route Handlers de Next.js y no en un servicio aparte; para este alcance mantiene un solo deploy y un solo sistema de tipos, con las mismas capas limpias de una API Node independiente.",
      "La búsqueda geoespacial usa bounding box ($geoWithin $box) en vez de radio ($near) porque calza exacto con el rectángulo visible del mapa.",
      "Sin subida de imágenes ni pagos — fuera del alcance de una demo de portfolio; la arquitectura deja costuras claras para añadirlos.",
    ],
    technicalNote: "Deep-dive completo para entrevistadores en",
  },
};
