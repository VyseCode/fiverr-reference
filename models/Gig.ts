import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IGig {
  _id: Types.ObjectId;
  seller: Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

const gigSchema = new Schema<IGig>(
  {
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, trim: true, index: true },
    tags: { type: [String], default: [] },
    price: { type: Number, required: true, min: 1 },
    deliveryDays: { type: Number, required: true, min: 1 },
    revisions: { type: Number, required: true, min: -1, max: 100 },
    images: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    ordersCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

gigSchema.index({ title: "text", description: "text", tags: "text", category: "text" });
gigSchema.index({ category: 1, price: 1 });
gigSchema.index({ createdAt: -1 });

export const Gig: Model<IGig> =
  (models.Gig as Model<IGig>) || model<IGig>("Gig", gigSchema);
