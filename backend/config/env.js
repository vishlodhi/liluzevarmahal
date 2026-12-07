import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 5000),
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lilu_zevar_mahal",
  ADMIN_PASSCODE: process.env.ADMIN_PASSCODE || "lilu@2026",
  JWT_SECRET: process.env.JWT_SECRET || "lilu-zevar-mahal-dadri-secret-key",
  NODE_ENV: process.env.NODE_ENV || "development",
  IG_USER_ID: process.env.IG_USER_ID || "",
  IG_ACCESS_TOKEN: process.env.IG_ACCESS_TOKEN || ""
};
