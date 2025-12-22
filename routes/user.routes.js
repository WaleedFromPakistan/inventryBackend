const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getProfile,
  updateUser,
  deleteUser
} = require("../controller/user.controller");

const { protect } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

// Logged-in user apna profile dekh sakta hai
router.get("/profile", protect, getProfile);

// Admin only
router.get("/", protect, isAdmin, getAllUsers);
router.put("/:id", protect, isAdmin, updateUser);
router.delete("/:id", protect, isAdmin, deleteUser);


module.exports = router;
