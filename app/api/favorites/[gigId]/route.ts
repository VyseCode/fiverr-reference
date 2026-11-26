import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Favorite } from "@/models/Favorite";

const gigSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid gig");

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/favorites/[gigId]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { gigId } = await context.params;
    gigSchema.parse(gigId);
    await connectDB();

    await Favorite.deleteOne({ user: session.userId, gig: gigId });
    return ok({ ok: true, saved: false });
  } catch (error) {
    return handleError(error);
  }
}
