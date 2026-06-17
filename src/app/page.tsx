import { Home, MapPin } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex-1 grid place-items-center px-6 py-20">
      <div className="max-w-xl text-center">
        <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-coral-500 shadow-lg shadow-coral-500/20">
          <Home className="h-7 w-7 text-white" strokeWidth={2.2} />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">NestHunt</h1>
        <p className="mt-3 text-earth-500">
          Find your next home on an interactive map. Filters, geospatial search,
          and saved favorites.
        </p>
        <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-4 py-2 font-mono text-xs text-earth-500">
          <MapPin className="h-3.5 w-3.5 text-coral-600" />
          Scaffolding · Phase 0
        </p>
      </div>
    </main>
  );
}
