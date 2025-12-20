const express = require("express");
const router = express.Router();

const {
  createPurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseOrderById,
  markAsDelivered,
  updatePurchaseOrder,
  cancelPurchaseOrder
} = require("../controller/purchaseOrder.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ================= PURCHASE ORDER ROUTES =================

// Create purchase order (Admin)
router.post("/", protect, isAdmin, createPurchaseOrder);

// Get all purchase orders
router.get("/", protect, getAllPurchaseOrders);

// Get single purchase order
router.get("/:id", protect, getPurchaseOrderById);

// Mark order as delivered (Admin)
router.patch("/:id/deliver", protect, isAdmin, markAsDelivered);

// Update pending order only
router.put("/:id", protect, isAdmin, updatePurchaseOrder);

// Mark order cancel 
router.patch("/:id/cancel", protect, isAdmin, cancelPurchaseOrder);


module.exports = router;
