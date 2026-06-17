"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, Lock, User as UserIcon } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useLang } from "@/components/providers/language-provider";
import { ApiError } from "@/lib/api-client";
import type { Dict } from "@/lib/i18n";

type Mode = "login" | "register";

export function AuthForm() {
  const { lang } = useLang();
  const { login, register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const t = COPY[lang];

  const [mode, setMode] = useState<Mode>("login");
  const [role, setRole] = useState<"user" | "agent">("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const from = params.get("from") || "/";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFields({});
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, password, role });
      }
      router.push(from);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fields) setFields(err.fields);
      } else {
        setFormError(t.genericError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(kind: "agent" | "user") {
    setMode("login");
    setEmail(kind === "agent" ? "agent@nesthunt.dev" : "user@nesthunt.dev");
    setPassword("Demo1234!");
    setFormError(null);
    setFields({});
  }

  return (
    <div className="w-full">
      {/* Mode tabs */}
      <div className="mb-6 flex rounded-full border border-sand-200 bg-sand-50 p-1 text-sm font-bold">
        {(["login", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setFormError(null);
              setFields({});
            }}
            className={`flex-1 rounded-full py-2 transition-colors ${
              mode === m ? "bg-white shadow-sm" : "text-earth-500"
            }`}
          >
            {m === "login" ? t.signIn : t.createAccount}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {mode === "register" && (
          <Field
            id="name"
            label={t.name}
            icon={<UserIcon className="h-4 w-4" />}
            error={fields.name}
          >
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className={inputCls(fields.name)}
              placeholder={t.namePh}
            />
          </Field>
        )}

        <Field
          id="email"
          label={t.email}
          icon={<Mail className="h-4 w-4" />}
          error={fields.email}
        >
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={inputCls(fields.email)}
            placeholder="you@example.com"
          />
        </Field>

        <Field
          id="password"
          label={t.password}
          icon={<Lock className="h-4 w-4" />}
          error={fields.password}
        >
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className={inputCls(fields.password)}
            placeholder="••••••••"
          />
        </Field>

        {mode === "register" && (
          <div>
            <span className="mb-1.5 block text-sm font-semibold">{t.iAm}</span>
            <div className="grid grid-cols-2 gap-2">
              {(["user", "agent"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-2xl border p-3 text-left text-sm transition-colors ${
                    role === r
                      ? "border-coral-500 bg-coral-50"
                      : "border-sand-200 hover:border-earth-400"
                  }`}
                >
                  <span className="block font-bold">
                    {r === "user" ? t.buyer : t.agent}
                  </span>
                  <span className="block text-xs text-earth-500">
                    {r === "user" ? t.buyerDesc : t.agentDesc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {formError && (
          <p
            role="alert"
            className="rounded-2xl bg-coral-50 px-4 py-3 text-sm font-medium text-coral-600"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 py-3.5 font-bold text-white transition-all hover:bg-coral-600 active:scale-[0.99] disabled:opacity-70"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "login" ? t.signIn : t.createAccount}
        </button>
      </form>

      {/* Demo quick fill */}
      <div className="mt-6 rounded-2xl border border-dashed border-sand-200 p-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-earth-400">
          {t.demoAccounts}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => fillDemo("agent")}
            className="flex-1 rounded-xl bg-sand-100 px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-sand-200"
          >
            🏷️ {t.agent} · agent@nesthunt.dev
          </button>
          <button
            onClick={() => fillDemo("user")}
            className="flex-1 rounded-xl bg-sand-100 px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-sand-200"
          >
            ❤️ {t.buyer} · user@nesthunt.dev
          </button>
        </div>
        <p className="mt-2 text-[11px] text-earth-400">{t.demoPass}</p>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400">
          {icon}
        </span>
        {children}
      </span>
      {error && (
        <span className="mt-1 block text-xs font-medium text-coral-600">
          {error}
        </span>
      )}
    </label>
  );
}

function inputCls(error?: string): string {
  return `w-full rounded-2xl border bg-white py-3 pl-10 pr-3.5 text-sm transition-colors focus:outline-none ${
    error
      ? "border-coral-500 focus:border-coral-600"
      : "border-sand-200 focus:border-coral-500"
  }`;
}

const COPY: Dict<{
  signIn: string;
  createAccount: string;
  name: string;
  namePh: string;
  email: string;
  password: string;
  iAm: string;
  buyer: string;
  agent: string;
  buyerDesc: string;
  agentDesc: string;
  demoAccounts: string;
  demoPass: string;
  genericError: string;
}> = {
  en: {
    signIn: "Sign in",
    createAccount: "Create account",
    name: "Name",
    namePh: "Your name",
    email: "Email",
    password: "Password",
    iAm: "I'm a…",
    buyer: "Home buyer",
    agent: "Agent",
    buyerDesc: "Browse & save homes",
    agentDesc: "Publish & manage listings",
    demoAccounts: "Try a demo account",
    demoPass: "Password for both: Demo1234!",
    genericError: "Something went wrong. Please try again.",
  },
  es: {
    signIn: "Entrar",
    createAccount: "Crear cuenta",
    name: "Nombre",
    namePh: "Tu nombre",
    email: "Correo",
    password: "Contraseña",
    iAm: "Soy…",
    buyer: "Comprador",
    agent: "Agente",
    buyerDesc: "Explora y guarda casas",
    agentDesc: "Publica y gestiona propiedades",
    demoAccounts: "Prueba una cuenta demo",
    demoPass: "Contraseña para ambas: Demo1234!",
    genericError: "Algo salió mal. Inténtalo de nuevo.",
  },
};
