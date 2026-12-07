import { Router } from "express";
import {
  addCuratedInstagramPost,
  deleteCuratedInstagramPost,
  getInstagramFeed,
  updateInstagramConfig
} from "../controllers/instagramController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/feed", getInstagramFeed);
router.put("/config", requireAdmin, updateInstagramConfig);
router.post("/posts", requireAdmin, addCuratedInstagramPost);
router.delete("/posts/:id", requireAdmin, deleteCuratedInstagramPost);

export default router;
