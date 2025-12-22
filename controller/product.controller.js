const Product = require("../model/product.model");

/**
 * ================= CREATE PRODUCT =================
 * Admin only
 */
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};

/**
 * ================= GET ALL PRODUCTS =================
 * Admin + Staff
 */
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .populate("supplier", "name")
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

/**
 * ================= GET SINGLE PRODUCT =================
 */
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name")
      .populate("supplier", "name");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

/**
 * ================= UPDATE PRODUCT =================
 * Admin only
 */
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
};

/**
 * ================= TOGGLE PRODUCT STATUS =================
 * Admin only
 * active ↔ inactive
 */
exports.toggleProductStatus = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.status = product.status === "active" ? "inactive" : "active";
    await product.save();

    res.json({
      message: `Product ${
        product.status === "active" ? "enabled" : "disabled"
      } successfully`,
      status: product.status,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to toggle product status",
      error: error.message,
    });
  }
};

/**
 * ================= UPDATE STOCK =================
 * For purchase / manual adjustments
 */
exports.updateStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.quantity += quantity;
    if (quantity > 0) {
      product.lastRestockedAt = new Date();
    }

    await product.save();

    res.json({
      message: "Stock updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update stock",
      error: error.message,
    });
  }
};

/**
 * ================= DELETE PRODUCT (HARD DELETE) =================
 * Admin only
 */
exports.hardDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product permanently deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
