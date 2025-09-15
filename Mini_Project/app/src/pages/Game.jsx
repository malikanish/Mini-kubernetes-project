import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

export default function Game() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }])
  const [food, setFood] = useState({ x: 15, y: 15 })
  const [direction, setDirection] = useState({ x: 1, y: 0 })
  const [isAlive, setIsAlive] = useState(true)
  const [score, setScore] = useState(0)
  const [playerName, setPlayerName] = useState("")
  const [gameStarted, setGameStarted] = useState(false)
  const [scoreSaved, setScoreSaved] = useState(false) // prevent duplicate saves

  const gridSize = 20
  const navigate = useNavigate()

  // Keyboard controls
  useEffect(() => {
    if (!gameStarted) return
    function handleKey(e) {
      switch (e.key) {
        case "ArrowUp":
          if (direction.y === 0) setDirection({ x: 0, y: -1 })
          break
        case "ArrowDown":
          if (direction.y === 0) setDirection({ x: 0, y: 1 })
          break
        case "ArrowLeft":
          if (direction.x === 0) setDirection({ x: -1, y: 0 })
          break
        case "ArrowRight":
          if (direction.x === 0) setDirection({ x: 1, y: 0 })
          break
        default:
          break
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [direction, gameStarted])

  // Game loop
  useEffect(() => {
    if (!isAlive || !gameStarted) return
    const interval = setInterval(() => {
      setSnake(prev => {
        const newSnake = [...prev]
        const head = {
          x: newSnake[0].x + direction.x,
          y: newSnake[0].y + direction.y
        }

        // Collision (walls)
        if (
          head.x < 0 ||
          head.x >= gridSize ||
          head.y < 0 ||
          head.y >= gridSize
        ) {
          setIsAlive(false)
          return prev
        }

        // Collision (self)
        if (newSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
          setIsAlive(false)
          return prev
        }

        newSnake.unshift(head)

        // Eating food
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 10)
          setFood({
            x: Math.floor(Math.random() * gridSize),
            y: Math.floor(Math.random() * gridSize)
          })
        } else {
          newSnake.pop()
        }

        return newSnake
      })
    }, 150)

    return () => clearInterval(interval)
  }, [direction, isAlive, food, gameStarted])

  useEffect(() => {
    if (!isAlive && score > 0 && !scoreSaved) {
      const API_BASE =
        window.location.hostname === "localhost"
          ? "http://localhost:5000"   // ✅ FIXED: same port as backend
          : "http://snake-backend:5000"

      fetch(`${API_BASE}/scores`, {   // ✅ FIXED: /scores (no /api)
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player: playerName || "Anonymous", score })
      })
        .then(res => res.json())
        .then(data => {
          console.log("✅ Score saved:", data)
          setScoreSaved(true)
        })
        .catch(err => console.error("❌ Error saving score:", err))
    }
  }, [isAlive, score, playerName, scoreSaved])


  // ✅ Reset game state (Play Again)
  const handlePlayAgain = () => {
    setSnake([{ x: 10, y: 10 }])
    setFood({ x: 15, y: 15 })
    setDirection({ x: 1, y: 0 })
    setIsAlive(true)
    setScore(0)
    setScoreSaved(false)
    setGameStarted(true)
  }

  // UI
  if (!gameStarted) {
    return (
      <section className="flex flex-col items-center py-10">
        <h2 className="text-2xl font-bold mb-4">Enter Player Name</h2>
        <input
          type="text"
          value={playerName}
          onChange={e => setPlayerName(e.target.value)}
          placeholder="Your name"
          className="px-3 py-2 rounded text-black"
        />
        <button
          onClick={() => setGameStarted(true)}
          className="mt-4 bg-teal-500 text-white px-4 py-2 rounded"
          disabled={!playerName}
        >
          Start Game
        </button>
      </section>
    )
  }

  return (
    <section className="flex flex-col items-center py-10">
      <h2 className="text-2xl font-bold mb-4">Snake Game</h2>
      <p className="mb-4 text-teal-400 font-semibold">Score: {score}</p>

      {!isAlive && (
        <div className="flex flex-col items-center gap-3 mb-4">
          <p className="text-red-400 font-bold">Game Over!</p>
          <button
            onClick={handlePlayAgain}
            className="bg-teal-500 text-white px-4 py-2 rounded"
          >
            Play Again
          </button>
          <button
            onClick={() => navigate("/")}
            className="bg-slate-600 text-white px-4 py-2 rounded"
          >
            Go Home
          </button>
        </div>
      )}

      <div
        className="grid bg-slate-900"
        style={{
          gridTemplateRows: `repeat(${gridSize}, 20px)`,
          gridTemplateColumns: `repeat(${gridSize}, 20px)`
        }}
      >
        {Array.from({ length: gridSize }).map((_, row) =>
          Array.from({ length: gridSize }).map((_, col) => {
            const isSnake = snake.some(seg => seg.x === col && seg.y === row)
            const isFood = food.x === col && food.y === row
            return (
              <div
                key={`${row}-${col}`}
                className={`w-5 h-5 border border-slate-800 ${
                  isSnake ? "bg-green-400" : isFood ? "bg-red-400" : ""
                }`}
              />
            )
          })
        )}
      </div>
    </section>
  )
}
