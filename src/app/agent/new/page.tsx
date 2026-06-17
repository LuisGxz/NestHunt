"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCopy } from "@/components/providers/language-provider";
import { PropertyForm } from "@/components/agent/property-form";
import { Spinner } from "@/components/ui/states";
import type { Dict } from "@/lib/i18n";

export default function NewListingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const t = useCopy(COPY);

  useEffect(() => {
    if (!loading && (!user || user.role !== "agent")) {
      router.replace("/login?from=/agent/new");
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== "agent") {
    return (
      <main className="grid flex-1 place-items-center">
        <Spinner className="h-7 w-7" />
      </main>
    );
  }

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
      <PropertyForm />
    </main>
  );
}

const COPY: Dict<{ back: string; title: string }> = {
  en: { back: "Back to my listings", title: "New listing" },
  es: { back: "Volver a mis propiedades", title: "Nueva propiedad" },
};
