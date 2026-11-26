import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Gig } from "@/models/Gig";
import { Favorite } from "@/models/Favorite";
import { CATEGORIES } from "@/lib/constants";
import { getGigDetail } from "@/lib/queries";

const idSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid gig");

const updateSchema = z
  .object({
    title: z.string().trim().min(5).max(120).optional(),
    description: z.string().trim().min(20).max(5000).optional(),
    category: z.enum(CATEGORIES).optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    price: z.number().positive().max(100000).optional(),
    deliveryDays: z.number().int().min(1).max(90).optional(),
    revisions: z.number().int().min(-1).max(100).optional(),
    images: z
      .array(z.union([z.string().url(), z.string().startsWith("/")]))
      .max(6)
      .optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export async function GET(
  _request: Request,
  context: RouteContext<"/api/gigs/[id]">,
) {
  try {
    const session = await getSession();
    const { id } = await context.params;
    idSchema.parse(id);
    await connectDB();

    const detail = await getGigDetail(id, session?.userId ?? "");
    if (!detail) return fail("Gig not found", 404);
    return ok(detail);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/gigs/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = await context.params;
    idSchema.parse(id);
    const body = updateSchema.parse(await readJson(request));
    await connectDB();

    const gig = await Gig.findById(id);
    if (!gig) return fail("Gig not found", 404);
    if (gig.seller.toString() !== session.userId) {
      return fail("Only the seller can edit this gig", 403);
    }

    Object.assign(gig, body);
    await gig.save();

    const detail = await getGigDetail(id, session.userId);
    return ok(detail);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/gigs/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = await context.params;
    idSchema.parse(id);
    await connectDB();

    const gig = await Gig.findById(id);
    if (!gig) return fail("Gig not found", 404);
    if (gig.seller.toString() !== session.userId) {
      return fail("Only the seller can delete this gig", 403);
    }

    await Promise.all([gig.deleteOne(), Favorite.deleteMany({ gig: id })]);
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
