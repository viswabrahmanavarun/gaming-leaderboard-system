const request = require("supertest");
const app = require("../app");

describe("Leaderboard API Tests", () => {

  // Health Check
  it("should return health status", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("OK");
  });

  // Submit Score
  it("should submit score successfully", async () => {
    const res = await request(app)
      .post("/api/leaderboard/submit")
      .send({
        user_id: 9999999,
        score: 100
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBeDefined();
  });

  // Get Top 10
  it("should fetch top leaderboard", async () => {
    const res = await request(app)
      .get("/api/leaderboard/top");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // Get Rank
  it("should fetch user rank", async () => {
    const res = await request(app)
      .get("/api/leaderboard/rank/9999999");

    expect(res.statusCode).toBe(200);
  });

});