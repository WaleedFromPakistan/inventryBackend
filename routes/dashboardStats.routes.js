const express = require("express");
const router = express.Router();

const {
  rebuildDashboardStats,
  getDashboardOverview,
  getProfitLoss,
  getTopInsights,
} = require("../controller/dashboardStats.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// ===== COMMON (STAFF + ADMIN) =====
router.get("/overview", protect, getDashboardOverview);

// ===== ADMIN ONLY =====
router.post("/rebuild", protect, isAdmin, rebuildDashboardStats);
router.get("/profit-loss", protect, isAdmin, getProfitLoss);
router.get("/top-insights", protect, isAdmin, getTopInsights);

module.exports = router;
