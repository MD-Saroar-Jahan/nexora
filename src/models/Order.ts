import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { OrderItemRecord, OrderStatus, PaymentMethodId } from "@/data/catalog";

export interface IOrderDocument extends Document {
  orderCode: string;
  customerName: string;
  phone: string;
  email: string;
  items: OrderItemRecord[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethodId;
  senderNumber: string;
  transactionId: string;
  customerNote?: string;
  status: OrderStatus;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<OrderItemRecord>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    durationId: { type: String, required: true },
    durationLabel: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrderDocument>(
  {
    orderCode: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: "" },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["bkash", "nagad"],
      required: true,
    },
    senderNumber: { type: String, required: true, trim: true },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    customerNote: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    adminNote: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
  }
);

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>("Order", OrderSchema);
