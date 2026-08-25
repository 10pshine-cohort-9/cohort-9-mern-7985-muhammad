const ACCENT_COLORS = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #ec4899, #f43f5e)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #3b82f6, #6366f1)',
  'linear-gradient(135deg, #14b8a6, #22d3ee)',
  'linear-gradient(135deg, #f97316, #facc15)',
  'linear-gradient(135deg, #8b5cf6, #ec4899)',
]

export default function NoteCard({ note, index, onEdit, onDelete }) {
  const date = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  const plainText = note.content
    ? note.content.replace(/<[^>]+>/g, '').trim()
    : ''

  const accent = ACCENT_COLORS[index % ACCENT_COLORS.length]

  return (
    <div className="note-card">
      <div className="note-card-accent" style={{ background: accent }} />
      <div className="note-card-body">
        <h3 className="note-card-title">{note.title}</h3>
        {plainText && <p className="note-card-preview">{plainText}</p>}
        <p className="note-card-date">{date}</p>
      </div>
      <div className="note-card-actions">
        <button onClick={() => onEdit(note)} className="btn-edit">Edit</button>
        <button onClick={() => onDelete(note)} className="btn-delete">Delete</button>
      </div>
    </div>
  )
}
