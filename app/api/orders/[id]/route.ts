import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { getOrderById } from "@/lib/queries";

const idSchema = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid order");
const actionSchema = z.object({
  action: z.enum(["accept", "complete", "cancel"]),
});

export async function GET(
  _request: Request,
  context: RouteContext<"/api/orders/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = await context.params;
    idSchema.parse(id);
    await connectDB();

    const order = await Order.findById(id).select("buyer seller").lean();
    if (!order) return fail("Order not found", 404);
    if (
      order.buyer.toString() !== session.userId &&
      order.seller.toString() !== session.userId
    ) {
      return fail("Not allowed", 403);
    }

    const detail = await getOrderById(id);
    return ok({ order: detail });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/orders/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = await context.params;
    idSchema.parse(id);
    const { action } = actionSchema.parse(await readJson(request));
    await connectDB();

    const order = await Order.findById(id);
    if (!order) return fail("Order not found", 404);

    const isBuyer = order.buyer.toString() === session.userId;
    const isSeller = order.seller.toString() === session.userId;
    if (!isBuyer && !isSeller) return fail("Not allowed", 403);

    if (action === "accept") {
      if (!isSeller) return fail("Only the seller can accept an order", 403);
      if (order.status !== "pending") {
        return fail("Only pending orders can be accepted", 409);
      }
      order.status = "in_progress";
    } else if (action === "complete") {
      if (!isSeller) return fail("Only the seller can complete an order", 403);
      if (order.status !== "in_progress") {
        return fail("Only in-progress orders can be completed", 409);
      }
      order.status = "completed";
    } else {
      if (order.status !== "pending" && order.status !== "in_progress") {
        return fail("This order can no longer be cancelled", 409);
      }
      order.status = "cancelled";
    }

    await order.save();
    if (action === "complete") {
      await User.updateOne(
        { _id: order.seller },
        { $inc: { completedOrders: 1 } },
      );
    }

    return ok({ order: await getOrderById(id) });
  } catch (error) {
    return handleError(error);
  }
}
