// Shared helpers for API routes: one error type and one place that turns
// errors into clear JSON responses like { "error": "...", "fields": { ... } }.
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { z } from "zod";

/** Field name -> first error message for that field (used by forms). */
export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: FieldErrors,
  ) {
    super(message);
  }
}

/** Validate any value with a zod schema. Throws a 400 ApiError listing every invalid field. */
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    fields[key] ??= issue.message;
  }
  const first = result.error.issues[0];
  const field = first.path.join(".");
  throw new ApiError(400, field ? `${field}: ${first.message}` : first.message, fields);
}

/** Parse a JSON request body with a zod schema. Throws a 400 ApiError if invalid. */
export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
  return validate(schema, body);
}

/** Parse URL query params (?a=1&b=2) with a zod schema. Empty values are ignored. */
export function parseQuery<T extends z.ZodType>(request: Request, schema: T): z.infer<T> {
  const params: Record<string, string> = {};
  for (const [key, value] of new URL(request.url).searchParams) {
    if (value.trim() !== "") params[key] = value;
  }
  return validate(schema, params);
}

/** Turn a "[id]" route segment into a positive integer, or throw 404. */
export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError(404, "Not found.");
  return id;
}

/**
 * Wrap a route handler so any ApiError becomes a JSON error response,
 * and any unexpected error becomes a generic 500 (details only in the server log).
 */
export function handle<Args extends unknown[]>(
  fn: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      // Let Next.js handle its own internal signals (e.g. cookies() during build-time prerendering).
      unstable_rethrow(error);
      if (error instanceof ApiError) {
        return NextResponse.json(
          error.fields ? { error: error.message, fields: error.fields } : { error: error.message },
          { status: error.status },
        );
      }
      console.error(error);
      return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
    }
  };
}
