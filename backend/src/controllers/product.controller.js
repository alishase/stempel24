import prisma from "../config/prisma.js";

export const getAllCategoryProducts = async (req, res) => {
  try {
    console.log("done");
    prisma.product
      .findMany({
        select: {
          id: true,
          previewUrl: true,
          category: true,
          widthMm: true,
          heightMm: true,
        },
        where: {
          category: req.params.category,
        },
      })
      .then((data) => {
        res.status(200).json(data);
      });
  } catch (error) {
    console.log("Error in getAllProducts", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getProductData = async (req, res) => {
  try {
    prisma.product
      .findUnique({
        select: {
          id: true,
          previewUrl: true,
          category: true,
          widthMm: true,
          heightMm: true,
          templateJson: true,
          price: true,
        },
        where: {
          id: req.params.id,
        },
      })
      .then((data) => {
        res.status(200).json(data);
      });
  } catch (error) {
    console.log("Error in getAllProducts", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

//admin

export const getAllProducts = async (req, res) => {
  try {
    prisma.product
      .findMany({
        select: {
          id: true,
          previewUrl: true,
          category: true,
          widthMm: true,
          heightMm: true,
        },
      })
      .then((data) => {
        res.status(200).json(data);
      });
  } catch (error) {
    console.log("Error in getAllProducts", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const data = await prisma.product.delete({
      where: {
        id: req.params.id,
      },
    });
    return res.status(200).json(data);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Product not found" });
    }
    console.error("Error in deleteProduct", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const createProduct = async (req, res) => {
  try {
    prisma.product
      .create({
        data: req.body,
      })
      .then((data) => {
        res.status(200).json(data);
      });
  } catch (error) {
    console.log("Error in getAllProducts", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
