import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'

export default function RichTextEditor({ content, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: content || '',
    editorProps: {
      attributes: {
        'data-placeholder': 'Start writing...',
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
  })

  if (!editor) return null

  const btn = (active, onClick, label) => (
    <button
      type="button"
      onClick={onClick}
      className={active ? 'active' : ''}
    >
      {label}
    </button>
  )

  return (
    <div className="rich-editor">
      <div className="rich-editor-toolbar">
        {btn(
          editor.isActive('bold'),
          () => editor.chain().focus().toggleBold().run(),
          <strong>B</strong>
        )}
        {btn(
          editor.isActive('italic'),
          () => editor.chain().focus().toggleItalic().run(),
          <em>I</em>
        )}
        {btn(
          editor.isActive('underline'),
          () => editor.chain().focus().toggleUnderline().run(),
          <span style={{ textDecoration: 'underline' }}>U</span>
        )}
        <span className="toolbar-divider" />
        {btn(
          editor.isActive('heading', { level: 2 }),
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          'H2'
        )}
        {btn(
          editor.isActive('heading', { level: 3 }),
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          'H3'
        )}
        <span className="toolbar-divider" />
        {btn(
          editor.isActive('bulletList'),
          () => editor.chain().focus().toggleBulletList().run(),
          '\u2022'
        )}
        {btn(
          editor.isActive('orderedList'),
          () => editor.chain().focus().toggleOrderedList().run(),
          '1.'
        )}
      </div>
      <EditorContent editor={editor} className="rich-editor-content" />
    </div>
  )
}
