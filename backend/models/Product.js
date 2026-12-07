import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["bis-hallmark", "kadhe", "earrings", "jodha-gold", "festive", "gents-ring", "silver"]
    },
    categoryLabel: { type: String, required: true },
    metal: { type: String, enum: ["Gold", "Silver"], default: "Gold" },
    purity: {
      type: String,
      required: true,
      enum: ["24K", "22K", "18K", "925 Silver", "999 Silver"]
    },
    huid: { type: String, default: "BIS-916-HUID" },
    weightGrams: { type: Number, required: true, min: 0.1 },
    makingChargePerGram: { type: Number, default: 600, min: 0 },
    stoneCharge: { type: Number, default: 0, min: 0 },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    likes: { type: Number, default: 0 },
    tag: { type: String, default: "" },
    imageType: {
      type: String,
      enum: ["necklace", "kadhe", "earrings", "jodha", "ring", "coin", "silver-payal", "silver-kalash"],
      default: "necklace"
    },
    imageUrl: { type: String, default: "" },
    description: { type: String, default: "" }
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
