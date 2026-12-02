import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAdminDocument extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: "superadmin" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdminDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "Nexora Admin" },
    role: { type: String, enum: ["superadmin", "admin"], default: "superadmin" },
  },
  { timestamps: true }
);

export const AdminModel: Model<IAdminDocument> =
  mongoose.models.Admin || mongoose.model<IAdminDocument>("Admin", AdminSchema);
