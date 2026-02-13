# 🎮 Gaming Leaderboard System
Scalable, High-Performance Leaderboard with Redis Caching

## 🛠 Tech Stack

### Backend
- Node.js
- Express.js
- PostgreSQL
- Redis
- New Relic

### Frontend
- React.js
- Axios
- Framer Motion

### Load Testing
- Python (Multithreaded)

## 🏗 Architecture

Client (React)
        ↓
Node.js API Server
        ↓
Redis (Top 10 Cache)
        ↓
PostgreSQL (Primary Database)

###Database Schema

Add:
CREATE TABLE leaderboard (
   id SERIAL PRIMARY KEY,
   user_id INT UNIQUE,
   total_score INT NOT NULL DEFAULT 0
);


## 📡 API Endpoints

### Submit Score
POST /api/leaderboard/submit

Body:
{
  "user_id": 101,
  "score": 50
}

### Get Top 10
GET /api/leaderboard/top

### Get Player Rank
GET /api/leaderboard/rank/:user_id

### Paginated Leaderboard
GET /api/leaderboard?page=1&limit=10


## ⚡ Caching Strategy

- Top 10 leaderboard cached in Redis
- Cache invalidated when score is updated
- Reduces database load
- Improves latency


## 🚀 Performance

Submit API: ~5–10ms  
Top 10 API (cached): ~2–3ms  
Rank API: ~20–30ms  
Database size tested: 5.6+ million records  

No failures under concurrent load.


##How to Run Locally##

Backend
npm install
npm run dev

Frontend
cd frontend
npm install
npm start

##Run with Docker##
docker-compose up --build

##Load Testing##
python3 load_test.py

## 🔮 Future Improvements

- Redis Sorted Sets for ranking
- WebSocket real-time updates
- Horizontal scaling with Load Balancer
- Read replicas for DB
- Authentication layer
- CI/CD pipeline

