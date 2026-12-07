import { Router } from "express";
import {
  addCuratedInstagramPost,
  getInstagramFeed,
  updateInstagramConfig
} from "../controllers/instagramController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/feed", getInstagramFeed);
router.put("/config", requireAdmin, updateInstagramConfig);
router.post("/posts", requireAdmin, addCuratedInstagramPost);

export default router;
