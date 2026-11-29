import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Code2, Plus, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  listSnippets, createSnippet, updateSnippet, deleteSnippet, toggleFavorite as toggleSnippetFavorite, toggleVisibility as toggleSnippetVisibility
} from '../services/snippetService'
import { listCategories } from '../services/categoryService'
import ResourceCard from '../components/ResourceCard'
import SearchBar from '../components/SearchBar'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'

const LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'HTML', 'CSS', 'SQL', 'PHP', 'Go', 'Rust', 'JSON', 'Bash', 'Other']

const emptyForm = { title: '', description: '', code: '', language: 'JavaScript', category_id: '', tags: '', visibility: 'private' }

export default function Snippets() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [snippets, setSnippets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(params.get('q') || '')
  const [language, setLanguage] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sortDesc, setSortDesc] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await listSnippets(user.id, { search, language, categoryId })
      setSnippets(sortDesc ? data : [...data].reverse())
    } finally {
      setLoading(false)
    }
  }, [user, search, language, categoryId, sortDesc])

  useEffect(() => { load() }, [load])
  useEffect(() => { if (user) listCategories(user.id).then(setCategories).catch(() => {}) }, [user])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setModalOpen(true) }
  const openEdit = (s) => {
    setEditing(s)
    setForm({
      title: s.title, description: s.description || '', code: s.code, language: s.language,
      category_id: s.category_id || '', tags: (s.tags || []).join(', '), visibility: s.visibility
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    if (!form.title.trim()) return setError('Title is required.')
    if (!form.code.trim()) return setError('Code content is required.')
    setError('')
    setSaving(true)
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      code: form.code,
      language: form.language,
      category_id: form.category_id || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      visibility: form.visibility
    }
    try {
      if (editing) await updateSnippet(editing.id, payload)
      else await createSnippet(user.id, payload)
      setModalOpen(false)
      await load()
    } catch (err) {
      setError(err.message || 'Failed to save snippet.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteSnippet(deleteTarget.id)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggleFavorite = async (s) => {
    setSnippets((prev) => prev.map((x) => x.id === s.id ? { ...x, is_favorite: !x.is_favorite } : x))
    try { await toggleSnippetFavorite(s.id, !s.is_favorite) } catch { load() }
  }

  const handleToggleVisibility = async (s) => {
    const next = s.visibility === 'public' ? 'private' : 'public'
    setSnippets((prev) => prev.map((x) => x.id === s.id ? { ...x, visibility: next } : x))
    try { await toggleSnippetVisibility(s.id, next) } catch { load() }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">My Snippets</h1>
          <p className="text-text-secondary text-sm mt-1">{snippets.length} saved snippet{snippets.length !== 1 && 's'}</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={18} /> New Snippet</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search by title, description or code..." /></div>
        <select className="input-field sm:w-44" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="">All Languages</option>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select className="input-field sm:w-44" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn-secondary sm:w-40" onClick={() => setSortDesc((v) => !v)}>
          {sortDesc ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent-primary" size={28} /></div>
      ) : snippets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Code2}
            title={search || language || categoryId ? 'No snippets match your filters' : 'No snippets yet'}
            description="Save reusable code so you never have to search for it twice."
            actionLabel="Add a snippet"
            onAction={openCreate}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {snippets.map((s) => (
            <ResourceCard
              key={s.id}
              type="snippet"
              resource={s}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onToggleFavorite={handleToggleFavorite}
              onToggleVisibility={handleToggleVisibility}
            />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Snippet' : 'New Snippet'} maxWidth="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
          <div>
            <label className="label-text">Title</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label-text">Description</label>
            <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Language</label>
              <select className="input-field" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Category</label>
              <select className="input-field" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Code</label>
            <textarea className="input-field font-mono text-sm min-h-[160px]" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <p className="text-xs text-text-secondary mt-1">{form.code.length} characters</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">Tags (comma separated)</label>
              <input className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Visibility</label>
              <select className="input-field" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
                <option value="private">Private</option>
                <option value="public">Public</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 size={18} className="animate-spin" />}
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Snippet'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Snippet" maxWidth="max-w-sm">
        <p className="text-sm text-text-secondary mb-5">Are you sure you want to delete "{deleteTarget?.title}"? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </Modal>
    </div>
  )
}
