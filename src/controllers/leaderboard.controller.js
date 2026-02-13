const leaderboardService = require("../services/leaderboard.service");

/**
 * Submit Score Controller
 * POST /api/leaderboard/submit
 */
const submitScore = async (req, res, next) => {
  try {
    const { user_id, score } = req.body;

    // Basic validation
    if (!user_id || !score) {
      return res.status(400).json({
        message: "user_id and score are required",
      });
    }

    if (isNaN(user_id) || isNaN(score)) {
      return res.status(400).json({
        message: "user_id and score must be numeric values",
      });
    }

    await leaderboardService.submitScore(
      Number(user_id),
      Number(score)
    );

    // ✅ Match test expectation
    return res.status(200).json({
      message: "Score submitted successfully",
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get Top 10 Players Controller
 * GET /api/leaderboard/top
 */
const getTopPlayers = async (req, res, next) => {
  try {
    const players = await leaderboardService.getTopPlayers();

    // ✅ Return array directly (test expects this)
    return res.status(200).json(players);

  } catch (error) {
    next(error);
  }
};

/**
 * Get Paginated Leaderboard Controller
 * GET /api/leaderboard?page=1&limit=10
 */
const getPaginatedLeaderboard = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await leaderboardService.getPaginatedLeaderboard(
      page,
      limit
    );

    return res.status(200).json(result);

  } catch (error) {
    next(error);
  }
};

/**
 * Get Player Rank Controller
 * GET /api/leaderboard/rank/:user_id
 */
const getPlayerRank = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    if (!user_id || isNaN(user_id)) {
      return res.status(400).json({
        message: "Valid user_id is required",
      });
    }

    const result = await leaderboardService.getPlayerRank(
      Number(user_id)
    );

    return res.status(200).json(result);

  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitScore,
  getTopPlayers,
  getPaginatedLeaderboard,
  getPlayerRank,
};