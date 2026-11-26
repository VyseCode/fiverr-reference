import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getSellerProfile } from "@/lib/queries";

const idSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid seller");

export async function GET(
  _request: Request,
  context: RouteContext<"/api/sellers/[id]">,
) {
  try {
    const session = await getSession();
    const { id } = await context.params;
    idSchema.parse(id);
    await connectDB();

    const profile = await getSellerProfile(id, session?.userId ?? "");
    if (!profile) return fail("Seller not found", 404);
    return ok({ seller: profile });
  } catch (error) {
    return handleError(error);
  }
}
