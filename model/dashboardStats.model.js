const mongoose = require("mongoose");

const dashboardStatSchema = new mongoose.Schema(
  {
    // ===== BASIC COUNTS =====
    totalProducts: {
      type: Number,
      default: 0,
    },

    activeProducts: {
      type: Number,
      default: 0,
    },

    totalCategories: {
      type: Number,
      default: 0,
    },

    totalVendors: {
      type: Number,
      default: 0,
    },

    totalStaff: {
      type: Number,
      default: 0,
    },

    // ===== INVENTORY =====
    totalStockQuantity: {
      type: Number,
      default: 0,
    },

    lowStockCount: {
      type: Number,
      default: 0,
    },

    stockToBeReceived: {
      type: Number, // pending purchase orders
      default: 0,
    },

    totalInventoryValue: {
      type: Number, // quantity * purchasePrice
      default: 0,
    },

    // ===== SALES =====
    totalSalesAmount: {
      type: Number,
      default: 0,
    },

    totalOrders: {
      type: Number,
      default: 0,
    },

    pendingInvoices: {
      type: Number,
      default: 0,
    },

    // ===== PROFIT (ADMIN ONLY) =====
    totalCost: {
      type: Number,
      default: 0,
    },

    totalProfit: {
      type: Number,
      default: 0,
    },

    // ===== TOP INSIGHTS (ADMIN) =====
    topSellingProduct: {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      quantity: Number,
    },

    topVendor: {
      vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
      totalPurchase: Number,
    },

    topCustomer: {
      customerName: String,
      totalSpent: Number,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

module.exports = mongoose.model("DashboardStat", dashboardStatSchema);
