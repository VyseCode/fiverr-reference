import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return fail(error.issues[0]?.message ?? "Invalid input", 400);
  }
  if (error instanceof SyntaxError) {
    return fail("Invalid JSON body", 400);
  }
  console.error("[api] unexpected error:", error);
  return fail("Something went wrong. Please try again.", 500);
}

export async function readJson(request: Request): Promise<unknown> {
  return request.json();
}

export function parsePage(value: string | null, fallback = 1) {
  const page = Number(value ?? fallback);
  return Number.isFinite(page) && page >= 1 ? Math.floor(page) : fallback;
}

export function pagination(page: number, limit: number) {
  const safeLimit = Math.min(Math.max(limit, 1), 48);
  const skip = (page - 1) * safeLimit;
  return { skip, limit: safeLimit };
}
