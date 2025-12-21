const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");

// Load env variables
dotenv.config();

// Initialize app
const app = express();

// Connect Database
connectDB();

// Global Middlewares
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Rate Limiter (basic protection)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP
});
app.use(limiter);

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/product", require("./routes/product.routes"))
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/vendors", require("./routes/vendor.routes"));
app.use("/api/purchaseOrders", require("./routes/purchaseOrder.routes"));
app.use("/api/invoices", require("./routes/invoice.routes"));
app.use("/api/stockMovements", require("./routes/stockMovement.routes"));
app.use("/api/dashboard", require("./routes/dashboardStats.routes"));


// Health check route (optional but smart)
app.get("/", (req, res) => {
  res.json({ status: "API running" });
});

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
