const Invoice = require("../model/invoice.model");
const Product = require("../model/product.model");

/**
 * ================= CREATE INVOICE =================
 * Admin + Staff
 * Stock yahan deduct NAHI hota
 */
exports.createInvoice = async (req, res) => {
  try {
    const { invoiceNumber, customerName, products, paymentMethod } = req.body;

    let totalAmount = 0;

    const formattedProducts = products.map((item) => {
      const subtotal = item.quantity * item.sellingPrice;
      totalAmount += subtotal;

      return {
        product: item.product,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        subtotal,
      };
    });

    const invoice = await Invoice.create({
      invoiceNumber,
      customerName,
      products: formattedProducts,
      totalAmount,
      paymentMethod,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Invoice created successfully",
      invoice,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create invoice",
      error: error.message,
    });
  }
};

/**
 * ================= GET ALL INVOICES =================
 * Admin + Staff
 */
exports.getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("products.product", "name sku")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch invoices",
      error: error.message,
    });
  }
};

/**
 * ================= GET SINGLE INVOICE =================
 */
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate("products.product", "name sku")
      .populate("createdBy", "name");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch invoice",
      error: error.message,
    });
  }
};

/**
 * ================= MARK INVOICE AS PAID =================
 * IMPORTANT FUNCTION
 * Stock yahin deduct hota hai
 */
exports.markAsPaid = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "paid") {
      return res.status(400).json({ message: "Invoice already paid" });
    }

    if (invoice.status === "cancelled") {
      return res.status(400).json({ message: "Cancelled invoice cannot be paid" });
    }

    // STOCK DEDUCTION
    for (const item of invoice.products) {
      const product = await Product.findById(item.product);

      if (!product) continue;

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product ${product.name}`,
        });
      }

      product.quantity -= item.quantity;
      product.totalSold += item.quantity;
      await product.save();
    }

    invoice.status = "paid";
    invoice.soldAt = new Date();
    await invoice.save();

    res.json({
      message: "Invoice paid & stock updated",
      invoice,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to pay invoice",
      error: error.message,
    });
  }
};

/**
 * ================= CANCEL INVOICE =================
 * Pending invoices only
 */
exports.cancelInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status !== "pending") {
      return res.status(400).json({
        message: "Only pending invoices can be cancelled",
      });
    }

    invoice.status = "cancelled";
    await invoice.save();

    res.json({
      message: "Invoice cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to cancel invoice",
      error: error.message,
    });
  }
};


/**
 * ================= EDIT INVOICE =================
 * Admin only
 * Only pending invoices can be edited
 */
exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    // ❌ Paid or Cancelled invoices cannot be edited
    if (invoice.status !== "pending") {
      return res.status(400).json({
        message: "Only pending invoices can be edited",
      });
    }

    const { customerName, products, paymentMethod } = req.body;

    let totalAmount = 0;

    // Recalculate totals
    const formattedProducts = products.map((item) => {
      const subtotal = item.quantity * item.sellingPrice;
      totalAmount += subtotal;

      return {
        product: item.product,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        subtotal,
      };
    });

    invoice.customerName = customerName ?? invoice.customerName;
    invoice.products = formattedProducts;
    invoice.totalAmount = totalAmount;
    invoice.paymentMethod = paymentMethod ?? invoice.paymentMethod;

    await invoice.save();

    res.json({
      message: "Invoice updated successfully",
      invoice,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update invoice",
      error: error.message,
    });
  }
};
