import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import { getNote, type Note } from '../services/api'
import { createClient, sendEdit, type NoteUpdate } from '../services/websocket'
import { applyEdit, segmentsToText, type Segment } from '../utils/segments'
import { getUserColor } from '../utils/colors'
import NameModal from '../components/NameModal'
import Header from '../components/Header'

interface Props {
  isDark: boolean
  onToggleTheme: () => void
}

export default function NotePage({ isDark, onToggleTheme }: Props) {
  const { id } = useParams<{ id: string }>()
  const [note, setNote] = useState<Note | null>(null)
  const [segments, setSegments] = useState<Segment[]>([])
  const [content, setContent] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [showModal, setShowModal] = useState(true)
  const [lastEditor, setLastEditor] = useState('')
  const [activeUsers, setActiveUsers] = useState<string[]>([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')

  const clientRef = useRef<Client | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Ref so debounce closure always reads the latest segments without stale state
  const segmentsRef = useRef<Segment[]>([])

  useEffect(() => {
    if (!id) return
    getNote(id)
      .then(n => {
        setNote(n)
        let segs: Segment[] = []
        if (n.segmentsJson) {
          try { segs = JSON.parse(n.segmentsJson) } catch { /* ignore */ }
        }
        if (!segs.length && n.content) {
          segs = [{ text: n.content, authorName: '' }]
        }
        segmentsRef.current = segs
        setSegments(segs)
        setContent(segmentsToText(segs))
      })
      .catch(() => setError('Note not found.'))
  }, [id])

  const connectWebSocket = useCallback((name: string) => {
    if (!id) return

    const client = createClient(
      id,
      name,
      (update: NoteUpdate) => {
        if (update.authorName !== name) {
          let segs: Segment[] = []
          if (update.segmentsJson) {
            try { segs = JSON.parse(update.segmentsJson) } catch { /* ignore */ }
          }
          if (!segs.length) {
            segs = [{ text: update.content, authorName: update.authorName }]
          }
          segmentsRef.current = segs
          setSegments(segs)
          setContent(update.content)
        }
        setLastEditor(update.authorName)
      },
      (users: string[]) => setActiveUsers(users),
      (isConnected: boolean) => setConnected(isConnected),
    )

    client.activate()
    clientRef.current = client
  }, [id])

  const handleNameSubmit = (name: string) => {
    setAuthorName(name)
    setShowModal(false)
    connectWebSocket(name)
  }

  const handleContentChange = (value: string) => {
    const newSegments = applyEdit(segmentsRef.current, value, authorName)
    segmentsRef.current = newSegments
    setSegments(newSegments)
    setContent(value)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (clientRef.current) {
        sendEdit(clientRef.current, id!, {
          authorName,
          content: value,
          segmentsJson: JSON.stringify(segmentsRef.current),
        })
      }
    }, 400)
  }

  useEffect(() => {
    return () => {
      clientRef.current?.deactivate()
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  if (error) return <div className="error-page">{error}</div>
  if (!note) return <div className="loading">Loading note...</div>

  return (
    <div className="note-page">
      {showModal && <NameModal noteId={id!} onSubmit={handleNameSubmit} />}
      <Header
        noteId={id!}
        connected={connected}
        lastEditor={lastEditor}
        activeUsers={activeUsers}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
      <main className="editor-outer">
        {/* Colored display layer — behind the textarea */}
        <div className="editor-display" aria-hidden="true">
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{ color: seg.authorName ? getUserColor(seg.authorName) : 'var(--text)' }}
            >
              {seg.text}
            </span>
          ))}
          {/* Keeps the div height in sync with textarea when content ends in newline */}
          <span>{'​'}</span>
        </div>

        {/* Transparent input layer — on top */}
        <textarea
          className="editor-textarea"
          value={content}
          onChange={e => handleContentChange(e.target.value)}
          placeholder="Start typing your note here..."
          disabled={showModal}
          spellCheck={false}
        />
      </main>
    </div>
  )
}
