import React, { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000/api/leaderboard";

const PlayerRank = () => {
  const [userId, setUserId] = useState("");
  const [rankData, setRankData] = useState(null);

  const fetchRank = async () => {
    if (!userId) return;

    try {
      const response = await axios.get(`${API_BASE}/rank/${userId}`);
      setRankData(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching rank:", error);
      setRankData(null);
    }
  };

  return (
    <div>
      <h2>🔎 Check Player Rank</h2>
      <input
        type="number"
        placeholder="Enter User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />
      <button onClick={fetchRank} style={{ marginLeft: "10px" }}>
        Check Rank
      </button>

      {rankData && (
        <div style={{ marginTop: "20px" }}>
          <p><strong>User ID:</strong> {rankData.user_id}</p>
          <p><strong>Total Score:</strong> {rankData.total_score}</p>
          <p><strong>Rank:</strong> {rankData.rank}</p>
        </div>
      )}
    </div>
  );
};

export default PlayerRank;