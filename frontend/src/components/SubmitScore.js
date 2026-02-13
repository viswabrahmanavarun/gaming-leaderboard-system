import React, { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000/api/leaderboard";

const SubmitScore = ({ onScoreSubmitted }) => {
  const [userId, setUserId] = useState("");
  const [score, setScore] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || !score) {
      setMessage("Please enter both User ID and Score");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await axios.post(`${API_BASE}/submit`, {
        user_id: Number(userId),
        score: Number(score),
      });

      setMessage("✅ Score submitted successfully!");

      setUserId("");
      setScore("");

      // Refresh leaderboard after submit
      if (onScoreSubmitted) {
        onScoreSubmitted();
      }

    } catch (error) {
      console.error("Error submitting score:", error);
      setMessage("❌ Failed to submit score");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: "40px" }}>
      <h2>🎮 Submit Score</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <input
            type="number"
            placeholder="Enter User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            style={{ padding: "8px", marginRight: "10px" }}
          />

          <input
            type="number"
            placeholder="Enter Score"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            style={{ padding: "8px", marginRight: "10px" }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{ padding: "8px 15px", cursor: "pointer" }}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>

      {message && (
        <p style={{ marginTop: "10px" }}>
          {message}
        </p>
      )}
    </div>
  );
};

export default SubmitScore;