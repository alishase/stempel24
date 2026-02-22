import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { ENV } from "../config/env.js";

export const requireAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!ENV.JWT_SECRET) {
      return res
        .status(500)
        .json({ message: "JWT_SECRET is not configured on server" });
    }

    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, ENV.JWT_SECRET);

    const admin = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });

    if (!admin) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const requireAdminRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
