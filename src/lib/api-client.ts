/** Client-side fetch wrapper that understands the API error envelope. */

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** True for infra failures (offline / 5xx) — distinct from user-fixable 4xx. */
  get isInfra(): boolean {
    return this.status === 0 || this.status >= 500;
  }
}

interface ErrEnvelope {
  error?: { message?: string; fields?: Record<string, string> };
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...options,
      headers: {
        ...(options?.body ? { "Content-Type": "application/json" } : {}),
        ...options?.headers,
      },
    });
  } catch {
    // Network error / offline — status 0 signals an infra problem to the UI.
    throw new ApiError(0, "Network error. Check your connection and retry.");
  }

  if (res.status === 204) return undefined as T;

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* empty / non-JSON body */
  }

  if (!res.ok) {
    const env = (body ?? {}) as ErrEnvelope;
    throw new ApiError(
      res.status,
      env.error?.message ?? "Something went wrong. Please try again.",
      env.error?.fields,
    );
  }

  return body as T;
}
