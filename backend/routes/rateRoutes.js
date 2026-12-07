import { Router } from "express";
import { getRates, updateRates } from "../controllers/rateController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", getRates);
router.put("/", requireAdmin, updateRates);

export default router;
