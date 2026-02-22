import express from "express";
import {
  getAllCategoryProducts,
  getProductData,
} from "../controllers/product.controller.js";

const router = express.Router();

router.get("/category/:category", getAllCategoryProducts);

router.get("/:id", getProductData);

export default router;
