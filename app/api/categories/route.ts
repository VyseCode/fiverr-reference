import { ok } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";

export async function GET() {
  return ok({ categories: CATEGORIES });
}
