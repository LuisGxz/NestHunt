import { Loader2, type LucideIcon } from "lucide-react";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <Loader2
      className={`animate-spin text-coral-500 ${className}`}
      aria-hidden
    />
  );
}

/** Shimmering skeleton block. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-sand-100 ${className}`}
      aria-hidden
    />
  );
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-sand-200 bg-white/60 px-6 py-14 text-center">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-coral-50 text-coral-600">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-earth-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-earth-500">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel = "Try again",
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="grid place-items-center rounded-3xl border border-coral-100 bg-coral-50/60 px-6 py-12 text-center">
      <h3 className="text-base font-bold text-coral-600">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-earth-500">{message}</p>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="mt-5 rounded-full bg-earth-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-earth-700"
        >
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
