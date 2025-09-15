import React, { useEffect, useState } from 'react'

export default function Leaderboard() {
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // API ka base URL decide karo (local dev ya k8s backend)
  const API_BASE =
    window.location.hostname === 'localhost'
      ? 'http://localhost:5000'
      : 'http://snake-backend:5000'

  useEffect(() => {
    async function fetchScores() {
      try {
        setLoading(true)
        const res = await fetch(`${API_BASE}/scores`)
        if (!res.ok) throw new Error(`Failed: ${res.status}`)
        const data = await res.json()

        console.log("Fetched scores:", data) // 👈 yahan tumhari testing wali line merge kardi
        setScores(data)
      } catch (err) {
        console.error('Error fetching scores:', err)
        setError('Unable to load scores. Try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchScores()
  }, [API_BASE])

  return (
    <section className="max-w-3xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold mb-6">Leaderboard</h2>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : scores.length === 0 ? (
        <p className="text-slate-400">
          No scores yet. Play a game to set the first record!
        </p>
      ) : (
        <ol className="space-y-2">
          {scores.map((s, idx) => (
            <li
              key={s.id}
              className="flex items-center justify-between bg-slate-800 rounded px-4 py-2"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-slate-400">#{idx + 1}</span>
                <span className="font-semibold">{s.name}</span>
              </div>
              <div className="text-teal-400 font-bold">{s.score}</div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
