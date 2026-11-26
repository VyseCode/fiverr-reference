import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, parsePage, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { getReviews, updateRatings } from "@/lib/queries";

const createSchema = z.object({
  orderId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid order"),
  rating: z.number().int().min(1, "Rating must be between 1 and 5").max(5),
  comment: z.string().trim().min(3, "Write a short comment").max(2000),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const gigId = searchParams.get("gigId") ?? "";
    if (!Types.ObjectId.isValid(gigId)) return fail("A valid gigId is required", 400);

    const limit = Number(searchParams.get("limit") ?? 10);
    await connectDB();
    return ok(
      await getReviews(
        gigId,
        parsePage(searchParams.get("page")),
        Number.isFinite(limit) ? limit : 10,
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

    const body = createSchema.parse(await readJson(request));
    await connectDB();

    const order = await Order.findById(body.orderId);
    if (!order) return fail("Order not found", 404);
    if (order.buyer.toString() !== session.userId) {
      return fail("Only the buyer can review this order", 403);
    }
    if (order.status !== "completed") {
      return fail("You can only review a completed order", 409);
    }
    if (await Review.exists({ order: body.orderId })) {
      return fail("You have already reviewed this order", 409);
    }

    const review = await Review.create({
      order: order._id,
      gig: order.gig,
      buyer: order.buyer,
      seller: order.seller,
      rating: body.rating,
      comment: body.comment,
    });
    await updateRatings(order.gig.toString(), order.seller.toString());

    return ok({ ok: true, reviewId: review._id.toString() }, 201);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return fail("You have already reviewed this order", 409);
    }
    return handleError(error);
  }
}
