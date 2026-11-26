import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, parsePage, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Gig } from "@/models/Gig";
import { Favorite } from "@/models/Favorite";
import { getFavorites } from "@/lib/queries";

const gigSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid gig");

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? 12);
    await connectDB();

    return ok(
      await getFavorites(
        session.userId,
        parsePage(searchParams.get("page")),
        Number.isFinite(limit) ? limit : 12,
      ),
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = z.object({ gigId: gigSchema }).parse(await readJson(request));
    await connectDB();

    if (!(await Gig.exists({ _id: body.gigId }))) return fail("Gig not found", 404);
    await Favorite.updateOne(
      { user: session.userId, gig: body.gigId },
      { $setOnInsert: { user: session.userId, gig: body.gigId } },
      { upsert: true },
    );
    return ok({ ok: true, saved: true });
  } catch (error) {
    return handleError(error);
  }
}
