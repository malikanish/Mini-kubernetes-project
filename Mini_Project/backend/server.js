import express from "express";
import mysql from "mysql2";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MySQL connection using .env values
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "root",
  port: process.env.DB_PORT || 3306,
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
  } else {
    console.log("✅ MySQL connected as:", process.env.DB_USER);

    // ✅ Create scores table if it does not exist
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        score INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.query(createTableQuery, (err) => {
      if (err) {
        console.error("❌ Error creating scores table:", err.message);
      } else {
        console.log("✅ Scores table ready!");
      }
    });
  }
});

// ====================== Routes ======================

// 📌 Get top 10 scores
app.get("/scores", (req, res) => {
  db.query(
    "SELECT id, name, score FROM scores ORDER BY score DESC LIMIT 10",
    (err, results) => {
      if (err) {
        console.error("❌ Error fetching scores:", err);
        return res.status(500).json({ error: "Failed to fetch scores" });
      }
      res.json(results);
    }
  );
});

// 📌 Save a new score
app.post("/scores", (req, res) => {
  const { player, score } = req.body;

  if (!player || !score) {
    return res
      .status(400)
      .json({ error: "Player name and score are required" });
  }

  db.query(
    "INSERT INTO scores (name, score) VALUES (?, ?)",
    [player, score],
    (err, result) => {
      if (err) {
        console.error("❌ Error inserting score:", err);
        return res.status(500).json({ error: "Failed to save score" });
      }
      res.status(201).json({
        id: result.insertId,
        name: player,
        score,
      });
    }
  );
});

// ====================== Start Server ======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
