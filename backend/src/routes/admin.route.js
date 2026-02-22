import express from "express";
import {
  bootstrapAdmin,
  changeAdminPassword,
  getAdminMe,
  loginAdmin,
} from "../controllers/admin.controller.js";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
} from "../controllers/product.controller.js";
import { requireAdminAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/auth/bootstrap", bootstrapAdmin);
router.post("/auth/login", loginAdmin);
router.get("/auth/me", requireAdminAuth, getAdminMe);
router.post("/auth/change-password", requireAdminAuth, changeAdminPassword);

router.get("/products", requireAdminAuth, getAllProducts);
router.post("/products", requireAdminAuth, createProduct);
router.delete("/products/:id", requireAdminAuth, deleteProduct);

export default router;
