import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { notesAPI } from '../services/api'
import NoteCard from '../components/NoteCard'
import NoteEditor from '../components/NoteEditor'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)

  useEffect(() => {
    async function loadNotes() {
      try {
        const data = await notesAPI.getAll()
        setNotes(data.notes)
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }
    loadNotes()
  }, [])

  const handleCreate = () => {
    setEditingNote(null)
    setEditorOpen(true)
  }

  const handleEdit = (note) => {
    setEditingNote(note)
    setEditorOpen(true)
  }

  const handleSave = async ({ title, content }) => {
    if (editingNote) {
      const data = await notesAPI.update(editingNote._id, { title, content })
      setNotes(notes.map((n) => (n._id === data.note._id ? data.note : n)))
    } else {
      const data = await notesAPI.create({ title, content })
      setNotes([data.note, ...notes])
    }
    setEditorOpen(false)
    setEditingNote(null)
  }

  const handleDelete = async (note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return
    try {
      await notesAPI.delete(note._id)
      setNotes(notes.filter((n) => n._id !== note._id))
    } catch {
      // silently fail
    }
  }

  const handleCancel = () => {
    setEditorOpen(false)
    setEditingNote(null)
  }

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Notes App</h1>
        <div className="header-right">
          <div className="header-user">
            <div className="header-avatar">{initials}</div>
            <span>{user?.name}</span>
          </div>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-top">
          <h2>
            My Notes
            {!loading && <span className="note-count">{notes.length} note{notes.length !== 1 ? 's' : ''}</span>}
          </h2>
          <button onClick={handleCreate} className="btn-create">
            <span>+</span> New Note
          </button>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="empty-state-icon" style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>&#128221;</div>
            <h3>Loading your notes...</h3>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">&#128221;</div>
            <h3>No notes yet</h3>
            <p>Create your first note to get started</p>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {editorOpen && (
        <NoteEditor
          note={editingNote}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  )
}
