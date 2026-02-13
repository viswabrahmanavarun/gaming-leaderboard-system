import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FaTrophy,
  FaMedal
} from "react-icons/fa";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const API_BASE = "/api/leaderboard";

const TopLeaderboard = () => {
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const previousTopUser = useRef(null);

  const fetchTopPlayers = async () => {
    try {
      const response = await axios.get(`${API_BASE}/top`);

      let data = [];

      if (response.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }

      // 🎉 Confetti if Rank #1 changes
      if (data.length > 0) {
        if (
          previousTopUser.current &&
          previousTopUser.current !== data[0].user_id
        ) {
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
        previousTopUser.current = data[0].user_id;
      }

      setPlayers(data);
      setError(null);
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
      setError("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopPlayers();
    const interval = setInterval(fetchTopPlayers, 3000);
    return () => clearInterval(interval);
  }, []);

  const getRankIcon = (index) => {
    if (index === 0)
      return <FaTrophy style={{ color: "#FFD700" }} />;
    if (index === 1)
      return <FaMedal style={{ color: "#C0C0C0" }} />;
    if (index === 2)
      return <FaMedal style={{ color: "#CD7F32" }} />;
    return `#${index + 1}`;
  };

  const chartData = {
    labels: players.map((p) => p.user_id),
    datasets: [
      {
        label: "Score",
        data: players.map((p) => p.total_score),
        backgroundColor: "#4f46e5",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="leaderboard">
      <h2 className="section-title">
        <FaTrophy className="section-icon" />
        Top 10 Leaderboard
      </h2>

      {loading && <p className="info-text">Loading leaderboard...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && players.length > 0 && (
        <>
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>User ID</th>
                <th>Total Score</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player, index) => (
                <motion.tr
                  key={player.user_id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <td>{getRankIcon(index)}</td>
                  <td>{player.user_id}</td>
                  <td>{player.total_score}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {/* 📊 Chart */}
          <div className="chart-container">
            <Bar data={chartData} />
          </div>
        </>
      )}
    </div>
  );
};

export default TopLeaderboard;