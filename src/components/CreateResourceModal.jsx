import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Code2, Bookmark, FileText, Loader2 } from 'lucide-react'
import Modal from './Modal'
import { useAuth } from '../hooks/useAuth'
import { listCategories } from '../services/categoryService'
import { createSnippet } from '../services/snippetService'
import { createBookmark } from '../services/bookmarkService'
import { createNote } from '../services/noteService'
import { isValidUrl } from '../utils/validators'

const LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'HTML', 'CSS', 'SQL', 'PHP', 'Go', 'Rust', 'JSON', 'Bash', 'Other']

const TYPES = [
  { key: 'snippet', label: 'Snippet', icon: Code2 },
  { key: 'bookmark', label: 'Bookmark', icon: Bookmark },
  { key: 'note', label: 'Note', icon: FileText }
]

const emptyState = {
  title: '', description: '', code: '', language: 'JavaScript', url: '', content: '',
  category_id: '', tags: '', visibility: 'private'
}

export default function CreateResourceModal({ open, onClose }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [type, setType] = useState('snippet')
  const [form, setForm] = useState(emptyState)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open && user) {
      listCategories(user.id).then(setCategories).catch(() => {})
      setForm(emptyState)
      setError('')
    }
  }, [open, user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading || !user) return
    if (!form.title.trim()) { setError('Title is required.'); return }
    if (type === 'snippet' && !form.code.trim()) { setError('Code content is required.'); return }
    if (type === 'bookmark' && !isValidUrl(form.url)) { setError('Enter a valid URL (including https://).'); return }
    if (type === 'note' && !form.content.trim()) { setError('Note content is required.'); return }

    setError('')
    setLoading(true)
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean)
    const base = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      category_id: form.category_id || null,
      tags,
      visibility: form.visibility
    }

    try {
      if (type === 'snippet') {
        await createSnippet(user.id, { ...base, code: form.code, language: form.language })
        navigate('/snippets')
      } else if (type === 'bookmark') {
        await createBookmark(user.id, { ...base, url: form.url.trim() })
        navigate('/bookmarks')
      } else {
        await createNote(user.id, { ...base, content: form.content })
        navigate('/notes')
      }
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to create resource.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Resource" maxWidth="max-w-xl">
      <div className="flex gap-2 mb-5">
        {TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => setType(t.key)}
            className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border text-sm font-medium transition-colors ${
              type === t.key ? 'border-accent-primary bg-accent-primary/10 text-accent-primary' : 'border-border text-text-secondary hover:bg-bg-secondary'
            }`}
          >
            <t.icon size={18} />
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>
        )}

        <div>
          <label className="label-text">Title</label>
          <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Give it a clear title" />
        </div>

        <div>
          <label className="label-text">Description</label>
          <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional short description" />
        </div>

        {type === 'snippet' && (
          <>
            <div>
              <label className="label-text">Language</label>
              <select className="input-field" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Code</label>
              <textarea
                className="input-field font-mono text-sm min-h-[140px]"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="Paste your code here..."
              />
              <p className="text-xs text-text-secondary mt-1">{form.code.length} characters</p>
            </div>
          </>
        )}

        {type === 'bookmark' && (
          <div>
            <label className="label-text">URL</label>
            <input className="input-field" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://example.com/article" />
          </div>
        )}

        {type === 'note' && (
          <div>
            <label className="label-text">Content (Markdown supported)</label>
            <textarea
              className="input-field text-sm min-h-[160px]"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write your technical notes..."
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">Category</label>
            <select className="input-field" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label-text">Visibility</label>
            <select className="input-field" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label-text">Tags (comma separated)</label>
          <input className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="react, hooks, performance" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Saving...' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
