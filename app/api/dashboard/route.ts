import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getBuyerDashboard, getSellerDashboard } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view") === "seller" ? "seller" : "buyer";
    await connectDB();

    const dashboard =
      view === "seller"
        ? await getSellerDashboard(session.userId)
        : await getBuyerDashboard(session.userId);
    return ok({ view, dashboard });
  } catch (error) {
    return handleError(error);
  }
}
