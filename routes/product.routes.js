const express = require("express");
const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  hardDeleteProduct,
  toggleProductStatus,
  updateStock,
} = require("../controller/product.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ================= PRODUCT ROUTES =================

// Create product (Admin)
router.post("/", protect, isAdmin, createProduct);

// Get all products
router.get("/", protect, getAllProducts);

// Get single product
router.get("/:id", protect, getProductById);

// Update product (Admin)
router.put("/:id", protect, isAdmin, updateProduct);

// Enable / Disable product
router.patch("/:id/toggle-status", protect, isAdmin, toggleProductStatus);

// Hard delete product
router.delete("/:id", protect, isAdmin, hardDeleteProduct);

// Update stock (Admin)
router.patch("/:id/stock", protect, isAdmin, updateStock);

module.exports = router;
