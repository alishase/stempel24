import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { ENV } from "../config/env.js";

const sanitizeAdmin = (admin) => ({
  id: admin.id,
  email: admin.email,
  role: admin.role,
  createdAt: admin.createdAt,
  lastLoginAt: admin.lastLoginAt,
});

const signAdminToken = (admin) => {
  if (!ENV.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN }
  );
};

export const bootstrapAdmin = async (req, res) => {
  try {
    const { email, password, role = "superadmin" } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const adminsCount = await prisma.adminUser.count();

    if (adminsCount > 0) {
      return res.status(409).json({
        message:
          "Admin bootstrap is disabled because an admin user already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, ENV.BCRYPT_SALT_ROUNDS);

    const admin = await prisma.adminUser.create({
      data: {
        email: email.trim().toLowerCase(),
        passwordHash,
        role,
      },
    });

    const token = signAdminToken(admin);

    return res.status(201).json({
      message: "Admin user created",
      token,
      admin: sanitizeAdmin(admin),
    });
  } catch (error) {
    console.log("Error in bootstrapAdmin", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!admin) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const updatedAdmin = await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAdminToken(updatedAdmin);

    return res.status(200).json({
      message: "Login successful",
      token,
      admin: sanitizeAdmin(updatedAdmin),
    });
  } catch (error) {
    console.log("Error in loginAdmin", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAdminMe = async (req, res) => {
  return res.status(200).json({ admin: req.admin });
};

export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "currentPassword and newPassword are required" });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "New password must be at least 8 characters" });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { id: req.admin.id },
    });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      admin.passwordHash
    );

    if (!isCurrentPasswordValid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, ENV.BCRYPT_SALT_ROUNDS);

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash },
    });

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.log("Error in changeAdminPassword", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
