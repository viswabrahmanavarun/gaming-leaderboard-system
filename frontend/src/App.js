import React from "react";
import { FaGamepad } from "react-icons/fa";
import "./App.css";

import TopLeaderboard from "./components/TopLeaderboard";
import PlayerRank from "./components/PlayerRank";
import SubmitScore from "./components/SubmitScore";

function App() {
  return (
    <div className="app-wrapper">
      <div className="container">
        <h1 className="main-title">
          <FaGamepad className="title-icon" />
          Gaming Leaderboard
        </h1>

        <div className="card">
          <SubmitScore />
        </div>

        <div className="card">
          <TopLeaderboard />
        </div>

        <div className="card">
          <PlayerRank />
        </div>
      </div>
    </div>
  );
}

export default App;