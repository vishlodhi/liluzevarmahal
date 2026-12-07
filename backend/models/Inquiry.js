import mongoose from "mongoose";

const inquiryItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    weightGrams: { type: Number, default: 0 },
    purity: { type: String, default: "22K" },
    estimatedPrice: { type: Number, default: 0 }
  },
  { _id: false }
);

const inquirySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, default: "Dadri" },
    contactChannel: {
      type: String,
      enum: ["WhatsApp", "Call", "Instagram DM"],
      default: "WhatsApp"
    },
    items: { type: [inquiryItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["New", "Confirmed", "Packed", "Completed", "Cancelled"],
      default: "New"
    }
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model("Inquiry", inquirySchema);
