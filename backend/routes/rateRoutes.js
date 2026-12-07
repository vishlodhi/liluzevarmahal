import { Router } from "express";
import { getRates, syncLiveRates, updateRates } from "../controllers/rateController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", getRates);
router.put("/", requireAdmin, updateRates);
router.post("/sync-live", requireAdmin, syncLiveRates);

export default router;
