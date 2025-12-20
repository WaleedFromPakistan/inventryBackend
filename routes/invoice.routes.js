const express = require("express");
const router = express.Router();

const {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  markAsPaid,
  cancelInvoice,
} = require("../controller/invoice.controller");

const { protect } = require("../middleware/auth.middleware");

// ================= INVOICE ROUTES =================

// Create invoice
router.post("/", protect, createInvoice);

// Get all invoices
router.get("/", protect, getAllInvoices);

// Get single invoice
router.get("/:id", protect, getInvoiceById);

// Mark invoice as paid (stock deduct)
router.patch("/:id/pay", protect, markAsPaid);

// Cancel invoice
router.patch("/:id/cancel", protect, cancelInvoice);

module.exports = router;
