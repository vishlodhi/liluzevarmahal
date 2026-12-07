import { Router } from "express";
import {
  createInquiry,
  deleteInquiry,
  listInquiries,
  updateInquiry
} from "../controllers/inquiryController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", requireAdmin, listInquiries);
router.post("/", createInquiry);
router.patch("/:id", requireAdmin, updateInquiry);
router.delete("/:id", requireAdmin, deleteInquiry);

export default router;
