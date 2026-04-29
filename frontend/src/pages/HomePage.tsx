import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createNote } from '../services/api'

interface Props {
  isDark: boolean
  onToggleTheme: () => void
}

export default function HomePage({ isDark, onToggleTheme }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleCreate = async () => {
    setLoading(true)
    setError('')
    try {
      const note = await createNote()
      navigate(`/notes/${note.id}`)
    } catch {
      setError('Failed to create note. Is the backend running?')
      setLoading(false)
    }
  }

  return (
    <div className="home-container">
      <button
        className="theme-toggle theme-toggle-float"
        onClick={onToggleTheme}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? '☀️' : '🌙'}
      </button>

      <div className="home-card">
        <h1 className="home-title">LiveNotes</h1>
        <p className="home-subtitle">
          Collaborative real-time note editing — share a link, start writing together.
        </p>
        <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
          {loading ? 'Creating...' : 'Create New Note'}
        </button>
        {error && <p className="form-error">{error}</p>}
      </div>
    </div>
  )
}
