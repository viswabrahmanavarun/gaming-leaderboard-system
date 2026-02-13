const pool = require("../config/db");
const redis = require("../config/redis");

const LEADERBOARD_KEY = "leaderboard:zset";
const LEADERBOARD_TTL = 3600; // 1 hour

/**
 * Submit Score
 * Atomic DB + Redis sync
 */
const submitScore = async (userId, score) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Insert game session
    await client.query(
      `
      INSERT INTO game_sessions (user_id, score, game_mode)
      VALUES ($1, $2, 'solo')
      `,
      [userId, score]
    );

    // Atomic UPSERT leaderboard
    await client.query(
      `
      INSERT INTO leaderboard (user_id, total_score)
      VALUES ($1, $2)
      ON CONFLICT (user_id)
      DO UPDATE
      SET total_score = leaderboard.total_score + EXCLUDED.total_score
      `,
      [userId, score]
    );

    await client.query("COMMIT");

    /**
     * Redis Sync (ZSET)
     * zincrby is atomic in Redis
     */
    await redis.zincrby(LEADERBOARD_KEY, score, userId);

    // Ensure TTL is set
    const ttl = await redis.ttl(LEADERBOARD_KEY);
    if (ttl === -1) {
      await redis.expire(LEADERBOARD_KEY, LEADERBOARD_TTL);
    }

    return { message: "Score submitted successfully" };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Get Top 10 Players
 * Primary: Redis
 * Fallback: Postgres
 */
const getTopPlayers = async () => {
  // Try Redis first
  const topPlayers = await redis.zrevrange(
    LEADERBOARD_KEY,
    0,
    9,
    "WITHSCORES"
  );

  if (topPlayers && topPlayers.length > 0) {
    const result = [];

    for (let i = 0; i < topPlayers.length; i += 2) {
      result.push({
        user_id: parseInt(topPlayers[i]),
        total_score: parseInt(topPlayers[i + 1]),
      });
    }

    return result;
  }

  /**
   * Redis miss → fallback to DB
   */
  const dbResult = await pool.query(`
    SELECT user_id, total_score
    FROM leaderboard
    ORDER BY total_score DESC
    LIMIT 10
  `);

  /**
   * Repopulate Redis ZSET
   */
  for (const row of dbResult.rows) {
    await redis.zadd(LEADERBOARD_KEY, row.total_score, row.user_id);
  }

  await redis.expire(LEADERBOARD_KEY, LEADERBOARD_TTL);

  return dbResult.rows;
};

/**
 * Get Paginated Leaderboard
 * Redis-based pagination
 */
const getPaginatedLeaderboard = async (page = 1, limit = 10) => {
  const start = (page - 1) * limit;
  const end = start + limit - 1;

  const players = await redis.zrevrange(
    LEADERBOARD_KEY,
    start,
    end,
    "WITHSCORES"
  );

  /**
   * If Redis empty → sync from DB first
   */
  if (!players || players.length === 0) {
    const dbResult = await pool.query(`
      SELECT user_id, total_score
      FROM leaderboard
      ORDER BY total_score DESC
    `);

    for (const row of dbResult.rows) {
      await redis.zadd(LEADERBOARD_KEY, row.total_score, row.user_id);
    }

    await redis.expire(LEADERBOARD_KEY, LEADERBOARD_TTL);

    return getPaginatedLeaderboard(page, limit);
  }

  const result = [];
  let rank = start + 1;

  for (let i = 0; i < players.length; i += 2) {
    result.push({
      user_id: parseInt(players[i]),
      total_score: parseInt(players[i + 1]),
      rank: rank++,
    });
  }

  return result;
};

/**
 * Get Player Rank
 * O(log N) using Redis
 * Fallback to DB if missing
 */
const getPlayerRank = async (userId) => {
  let rank = await redis.zrevrank(LEADERBOARD_KEY, userId);

  // If Redis miss → fallback to DB
  if (rank === null) {
    const dbResult = await pool.query(
      `
      SELECT total_score FROM leaderboard
      WHERE user_id = $1
      `,
      [userId]
    );

    if (dbResult.rows.length === 0) {
      return { message: "User not found in leaderboard" };
    }

    const userScore = dbResult.rows[0].total_score;

    const rankResult = await pool.query(
      `
      SELECT COUNT(*) + 1 AS rank
      FROM leaderboard
      WHERE total_score > $1
      `,
      [userScore]
    );

    return {
      user_id: parseInt(userId),
      total_score: parseInt(userScore),
      rank: parseInt(rankResult.rows[0].rank),
    };
  }

  const score = await redis.zscore(LEADERBOARD_KEY, userId);

  return {
    user_id: parseInt(userId),
    total_score: parseInt(score),
    rank: rank + 1,
  };
};

module.exports = {
  submitScore,
  getTopPlayers,
  getPaginatedLeaderboard,
  getPlayerRank,
};