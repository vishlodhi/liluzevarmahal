import mongoose from "mongoose";

const storeSchema = new mongoose.Schema(
  {
    key: { type: String, default: "primary", unique: true },
    brandName: { type: String, required: true, trim: true },
    handle: { type: String, required: true, trim: true },
    tagline: { type: String, required: true },
    promoHighlight: { type: String, required: true },
    discountPer10g: { type: Number, default: 1000 },
    phone: { type: String, required: true },
    whatsapp: { type: String, required: true },
    instagramUrl: { type: String, default: "" },
    youtubeUrl: { type: String, default: "" },
    followersCount: { type: Number, default: 1878 },
    followingCount: { type: Number, default: 2063 },
    freeGiftBanner: { type: String, default: "" },
    address: { type: String, default: "Main Sarafa Bazaar, Dadri (Uttar Pradesh)" },
    city: { type: String, default: "Dadri" },
    timings: { type: String, default: "10:30 AM – 8:30 PM (Open All Days)" },
    bioLines: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const Store = mongoose.model("Store", storeSchema);
