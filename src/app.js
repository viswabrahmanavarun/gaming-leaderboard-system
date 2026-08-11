const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const leaderboardRoutes = require("./routes/leaderboard.routes");

const app = express();

/* =========================
   Security Middlewares
========================= */

// Secure HTTP headers
app.use(helmet());

// Controlled CORS (allow configured frontend or localhost)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  })
);

/* =========================
   Rate Limiting (INCREASED for Load Testing)
========================= */

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10000,          // allow 10,000 requests per minute (for testing)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests, please try again later.",
  },
});

app.use(limiter);

/* =========================
   General Middlewares
========================= */

// Parse JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan("dev"));

/* =========================
   Routes
========================= */

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Leaderboard System is running securely",
  });
});

// Leaderboard routes
app.use("/api/leaderboard", leaderboardRoutes);

/* =========================
   404 Handler
========================= */
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

/* =========================
   Global Error Handler
========================= */
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

module.exports = app;