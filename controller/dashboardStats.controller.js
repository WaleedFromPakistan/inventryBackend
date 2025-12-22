const DashboardStat = require("../model/dashboardStats.model");
const Product = require("../model/product.model");
const Category = require("../model/category.model");
const Vendor = require("../model/vendor.model");
const User = require("../model/user.model");
const Invoice = require("../model/invoice.model");
const PurchaseOrder = require("../model/purchaseOrder.model");

/**
 * ================= REBUILD DASHBOARD STATS =================
 * Admin only (Cron / Manual trigger)
 */
exports.rebuildDashboardStats = async (req, res) => {
  try {
    // ===== BASIC COUNTS =====
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ status: "active" });
    const totalCategories = await Category.countDocuments();
    const totalVendors = await Vendor.countDocuments();
    const totalStaff = await User.countDocuments({ role: "staff" });

    // ===== INVENTORY =====
    const products = await Product.find();

    let totalStockQuantity = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;

    products.forEach((p) => {
      const quantity = p.quantity || 0;
      const purchasePrice = p.purchasePrice ?? 0;
      const lowStockThreshold = p.lowStockThreshold ?? 0;

      totalStockQuantity += quantity;
      totalInventoryValue += quantity * purchasePrice;

      if (quantity <= lowStockThreshold) lowStockCount++;
    });

    // ===== PURCHASE (PENDING STOCK) =====
    const pendingPOs = await PurchaseOrder.find({ status: "pending" });

    let stockToBeReceived = 0;
    pendingPOs.forEach((po) => {
      po.products?.forEach((item) => {
        stockToBeReceived += item.quantity || 0;
      });
    });

    // ===== SALES =====
    const paidInvoices = await Invoice.find({ status: "paid" }).populate(
      "products.product"
    );

    let totalSalesAmount = 0;
    let totalCost = 0;
    const totalOrders = paidInvoices.length;

    const customerMap = {};
    const productMap = {};

    paidInvoices.forEach((invoice) => {
      totalSalesAmount += invoice.totalAmount || 0;

      invoice.products?.forEach((item) => {
        // 🔒 SAFE COST CALCULATION
        if (item.product && item.product.purchasePrice != null) {
          totalCost += (item.quantity || 0) * item.product.purchasePrice;

          // Top product
          const productId = item.product._id.toString();
          productMap[productId] =
            (productMap[productId] || 0) + (item.quantity || 0);
        }
      });

      // Top customer
      if (invoice.customerName) {
        customerMap[invoice.customerName] =
          (customerMap[invoice.customerName] || 0) +
          (invoice.totalAmount || 0);
      }
    });

    const pendingInvoices = await Invoice.countDocuments({
      status: "pending",
    });

    // ===== TOP SELLING PRODUCT =====
    let topSellingProduct = null;
    if (Object.keys(productMap).length > 0) {
      const topProductId = Object.keys(productMap).reduce((a, b) =>
        productMap[a] > productMap[b] ? a : b
      );
      topSellingProduct = {
        product: topProductId,
        quantity: productMap[topProductId],
      };
    }

    // ===== TOP CUSTOMER =====
    let topCustomer = null;
    if (Object.keys(customerMap).length > 0) {
      const customer = Object.keys(customerMap).reduce((a, b) =>
        customerMap[a] > customerMap[b] ? a : b
      );
      topCustomer = {
        customerName: customer,
        totalSpent: customerMap[customer],
      };
    }

    // ===== TOP VENDOR =====
    const topVendorAgg = await PurchaseOrder.aggregate([
      { $match: { status: "delivered" } },
      {
        $group: {
          _id: "$vendor",
          totalPurchase: { $sum: "$totalAmount" },
        },
      },
      { $sort: { totalPurchase: -1 } },
      { $limit: 1 },
    ]);

    const topVendor =
      topVendorAgg.length > 0
        ? {
            vendor: topVendorAgg[0]._id,
            totalPurchase: topVendorAgg[0].totalPurchase,
          }
        : null;

    // ===== SAVE / UPDATE =====
    const payload = {
      totalProducts,
      activeProducts,
      totalCategories,
      totalVendors,
      totalStaff,
      totalStockQuantity,
      lowStockCount,
      stockToBeReceived,
      totalInventoryValue,
      totalSalesAmount,
      totalOrders,
      pendingInvoices,
      totalCost,
      totalProfit: totalSalesAmount - totalCost,
      topSellingProduct,
      topVendor,
      topCustomer,
      updatedAt: new Date(),
    };

    const stat = await DashboardStat.findOne();

    if (stat) {
      await DashboardStat.updateOne({ _id: stat._id }, payload);
    } else {
      await DashboardStat.create(payload);
    }

    res.json({
      message: "Dashboard stats rebuilt successfully",
      payload,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to rebuild dashboard",
      error: error.message,
    });
  }
};


/**
 * ================= STAFF + ADMIN DASHBOARD =================
 */
exports.getDashboardOverview = async (req, res) => {
  try {
    const stat = await DashboardStat.findOne()
      .populate("topSellingProduct.product", "name sku")
      .populate("topVendor.vendor", "name companyName");

    if (!stat) {
      return res.status(404).json({ message: "Dashboard not ready yet" });
    }

    // Hide sensitive fields for staff
    if (req.user.role !== "admin") {
      stat.totalCost = undefined;
      stat.totalProfit = undefined;
      stat.topVendor = undefined;
      stat.topCustomer = undefined;
    }

    res.json(stat);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch dashboard",
      error: error.message,
    });
  }
};

/**
 * ================= ADMIN ONLY - PROFIT / LOSS =================
 */
exports.getProfitLoss = async (req, res) => {
  try {
    const stat = await DashboardStat.findOne();
    res.json({
      revenue: stat.totalSalesAmount,
      cost: stat.totalCost,
      profit: stat.totalProfit,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch P&L",
      error: error.message,
    });
  }
};

/**
 * ================= ADMIN ONLY - TOP INSIGHTS =================
 */
exports.getTopInsights = async (req, res) => {
  try {
    const stat = await DashboardStat.findOne()
      .populate("topSellingProduct.product", "name")
      .populate("topVendor.vendor", "companyName");

    res.json({
      topSellingProduct: stat.topSellingProduct,
      topVendor: stat.topVendor,
      topCustomer: stat.topCustomer,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch insights",
      error: error.message,
    });
  }
};
