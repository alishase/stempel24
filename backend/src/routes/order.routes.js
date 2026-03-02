import express from "express";
import {
  addOrderItem,
  createOrder,
  getCart,
} from "../controllers/order.controller.js";

const router = express.Router();

router.post("/", createOrder);
router.post("/items", addOrderItem);
router.get("/cart", getCart);

export default router;
