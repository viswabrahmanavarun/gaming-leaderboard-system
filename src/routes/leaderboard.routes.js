const express = require("express");
const router = express.Router();

const leaderboardController = require("../controllers/leaderboard.controller");

/**
 * Submit Score
 * POST /api/leaderboard/submit
 */
router.post("/submit", leaderboardController.submitScore);

/**
 * Get Top 10 Players (Cached)
 * GET /api/leaderboard/top
 */
router.get("/top", leaderboardController.getTopPlayers);

/**
 * Get Paginated Leaderboard
 * GET /api/leaderboard?page=1&limit=50
 */
router.get("/", leaderboardController.getPaginatedLeaderboard);

/**
 * Get Player Rank (Cached)
 * GET /api/leaderboard/rank/:user_id
 */
router.get("/rank/:user_id", leaderboardController.getPlayerRank);

module.exports = router;