import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, parsePage, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Gig } from "@/models/Gig";
import { Order } from "@/models/Order";
import { PACKAGE_TIERS } from "@/lib/constants";
import { packageDelivery, packagePrice } from "@/lib/packages";
import { getOrders } from "@/lib/queries";

const createSchema = z.object({
  gigId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid gig"),
  tier: z.enum(PACKAGE_TIERS).default("basic"),
  requirements: z.string().trim().max(3000).default(""),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");
    const limit = Number(searchParams.get("limit") ?? 10);
    await connectDB();

    const result = await getOrders({
      userId: session.userId,
      view: view === "buying" || view === "selling" || view === "all" ? view : "all",
      status: searchParams.get("status") ?? "",
      page: parsePage(searchParams.get("page")),
      limit: Number.isFinite(limit) ? limit : 10,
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

    const gig = await Gig.findById(body.gigId);
    if (!gig) return fail("Gig not found", 404);
    if (gig.seller.toString() === session.userId) {
      return fail("You cannot order your own gig", 400);
    }
    if (await Order.exists({ buyer: session.userId, gig: body.gigId })) {
      return fail("You have already ordered this gig", 409);
    }

    const days = packageDelivery(gig, body.tier);
    const order = await Order.create({
      buyer: session.userId,
      seller: gig.seller,
      gig: gig._id,
      tier: body.tier,
      price: packagePrice(gig, body.tier),
      status: "pending",
      requirements: body.requirements,
      dueDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    });
    await Gig.updateOne({ _id: gig._id }, { $inc: { ordersCount: 1 } });

    return ok({ orderId: order._id.toString(), status: order.status }, 201);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return fail("You have already ordered this gig", 409);
    }
    return handleError(error);
  }
}
