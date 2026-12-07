import mongoose from "mongoose";
import { env } from "./env.js";

let mongoConnected = false;

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function connectDB() {
  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 2500
    });
    mongoConnected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(`[DB] MongoDB unavailable (${err.message}). Running with local JSON store fallback.`);
    return false;
  }
}
