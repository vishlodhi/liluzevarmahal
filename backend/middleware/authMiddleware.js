import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function issueAdminToken(payload = { role: "owner", brand: "Lilu Zevar Mahal" }) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });
}

export function requireAdmin(req, res, next) {
  const headerToken = req.headers["x-admin-token"];
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = headerToken || bearer;

  if (!token) {
    return res.status(401).json({ error: "Admin authentication token required" });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin token" });
  }
}
