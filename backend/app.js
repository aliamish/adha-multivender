const express = require("express");
const ErrorHandler = require("./middleware/error");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const cors = require("cors");
const user = require("./controller/user");
const shop = require("./controller/shop");
require("dotenv").config({ path: "backend/config/.env" });

const app = express();

// ✅ Middlewares
app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));

// ✅ CORS setup
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// ✅ Static files (uploads folder)
app.use("/", express.static("uploads"));

// ✅ Routes
app.use("/api/v2/user", user);
app.use("/api/v2/shop", shop);

// ✅ Global error handler (should be last)
app.use(ErrorHandler);

module.exports = app;
