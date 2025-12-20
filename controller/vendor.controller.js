const Vendor = require("../model/vendor.model");

/**
 * ================= CREATE VENDOR =================
 * Admin only
 */
exports.createVendor = async (req, res) => {
  try {
    const vendor = await Vendor.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Vendor created successfully",
      vendor,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create vendor",
      error: error.message,
    });
  }
};

/**
 * ================= GET ALL VENDORS =================
 * Admin + Staff
 */
exports.getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find({ status: "active" }).sort({
      createdAt: -1,
    });

    res.json(vendors);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch vendors",
      error: error.message,
    });
  }
};

/**
 * ================= GET SINGLE VENDOR =================
 */
exports.getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.json(vendor);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch vendor",
      error: error.message,
    });
  }
};

/**
 * ================= UPDATE VENDOR =================
 * Admin only
 */
exports.updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.json({
      message: "Vendor updated successfully",
      vendor,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update vendor",
      error: error.message,
    });
  }
};

/**
 * ================= DELETE VENDOR =================
 * Soft delete
 */
exports.deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { status: "inactive" },
      { new: true }
    );

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.json({
      message: "Vendor deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete vendor",
      error: error.message,
    });
  }
};
