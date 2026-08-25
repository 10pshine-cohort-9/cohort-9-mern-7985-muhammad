import { useState } from 'react'
import RichTextEditor from './RichTextEditor'

export default function NoteEditor({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note ? note.title : '')
  const [content, setContent] = useState(note ? note.content || '' : '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isEditing = !!note

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSave({ title, content })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="note-editor-overlay" onClick={onCancel}>
      <form
        className="note-editor"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="note-editor-header">
          <h2>{isEditing ? 'Edit Note' : 'New Note'}</h2>
          <button type="button" onClick={onCancel} className="btn-close">&times;</button>
        </div>
        <div className="note-editor-body">
          {error && <p className="error">{error}</p>}
          <input
            type="text"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <RichTextEditor content={content} onChange={setContent} />
        </div>
        <div className="note-editor-footer">
          <button type="button" onClick={onCancel} className="btn-cancel">Cancel</button>
          <button type="submit" disabled={loading} className="btn-save">
            {loading ? 'Saving...' : 'Save Note'}
          </button>
        </div>
      </form>
    </div>
  )
}
