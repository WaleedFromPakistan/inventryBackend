const express = require("express");
const router = express.Router();

const {
  manualAdjustment,
  getAllMovements,
  getProductMovements,
  stockReport,
  profitLossReport,
} = require("../controller/stockMovement.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ================= STOCK MOVEMENT ROUTES =================

// Manual adjustment
router.post("/adjust", protect, isAdmin, manualAdjustment);

// All movements
router.get("/", protect, getAllMovements);

// Product history
router.get("/product/:productId", protect, getProductMovements);

// Daily / Weekly report
router.get("/report/stock", protect, isAdmin, stockReport);

// Profit & Loss
router.get("/report/profit-loss", protect, isAdmin, profitLossReport);

module.exports = router;
