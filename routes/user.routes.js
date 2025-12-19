const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getProfile,
  updateUser,
} = require("../controller/user.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// Logged-in user apna profile dekh sakta hai
router.get("/profile", protect, getProfile);

// Admin only
router.get("/", protect, isAdmin, getAllUsers);
router.put("/:id", protect, isAdmin, updateUser);

module.exports = router;
