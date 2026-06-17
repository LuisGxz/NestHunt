import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";

/**
 * Consistent API error envelope:
 *   { error: { message, fields? } }
 * `fields` maps a form field name to a human message so the client can show
 * the reason next to the offending input (never a generic "something failed").
 */
export interface ApiErrorBody {
  error: { message: string; fields?: Record<string, string> };
}

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

export function fail(
  status: number,
  message: string,
  fields?: Record<string, string>,
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: { message, fields } }, { status });
}

function fromZod(err: ZodError): NextResponse<ApiErrorBody> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fail(422, "Please fix the highlighted fields.", fields);
}

/**
 * Wraps a route handler so thrown ZodError / AuthError / unexpected errors map
 * to the proper status + envelope. Keeps handlers focused on the happy path.
 */
export function handle(
  fn: () => Promise<NextResponse>,
): Promise<NextResponse> {
  return fn().catch((err: unknown) => {
    if (err instanceof ZodError) return fromZod(err);
    if (err instanceof AuthError)
      return fail(err.status, err.message, err.fields);
    console.error("Unhandled API error:", err);
    return fail(500, "Something went wrong on our end. Please try again.");
  });
}
