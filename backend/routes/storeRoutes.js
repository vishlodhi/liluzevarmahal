import { Router } from "express";
import { getStorefrontSummary, updateStoreProfile } from "../controllers/storeController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", getStorefrontSummary);
router.put("/", requireAdmin, updateStoreProfile);

export default router;
