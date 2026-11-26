import type { OrderStatus, PackageTier } from "@/lib/constants";

export type UserDTO = {
  id: string;
  name: string;
  email: string;
  headline: string;
  avatarUrl: string;
  country: string;
  responseTime: string;
  bio: string;
  joinedAt: string;
};

export type SellerDTO = {
  id: string;
  name: string;
  headline: string;
  avatarUrl: string;
  country: string;
  responseTime: string;
  ratingAvg: number;
  reviewsCount: number;
  completedOrders: number;
  level: "New" | "Level 1" | "Level 2" | "Top Rated";
};

export type PackageDTO = {
  tier: PackageTier;
  name: string;
  description: string;
  price: number;
  deliveryDays: number;
  revisions: number;
  features: string[];
};

export type GigDTO = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  price: number;
  deliveryDays: number;
  revisions: number;
  images: string[];
  ratingAvg: number;
  reviewsCount: number;
  ordersCount: number;
  seller: SellerDTO;
  createdAt: string;
  isFavorite: boolean;
};

export type ReviewDTO = {
  id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer: {
    id: string;
    name: string;
    avatarUrl: string;
  };
};

export type OrderDTO = {
  id: string;
  gigId: string;
  gigTitle: string;
  gigImage: string;
  tier: PackageTier;
  price: number;
  status: OrderStatus;
  requirements: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  buyer: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  seller: SellerDTO;
  hasReview: boolean;
};

export type GigListResult = {
  gigs: GigDTO[];
  total: number;
  page: number;
  pages: number;
};

export type ReviewListResult = {
  reviews: ReviewDTO[];
  total: number;
  page: number;
  pages: number;
};

export type OrderListResult = {
  orders: OrderDTO[];
  total: number;
  page: number;
  pages: number;
};

export type SellerProfileDTO = SellerDTO & {
  bio: string;
  joinedAt: string;
  gigs: GigDTO[];
};

export type SellerListResult = {
  sellers: SellerDTO[];
  total: number;
  page: number;
  pages: number;
};

export type BuyerDashboardDTO = {
  totalOrders: number;
  purchases: number;
  spent: number;
  favorites: number;
  orders: OrderDTO[];
};

export type SellerDashboardDTO = {
  gigCount: number;
  incomingOrders: number;
  completedOrders: number;
  earnings: number;
  gigs: GigDTO[];
  orders: OrderDTO[];
};
