import mongoose from "mongoose";

const instagramPostSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    caption: { type: String, default: "" },
    mediaType: { type: String, enum: ["IMAGE", "VIDEO", "CAROUSEL_ALBUM"], default: "IMAGE" },
    mediaUrl: { type: String, default: "" },
    imageType: { type: String, default: "necklace" },
    permalink: { type: String, default: "https://www.instagram.com/liluzevarmahal/" },
    tag: { type: String, default: "Instagram Post" },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const InstagramPost = mongoose.model("InstagramPost", instagramPostSchema);
