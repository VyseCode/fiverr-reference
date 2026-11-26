import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  country: string;
  responseTime: string;
  ratingAvg: number;
  reviewsCount: number;
  completedOrders: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    headline: { type: String, default: "", maxlength: 140 },
    bio: { type: String, default: "", maxlength: 2000 },
    avatarUrl: { type: String, default: "" },
    country: { type: String, default: "" },
    responseTime: { type: String, default: "1 hour" },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    completedOrders: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

userSchema.index({ name: "text", headline: "text", bio: "text" });

export const User: Model<IUser> =
  (models.User as Model<IUser>) || model<IUser>("User", userSchema);
