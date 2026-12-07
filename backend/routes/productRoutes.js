import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  likeProduct,
  listProducts,
  updateProduct
} from "../controllers/productController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", requireAdmin, createProduct);
router.put("/:id", requireAdmin, updateProduct);
router.delete("/:id", requireAdmin, deleteProduct);
router.post("/:id/like", likeProduct);

export default router;
