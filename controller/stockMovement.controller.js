const StockMovement = require("../model/stockMovement.model");
const Product = require("../model/product.model");
const Invoice = require("../model/invoice.model");

/**
 * ================= MANUAL STOCK ADJUSTMENT =================
 * Admin only
 */
exports.manualAdjustment = async (req, res) => {
  try {
    const { productId, type, quantity, note } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const previousStock = product.quantity;
    let newStock;

    if (type === "in") {
      newStock = previousStock + quantity;
    } else {
      if (previousStock < quantity) {
        return res.status(400).json({ message: "Insufficient stock" });
      }
      newStock = previousStock - quantity;
    }

    product.quantity = newStock;
    await product.save();

    const movement = await StockMovement.create({
      product: productId,
      type,
      quantity,
      referenceType: "manual",
      previousStock,
      newStock,
      note,
      performedBy: req.user.id,
    });

    res.json({
      message: "Stock adjusted successfully",
      movement,
    });
  } catch (error) {
    res.status(500).json({
      message: "Stock adjustment failed",
      error: error.message,
    });
  }
};

/**
 * ================= GET ALL STOCK MOVEMENTS =================
 */
exports.getAllMovements = async (req, res) => {
  try {
    const movements = await StockMovement.find()
      .populate("product", "name sku")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 });

    res.json(movements);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch stock movements",
      error: error.message,
    });
  }
};

/**
 * ================= PRODUCT MOVEMENT HISTORY =================
 */
exports.getProductMovements = async (req, res) => {
  try {
    const movements = await StockMovement.find({
      product: req.params.productId,
    }).sort({ createdAt: -1 });

    res.json(movements);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product movements",
      error: error.message,
    });
  }
};

/**
 * ================= DAILY / WEEKLY REPORT =================
 */
exports.stockReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const report = await StockMovement.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: "$type",
          totalQuantity: { $sum: "$quantity" },
        },
      },
    ]);

    res.json(report);
  } catch (error) {
    res.status(500).json({
      message: "Failed to generate stock report",
      error: error.message,
    });
  }
};

/**
 * ================= PROFIT & LOSS REPORT =================
 */
exports.profitLossReport = async (req, res) => {
  try {
    const invoices = await Invoice.find({ status: "paid" }).populate(
      "products.product",
      "purchasePrice"
    );

    let revenue = 0;
    let cost = 0;

    invoices.forEach((invoice) => {
      invoice.products?.forEach((item) => {
        // Revenue is safe
        revenue += item.subtotal || 0;

        // 🔒 Cost must be guarded
        if (item.product && item.product.purchasePrice != null) {
          cost += (item.quantity || 0) * item.product.purchasePrice;
        }
      });
    });

    res.json({
      revenue,
      cost,
      profit: revenue - cost,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to generate P&L report",
      error: error.message,
    });
  }
};

