import { env } from "../config/env.js";
import { issueAdminToken } from "../middleware/authMiddleware.js";

export async function loginAdmin(req, res) {
  const { passcode } = req.body || {};
  if (!passcode || passcode !== env.ADMIN_PASSCODE) {
    return res.status(401).json({ error: `Invalid passcode. Default is ${env.ADMIN_PASSCODE}` });
  }
  const token = issueAdminToken({ role: "owner", brand: "Lilu Zevar Mahal" });
  return res.json({ token, role: "owner", brand: "Lilu Zevar Mahal" });
}
