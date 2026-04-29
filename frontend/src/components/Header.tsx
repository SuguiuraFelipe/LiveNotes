import { downloadNote } from '../services/api'
import { getUserColor } from '../utils/colors'

interface Props {
  noteId: string
  connected: boolean
  lastEditor: string
  activeUsers: string[]
  isDark: boolean
  onToggleTheme: () => void
}

export default function Header({ noteId, connected, lastEditor, activeUsers, isDark, onToggleTheme }: Props) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="logo">LiveNotes</span>
        <span className="note-id">#{noteId.slice(0, 8)}</span>
      </div>

      <div className="header-center">
        {lastEditor && (
          <span className="last-editor" style={{ color: getUserColor(lastEditor) }}>
            ✎ Last edited by {lastEditor}
          </span>
        )}
      </div>

      <div className="header-right">
        {/* Online users legend */}
        {activeUsers.length > 0 && (
          <div className="user-legend">
            {activeUsers.map(name => (
              <div key={name} className="user-legend-item">
                <span
                  className="user-legend-dot"
                  style={{ backgroundColor: getUserColor(name) }}
                />
                <span
                  className="user-legend-name"
                  style={{ color: getUserColor(name) }}
                >
                  {name}
                </span>
              </div>
            ))}
          </div>
        )}

        <span className={`status ${connected ? 'connected' : 'disconnected'}`}>
          {connected ? 'Live' : 'Connecting...'}
        </span>

        <button className="btn btn-secondary" onClick={() => downloadNote(noteId)}>
          Download as TXT
        </button>

        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}
