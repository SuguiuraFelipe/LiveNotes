import { useState } from 'react'
import axios from 'axios'
import { joinNote } from '../services/api'

interface Props {
  noteId: string
  onSubmit: (name: string) => void
}

export default function NameModal({ noteId, onSubmit }: Props) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setLoading(true)
    setError('')

    try {
      await joinNote(noteId, trimmed)
      onSubmit(trimmed)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setError('This name is already in use. Choose another one.')
      } else {
        setError('Failed to join. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Welcome to LiveNotes</h2>
        <p>Enter your name to start collaborating</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            placeholder="Your name"
            autoFocus
            maxLength={50}
            disabled={loading}
          />
          {error && <p className="modal-error">{error}</p>}
          <button type="submit" disabled={!name.trim() || loading} className="btn btn-primary">
            {loading ? 'Joining...' : 'Start Editing'}
          </button>
        </form>
      </div>
    </div>
  )
}
