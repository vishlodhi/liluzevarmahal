import mongoose from "mongoose";

const rateSchema = new mongoose.Schema(
  {
    key: { type: String, default: "live", unique: true },
    gold24kPer10g: { type: Number, required: true },
    gold22kPer10g: { type: Number, required: true },
    gold18kPer10g: { type: Number, required: true },
    silverPer10g: { type: Number, required: true },
    discountPer10g: { type: Number, default: 1000 },
    source: { type: String, default: "real-time-dadri-feed" },
    autoSync: { type: Boolean, default: true },
    note: { type: String, default: "" },
    updatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Rate = mongoose.model("Rate", rateSchema);
