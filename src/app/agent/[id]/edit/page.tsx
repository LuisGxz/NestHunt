"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCopy } from "@/components/providers/language-provider";
import { apiFetch } from "@/lib/api-client";
import { PropertyForm } from "@/components/agent/property-form";
import { Spinner, ErrorState } from "@/components/ui/states";
import type { Dict } from "@/lib/i18n";
import type { PropertyDTO } from "@/lib/types";

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const t = useCopy(COPY);

  const [property, setProperty] = useState<PropertyDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "agent")) {
      router.replace(`/login?from=/agent/${id}/edit`);
    }
  }, [authLoading, user, router, id]);

  // State only updates after the await — no setState-in-effect. loading starts
  // true via useState, so no synchronous reset is needed here.
  useEffect(() => {
    if (user?.role !== "agent") return;
    let active = true;
    apiFetch<{ property: PropertyDTO }>(`/api/properties/${id}`)
      .then((r) => {
        if (!active) return;
        // Only the owning agent may edit; bounce others to their dashboard.
        if (r.property.agent.id !== user.id) {
          router.replace("/agent");
          return;
        }
        setProperty(r.property);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, user, router]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      <Link
        href="/agent"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-earth-500 transition-colors hover:text-earth-900"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.back}
      </Link>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">{t.title}</h1>

      {loading || authLoading ? (
        <div className="grid h-64 place-items-center">
          <Spinner className="h-7 w-7" />
        </div>
      ) : error ? (
        <ErrorState
          title={t.errorTitle}
          message={t.errorMsg}
          onRetry={() => router.refresh()}
        />
      ) : property ? (
        <PropertyForm initial={property} />
      ) : null}
    </main>
  );
}

const COPY: Dict<{
  back: string;
  title: string;
  errorTitle: string;
  errorMsg: string;
}> = {
  en: {
    back: "Back to my listings",
    title: "Edit listing",
    errorTitle: "Couldn't load this listing",
    errorMsg: "Please try again in a moment.",
  },
  es: {
    back: "Volver a mis propiedades",
    title: "Editar propiedad",
    errorTitle: "No se pudo cargar esta propiedad",
    errorMsg: "Inténtalo de nuevo en un momento.",
  },
};
