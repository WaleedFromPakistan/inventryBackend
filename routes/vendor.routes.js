const express = require("express");
const router = express.Router();

const {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
} = require("../controller/vendor.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ================= VENDOR ROUTES =================

// Create vendor (Admin)
router.post("/", protect, isAdmin, createVendor);

// Get all vendors (Admin + Staff)
router.get("/", protect, getAllVendors);

// Get single vendor
router.get("/:id", protect, getVendorById);

// Update vendor (Admin)
router.put("/:id", protect, isAdmin, updateVendor);

// Delete vendor (Admin) - Soft delete
router.delete("/:id", protect, isAdmin, deleteVendor);

module.exports = router;
