const express = require("express");
const router = express.Router();

const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controller/category.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ================= CATEGORY ROUTES =================

// Create category (Admin)
router.post("/", protect, isAdmin, createCategory);

// Get all categories (Admin + Staff)
router.get("/", protect, getAllCategories);

// Get single category
router.get("/:id", protect, getCategoryById);

// Update category (Admin)
router.put("/:id", protect, isAdmin, updateCategory);

// Delete category (Admin)
router.delete("/:id", protect, isAdmin, deleteCategory);

module.exports = router;
