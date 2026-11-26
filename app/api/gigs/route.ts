import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, parsePage, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Gig } from "@/models/Gig";
import { CATEGORIES } from "@/lib/constants";
import { getGigDetail, getGigs } from "@/lib/queries";

const createSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(5000),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  price: z.number().positive("Price must be greater than 0").max(100000),
  deliveryDays: z.number().int().min(1).max(90),
  revisions: z.number().int().min(-1).max(100),
  images: z
    .array(z.union([z.string().url(), z.string().startsWith("/")]))
    .max(6)
    .default([]),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? 12);
    const minPrice = Number(searchParams.get("minPrice") ?? "");
    const maxPrice = Number(searchParams.get("maxPrice") ?? "");

    await connectDB();
    const result = await getGigs({
      q: searchParams.get("q") ?? "",
      category: searchParams.get("category") ?? "",
      tag: searchParams.get("tag") ?? "",
      sellerId: searchParams.get("sellerId") ?? "",
      minPrice: searchParams.has("minPrice") && Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: searchParams.has("maxPrice") && Number.isFinite(maxPrice) ? maxPrice : undefined,
      sort: searchParams.get("sort") ?? "newest",
      page: parsePage(searchParams.get("page")),
      limit: Number.isFinite(limit) ? limit : 12,
      viewerId: session?.userId ?? "",
    });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = createSchema.parse(await readJson(request));
    await connectDB();

    const gig = await Gig.create({
      seller: session.userId,
      ...body,
    });

    const detail = await getGigDetail(gig._id.toString(), session.userId);
    return ok(detail, 201);
  } catch (error) {
    return handleError(error);
  }
}
