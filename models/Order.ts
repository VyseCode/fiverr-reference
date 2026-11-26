import { Schema, model, models, type Model, type Types } from "mongoose";

export type OrderStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type PackageTier = "basic" | "standard" | "premium";

export interface IOrder {
  _id: Types.ObjectId;
  buyer: Types.ObjectId;
  seller: Types.ObjectId;
  gig: Types.ObjectId;
  tier: PackageTier;
  price: number;
  status: OrderStatus;
  requirements: string;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    gig: {
      type: Schema.Types.ObjectId,
      ref: "Gig",
      required: true,
    },
    tier: {
      type: String,
      enum: ["basic", "standard", "premium"],
      default: "basic",
    },
    price: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    requirements: { type: String, default: "", maxlength: 3000 },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true },
);

orderSchema.index({ buyer: 1, gig: 1 }, { unique: true });
orderSchema.index({ seller: 1, status: 1, createdAt: -1 });

export const Order: Model<IOrder> =
  (models.Order as Model<IOrder>) || model<IOrder>("Order", orderSchema);
