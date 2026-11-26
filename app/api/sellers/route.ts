import { handleError, ok, parsePage } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getSellers } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? 12);
    await connectDB();

    return ok(
      await getSellers({
        q: searchParams.get("q") ?? "",
        page: parsePage(searchParams.get("page")),
        limit: Number.isFinite(limit) ? limit : 12,
      }),
    );
  } catch (error) {
    return handleError(error);
  }
}
