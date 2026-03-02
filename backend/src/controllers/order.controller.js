import crypto from "crypto";
import prisma from "../config/prisma.js";

const getCookieValue = (req, key) => {
  const header = req.headers.cookie;
  if (!header) {
    return null;
  }

  const cookies = header.split(";").map((part) => part.trim());
  const match = cookies.find((cookie) => cookie.startsWith(`${key}=`));
  if (!match) {
    return null;
  }

  return decodeURIComponent(match.slice(key.length + 1));
};

const buildTrackToken = () => crypto.randomBytes(24).toString("hex");

const roundMoney = (value) => Number(value.toFixed(2));

const ensureCartOrder = async (req) => {
  const cartIdFromCookie = getCookieValue(req, "cartId");

  if (cartIdFromCookie) {
    const existingCart = await prisma.order.findFirst({
      where: {
        id: cartIdFromCookie,
        status: "cart",
      },
      select: {
        id: true,
        shippingPln: true,
      },
    });

    if (existingCart) {
      return existingCart;
    }
  }

  return prisma.order.create({
    data: {
      trackToken: buildTrackToken(),
      status: "cart",
      guestEmail: "guest@cart.local",
      guestName: "Guest",
      subtotalPln: 0,
      shippingPln: 0,
      totalPln: 0,
    },
    select: {
      id: true,
      shippingPln: true,
    },
  });
};

export const addOrderItem = async (req, res) => {
  try {
    const { productId, quantity = 1, customization = {} } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId is required" });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "quantity must be a positive integer" });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, price: true, isActive: true },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found" });
    }

    const cart = await ensureCartOrder(req);

    const orderItem = await prisma.orderItem.create({
      data: {
        orderId: cart.id,
        productId: product.id,
        quantity,
        customization,
        unitPrice: product.price,
        productNameSnapshot: product.name,
      },
    });

    const allItems = await prisma.orderItem.findMany({
      where: { orderId: cart.id },
      select: { quantity: true, unitPrice: true },
    });

    const subtotal = roundMoney(
      allItems.reduce(
        (sum, item) => sum + Number(item.unitPrice) * item.quantity,
        0
      )
    );
    const shipping = Number(cart.shippingPln);
    const total = roundMoney(subtotal + shipping);

    await prisma.order.update({
      where: { id: cart.id },
      data: {
        subtotalPln: subtotal,
        totalPln: total,
      },
    });

    res.cookie("cartId", cart.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });

    return res.status(201).json({
      orderId: cart.id,
      item: orderItem,
      subtotalPln: subtotal,
      shippingPln: shipping,
      totalPln: total,
    });
  } catch (error) {
    console.log("Error in addOrderItem", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getCart = async (req, res) => {
  try {
    const cartIdFromCookie = getCookieValue(req, "cartId");

    if (!cartIdFromCookie) {
      return res.status(200).json({ cart: null, items: [] });
    }

    const cart = await prisma.order.findFirst({
      where: {
        id: cartIdFromCookie,
        status: "cart",
      },
      select: {
        id: true,
        status: true,
        subtotalPln: true,
        shippingPln: true,
        totalPln: true,
        items: {
          select: {
            id: true,
            productId: true,
            quantity: true,
            unitPrice: true,
            customization: true,
            renderUrl: true,
            productNameSnapshot: true,
            product: {
              select: {
                previewUrl: true,
                slug: true,
              },
            },
          },
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    if (!cart) {
      return res.status(200).json({ cart: null, items: [] });
    }

    return res.status(200).json({
      cart: {
        id: cart.id,
        status: cart.status,
        subtotalPln: Number(cart.subtotalPln),
        shippingPln: Number(cart.shippingPln),
        totalPln: Number(cart.totalPln),
      },
      items: cart.items,
    });
  } catch (error) {
    console.log("Error in getCart", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createOrder = async (req, res) => {
  try {
    const data = await prisma.order.create({
      data: req.body,
    });
    return res.status(201).json(data);
  } catch (error) {
    console.log("Error in createOrder", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
