import { Types } from "mongoose";
import { User } from "@/models/User";
import { Gig } from "@/models/Gig";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { Favorite } from "@/models/Favorite";
import { pagination } from "@/lib/api";
import { packagesFor } from "@/lib/packages";
import type {
  BuyerDashboardDTO,
  GigDTO,
  GigListResult,
  OrderDTO,
  OrderListResult,
  ReviewDTO,
  ReviewListResult,
  SellerDTO,
  SellerDashboardDTO,
  SellerListResult,
  SellerProfileDTO,
} from "@/lib/types";

type LeanUser = {
  _id: Types.ObjectId;
  name: string;
  headline?: string;
  avatarUrl?: string;
  country?: string;
  responseTime?: string;
  ratingAvg?: number;
  reviewsCount?: number;
  completedOrders?: number;
  bio?: string;
  createdAt?: Date;
};

type LeanGig = {
  _id: Types.ObjectId;
  seller: LeanUser | null;
  title: string;
  description: string;
  category: string;
  tags: string[];
  price: number;
  deliveryDays: number;
  revisions: number;
  images: string[];
  ratingAvg?: number;
  reviewsCount?: number;
  ordersCount?: number;
  createdAt: Date;
};

type LeanOrder = {
  _id: Types.ObjectId;
  gig: { _id: Types.ObjectId; title: string; images: string[] } | null;
  buyer: LeanUser | null;
  seller: LeanUser | null;
  tier: "basic" | "standard" | "premium";
  price: number;
  status: OrderDTO["status"];
  requirements: string;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
};

type LeanReview = {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  buyer: LeanUser | null;
};

const SELLER_FIELDS =
  "name headline avatarUrl country responseTime ratingAvg reviewsCount completedOrders";

function sellerLevel(completed: number): SellerDTO["level"] {
  if (completed >= 30) return "Top Rated";
  if (completed >= 10) return "Level 2";
  if (completed >= 2) return "Level 1";
  return "New";
}

function roundRating(value: number) {
  return Math.round(value * 10) / 10;
}

export function toSeller(user: LeanUser): SellerDTO {
  const completed = user.completedOrders ?? 0;
  return {
    id: user._id.toString(),
    name: user.name,
    headline: user.headline ?? "",
    avatarUrl: user.avatarUrl ?? "",
    country: user.country ?? "",
    responseTime: user.responseTime ?? "1 hour",
    ratingAvg: roundRating(user.ratingAvg ?? 0),
    reviewsCount: user.reviewsCount ?? 0,
    completedOrders: completed,
    level: sellerLevel(completed),
  };
}

function toGig(gig: LeanGig, favorites: Set<string>): GigDTO {
  return {
    id: gig._id.toString(),
    title: gig.title,
    description: gig.description,
    category: gig.category,
    tags: gig.tags ?? [],
    price: gig.price,
    deliveryDays: gig.deliveryDays,
    revisions: gig.revisions,
    images: gig.images ?? [],
    ratingAvg: roundRating(gig.ratingAvg ?? 0),
    reviewsCount: gig.reviewsCount ?? 0,
    ordersCount: gig.ordersCount ?? 0,
    seller: gig.seller
      ? toSeller(gig.seller)
      : {
          id: "",
          name: "Former seller",
          headline: "",
          avatarUrl: "",
          country: "",
          responseTime: "",
          ratingAvg: 0,
          reviewsCount: 0,
          completedOrders: 0,
          level: "New",
        },
    createdAt: gig.createdAt.toISOString(),
    isFavorite: favorites.has(gig._id.toString()),
  };
}

function toOrder(order: LeanOrder, reviewed: Set<string>): OrderDTO {
  return {
    id: order._id.toString(),
    gigId: order.gig?._id.toString() ?? "",
    gigTitle: order.gig?.title ?? "Removed gig",
    gigImage: order.gig?.images?.[0] ?? "",
    tier: order.tier,
    price: order.price,
    status: order.status,
    requirements: order.requirements ?? "",
    dueDate: order.dueDate.toISOString(),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    buyer: {
      id: order.buyer?._id.toString() ?? "",
      name: order.buyer?.name ?? "Former buyer",
      avatarUrl: order.buyer?.avatarUrl ?? "",
    },
    seller: order.seller
      ? toSeller(order.seller)
      : {
          id: "",
          name: "Former seller",
          headline: "",
          avatarUrl: "",
          country: "",
          responseTime: "",
          ratingAvg: 0,
          reviewsCount: 0,
          completedOrders: 0,
          level: "New",
        },
    hasReview: reviewed.has(order._id.toString()),
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function favoriteIds(viewerId: string, ids: Types.ObjectId[]) {
  if (!viewerId || !Types.ObjectId.isValid(viewerId) || ids.length === 0) {
    return new Set<string>();
  }
  const docs = await Favorite.find({ user: viewerId, gig: { $in: ids } })
    .select("gig")
    .lean();
  return new Set(docs.map((doc) => doc.gig.toString()));
}

export type GigQuery = {
  q?: string;
  category?: string;
  tag?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  viewerId?: string;
};

export async function getGigs(options: GigQuery = {}): Promise<GigListResult> {
  const page = Math.max(1, options.page ?? 1);
  const { skip, limit } = pagination(page, options.limit ?? 12);
  const filter: Record<string, unknown> = {};

  if (options.q?.trim()) {
    const regex = new RegExp(escapeRegex(options.q.trim()), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { tags: regex },
      { category: regex },
    ];
  }
  if (options.category) filter.category = options.category;
  if (options.tag) filter.tags = new RegExp(`^${escapeRegex(options.tag)}$`, "i");
  if (options.sellerId && Types.ObjectId.isValid(options.sellerId)) {
    filter.seller = new Types.ObjectId(options.sellerId);
  }
  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const range: Record<string, number> = {};
    if (options.minPrice !== undefined) range.$gte = options.minPrice;
    if (options.maxPrice !== undefined) range.$lte = options.maxPrice;
    filter.price = range;
  }

  const sorts: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAvg: -1, reviewsCount: -1 },
    popular: { ordersCount: -1 },
  };
  const sort = sorts[options.sort ?? "newest"] ?? sorts.newest;

  const [docs, total] = await Promise.all([
    Gig.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("seller", SELLER_FIELDS)
      .lean(),
    Gig.countDocuments(filter),
  ]);

  const favs = await favoriteIds(
    options.viewerId ?? "",
    (docs as unknown as LeanGig[]).map((doc) => doc._id),
  );

  return {
    gigs: (docs as unknown as LeanGig[]).map((doc) => toGig(doc, favs)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getGigDetail(id: string, viewerId: string) {
  if (!Types.ObjectId.isValid(id)) return null;
  const doc = (await Gig.findById(id)
    .populate("seller", `${SELLER_FIELDS} bio createdAt`)
    .lean()) as unknown as LeanGig | null;
  if (!doc) return null;

  const [reviewDocs, reviewsTotal, isFavorite, ordered] = await Promise.all([
    Review.find({ gig: id })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("buyer", "name avatarUrl")
      .lean(),
    Review.countDocuments({ gig: id }),
    viewerId && Types.ObjectId.isValid(viewerId)
      ? Favorite.exists({ user: viewerId, gig: id })
      : Promise.resolve(false),
    viewerId && Types.ObjectId.isValid(viewerId)
      ? Order.exists({ buyer: viewerId, gig: id })
      : Promise.resolve(false),
  ]);

  const gig = toGig(doc, new Set<string>());
  gig.isFavorite = Boolean(isFavorite);

  return {
    gig,
    packages: packagesFor(gig),
    reviews: (reviewDocs as unknown as LeanReview[]).map<ReviewDTO>((review) => ({
      id: review._id.toString(),
      orderId: review.order.toString(),
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
      buyer: {
        id: review.buyer?._id.toString() ?? "",
        name: review.buyer?.name ?? "Buyer",
        avatarUrl: review.buyer?.avatarUrl ?? "",
      },
    })),
    reviewsTotal,
    ordered: Boolean(ordered),
  };
}

export async function getReviews(
  gigId: string,
  page = 1,
  limit = 10,
): Promise<ReviewListResult> {
  const { skip, limit: size } = pagination(page, limit);
  const [docs, total] = await Promise.all([
    Review.find({ gig: gigId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(size)
      .populate("buyer", "name avatarUrl")
      .lean(),
    Review.countDocuments({ gig: gigId }),
  ]);

  return {
    reviews: (docs as unknown as LeanReview[]).map<ReviewDTO>((review) => ({
      id: review._id.toString(),
      orderId: review.order.toString(),
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
      buyer: {
        id: review.buyer?._id.toString() ?? "",
        name: review.buyer?.name ?? "Buyer",
        avatarUrl: review.buyer?.avatarUrl ?? "",
      },
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / size)),
  };
}

export async function getSellers(options: {
  q?: string;
  page?: number;
  limit?: number;
} = {}): Promise<SellerListResult> {
  const page = Math.max(1, options.page ?? 1);
  const { skip, limit } = pagination(page, options.limit ?? 12);
  const filter: Record<string, unknown> = {};
  if (options.q?.trim()) {
    const regex = new RegExp(escapeRegex(options.q.trim()), "i");
    filter.$or = [{ name: regex }, { headline: regex }, { bio: regex }];
  }

  const [docs, total] = await Promise.all([
    User.find(filter)
      .select(SELLER_FIELDS)
      .sort({ completedOrders: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    sellers: (docs as unknown as LeanUser[]).map(toSeller),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getSellerProfile(
  userId: string,
  viewerId: string,
): Promise<SellerProfileDTO | null> {
  if (!Types.ObjectId.isValid(userId)) return null;
  const doc = (await User.findById(userId)
    .select(`${SELLER_FIELDS} bio createdAt`)
    .lean()) as unknown as LeanUser | null;
  if (!doc) return null;

  const gigs = await getGigs({
    sellerId: userId,
    limit: 12,
    viewerId,
    sort: "popular",
  });

  return {
    ...toSeller(doc),
    bio: doc.bio ?? "",
    joinedAt: (doc.createdAt ?? new Date()).toISOString(),
    gigs: gigs.gigs,
  };
}

export type OrderQuery = {
  userId: string;
  view?: "buying" | "selling" | "all";
  status?: string;
  page?: number;
  limit?: number;
};

export async function getOrders(options: OrderQuery): Promise<OrderListResult> {
  const page = Math.max(1, options.page ?? 1);
  const { skip, limit } = pagination(page, options.limit ?? 10);
  const filter: Record<string, unknown> = {};

  if (options.view === "buying") filter.buyer = options.userId;
  else if (options.view === "selling") filter.seller = options.userId;
  else filter.$or = [{ buyer: options.userId }, { seller: options.userId }];

  if (options.status) filter.status = options.status;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("gig", "title images")
      .populate("buyer", "name avatarUrl")
      .populate("seller", SELLER_FIELDS)
      .lean(),
    Order.countDocuments(filter),
  ]);

  const reviews = await Review.find({
    order: { $in: (docs as unknown as LeanOrder[]).map((doc) => doc._id) },
  })
    .select("order")
    .lean();
  const reviewed = new Set(reviews.map((review) => review.order.toString()));

  return {
    orders: (docs as unknown as LeanOrder[]).map((doc) => toOrder(doc, reviewed)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(id: string): Promise<OrderDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const doc = (await Order.findById(id)
    .populate("gig", "title images")
    .populate("buyer", "name avatarUrl")
    .populate("seller", SELLER_FIELDS)
    .lean()) as unknown as LeanOrder | null;
  if (!doc) return null;

  const review = await Review.findOne({ order: id }).select("order").lean();
  return toOrder(doc, new Set(review ? [id] : []));
}

export async function getFavorites(
  userId: string,
  page = 1,
  limit = 12,
): Promise<GigListResult> {
  const currentPage = Math.max(1, page);
  const { skip, limit: size } = pagination(currentPage, limit);
  const [favorites, total] = await Promise.all([
    Favorite.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(size)
      .select("gig")
      .lean(),
    Favorite.countDocuments({ user: userId }),
  ]);

  const ids = favorites.map((favorite) => favorite.gig);
  const docs = await Gig.find({ _id: { $in: ids } })
    .populate("seller", SELLER_FIELDS)
    .lean();
  const byId = new Map(
    (docs as unknown as LeanGig[]).map((doc) => [doc._id.toString(), doc]),
  );
  const favSet = new Set(ids.map((id) => id.toString()));

  return {
    gigs: ids
      .map((id) => byId.get(id.toString()))
      .filter((doc): doc is LeanGig => Boolean(doc))
      .map((doc) => toGig(doc, favSet)),
    total,
    page: currentPage,
    pages: Math.max(1, Math.ceil(total / size)),
  };
}

export async function getBuyerDashboard(userId: string): Promise<BuyerDashboardDTO> {
  const [orders, totalOrders, purchases, favoriteCount, spendAgg] =
    await Promise.all([
      getOrders({ userId, view: "buying", page: 1, limit: 5 }),
      Order.countDocuments({ buyer: userId }),
      Order.countDocuments({ buyer: userId, status: { $ne: "cancelled" } }),
      Favorite.countDocuments({ user: userId }),
      Order.aggregate([
        {
          $match: {
            buyer: new Types.ObjectId(userId),
            status: { $in: ["in_progress", "completed"] },
          },
        },
        { $group: { _id: null, total: { $sum: "$price" } } },
      ]),
    ]);

  return {
    totalOrders,
    purchases,
    spent: spendAgg[0]?.total ?? 0,
    favorites: favoriteCount,
    orders: orders.orders,
  };
}

export async function getSellerDashboard(
  userId: string,
): Promise<SellerDashboardDTO> {
  const [gigs, orders, gigCount, incomingOrders, completedOrders, earningsAgg] =
    await Promise.all([
      getGigs({ sellerId: userId, limit: 6, viewerId: userId, sort: "popular" }),
      getOrders({ userId, view: "selling", page: 1, limit: 6 }),
      Gig.countDocuments({ seller: userId }),
      Order.countDocuments({ seller: userId, status: "pending" }),
      Order.countDocuments({ seller: userId, status: "completed" }),
      Order.aggregate([
        {
          $match: {
            seller: new Types.ObjectId(userId),
            status: "completed",
          },
        },
        { $group: { _id: null, total: { $sum: "$price" } } },
      ]),
    ]);

  return {
    gigCount,
    incomingOrders,
    completedOrders,
    earnings: earningsAgg[0]?.total ?? 0,
    gigs: gigs.gigs,
    orders: orders.orders,
  };
}

export async function updateRatings(gigId: string, sellerId: string) {
  const [gigAgg] = await Review.aggregate([
    { $match: { gig: new Types.ObjectId(gigId) } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const [sellerAgg] = await Review.aggregate([
    { $match: { seller: new Types.ObjectId(sellerId) } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await Promise.all([
    Gig.updateOne(
      { _id: gigId },
      {
        $set: {
          ratingAvg: roundRating(gigAgg?.avg ?? 0),
          reviewsCount: gigAgg?.count ?? 0,
        },
      },
    ),
    User.updateOne(
      { _id: sellerId },
      {
        $set: {
          ratingAvg: roundRating(sellerAgg?.avg ?? 0),
          reviewsCount: sellerAgg?.count ?? 0,
        },
      },
    ),
  ]);
}
