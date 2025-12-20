const PurchaseOrder = require("../model/purchaseOrder.model");
const Product = require("../model/product.model");

/**
 * ================= CREATE PURCHASE ORDER =================
 * Admin only
 * Stock yahan update NAHI hota
 */
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { orderNumber, vendor, products, expectedDeliveryDate } = req.body;

    let totalAmount = 0;

    const formattedProducts = products.map((item) => {
      const subtotal = item.quantity * item.purchasePrice;
      totalAmount += subtotal;

      return {
        product: item.product,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        subtotal,
      };
    });

    const purchaseOrder = await PurchaseOrder.create({
      orderNumber,
      vendor,
      products: formattedProducts,
      totalAmount,
      expectedDeliveryDate,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Purchase order created successfully",
      purchaseOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create purchase order",
      error: error.message,
    });
  }
};

/**
 * ================= GET ALL PURCHASE ORDERS =================
 * Admin + Staff
 */
exports.getAllPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find()
      .populate("vendor", "name companyName")
      .populate("products.product", "name sku")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch purchase orders",
      error: error.message,
    });
  }
};

/**
 * ================= GET SINGLE PURCHASE ORDER =================
 */
exports.getPurchaseOrderById = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id)
      .populate("vendor", "name companyName")
      .populate("products.product", "name sku")
      .populate("createdBy", "name");

    if (!order) {
      return res.status(404).json({ message: "Purchase order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch purchase order",
      error: error.message,
    });
  }
};

/**
 * ================= MARK AS DELIVERED =================
 * IMPORTANT FUNCTION
 * Stock yahin ADD hota hai
 */
exports.markAsDelivered = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Purchase order not found" });
    }

    if (order.status === "delivered") {
      return res.status(400).json({ message: "Order already delivered" });
    }

    // Stock update
    for (const item of order.products) {
      const product = await Product.findById(item.product);

      if (product) {
        product.quantity += item.quantity;
        product.purchasePrice = item.purchasePrice;
        product.lastRestockedAt = new Date();
        await product.save();
      }
    }

    order.status = "delivered";
    order.receivedAt = new Date();
    await order.save();

    res.json({
      message: "Purchase order delivered & stock updated",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to deliver purchase order",
      error: error.message,
    });
  }
};

exports.updatePurchaseOrder = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        message: "Only pending orders can be updated",
      });
    }

    let totalAmount = 0;

    const updatedProducts = req.body.products.map((item) => {
      const subtotal = item.quantity * item.purchasePrice;
      totalAmount += subtotal;

      return {
        product: item.product,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        subtotal,
      };
    });

    order.products = updatedProducts;
    order.vendor = req.body.vendor || order.vendor;
    order.expectedDeliveryDate =
      req.body.expectedDeliveryDate || order.expectedDeliveryDate;
    order.totalAmount = totalAmount;

    await order.save();

    res.json({
      message: "Purchase order updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update purchase order",
      error: error.message,
    });
  }
};

exports.cancelPurchaseOrder = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        message: "Only pending orders can be cancelled",
      });
    }

    order.status = "cancelled";
    await order.save();

    res.json({
      message: "Purchase order cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to cancel purchase order",
      error: error.message,
    });
  }
};
