const pool = require("../src/config/db");
const redis = require("../src/config/redis");

const syncLeaderboardToRedis = async () => {
  try {
    console.log("Starting Redis sync...");

    // 1️⃣ Get top 100 leaderboard from Postgres
    const result = await pool.query(`
      SELECT user_id, total_score
      FROM leaderboard
      ORDER BY total_score DESC
      LIMIT 100
    `);

    const leaderboard = result.rows;

    if (!leaderboard.length) {
      console.log("No leaderboard data found.");
      process.exit(0);
    }

    // 2️⃣ Clear existing Redis sorted set
    await redis.del("leaderboard");

    // 3️⃣ Add users to Redis sorted set
    const pipeline = redis.pipeline();

    leaderboard.forEach((user) => {
      pipeline.zadd("leaderboard", user.total_score, user.user_id);
    });

    await pipeline.exec();

    console.log("Leaderboard synced to Redis successfully ✅");
    console.log(`Synced ${leaderboard.length} users`);

    process.exit(0);

  } catch (error) {
    console.error("Redis sync failed ❌", error);
    process.exit(1);
  }
};

syncLeaderboardToRedis();