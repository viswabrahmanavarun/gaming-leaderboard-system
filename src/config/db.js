const { Pool } = require("pg");
require("dotenv").config();

/**
 * PostgreSQL Connection Pool
 * Works for:
 * - Local development
 * - Docker container (DB_HOST=postgres)
 * - Production deployment
 */

const pool = new Pool({
  user: process.env.DB_USER || "varun",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "leaderboard",
  password: process.env.DB_PASSWORD || "varun",
  port: process.env.DB_PORT
    ? parseInt(process.env.DB_PORT)
    : 5432,
  max: 20, // max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: {
    rejectUnauthorized: false
  },
});

/**
 * Verify DB connection on startup
 */
pool
  .connect()
  .then((client) => {
    console.log("Connected to PostgreSQL");
    client.release();
  })
  .catch((err) => {
    console.error("Database connection error:", err.message);
  });

/**
 * Graceful shutdown
 */
process.on("SIGINT", async () => {
  console.log("Closing PostgreSQL pool...");
  await pool.end();
  process.exit(0);
});

module.exports = pool;