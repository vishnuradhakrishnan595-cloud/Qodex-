import { useEffect, useState, useCallback } from 'react'
import { Bookmark as BookmarkIcon, Plus, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  listBookmarks, createBookmark, updateBookmark, deleteBookmark, toggleFavorite as toggleBookmarkFavorite, toggleVisibility as toggleBookmarkVisibility
} from '../services/bookmarkService'
import { listCategories } from '../services/categoryService'
import ResourceCard from '../components/ResourceCard'
import SearchBar from '../components/SearchBar'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { isValidUrl } from '../utils/validators'

const emptyForm = { title: '', url: '', description: '', category_id: '', tags: '', visibility: 'private' }

export default function Bookmarks() {
  const { user } = useAuth()
  const [bookmarks, setBookmarks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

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
      setBookmarks(await listBookmarks(user.id, { search, categoryId }))
    } finally {
      setLoading(false)
    }
  }, [user, search, categoryId])

  useEffect(() => { load() }, [load])
  useEffect(() => { if (user) listCategories(user.id).then(setCategories).catch(() => {}) }, [user])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setModalOpen(true) }
  const openEdit = (b) => {
    setEditing(b)
    setForm({
      title: b.title, url: b.url, description: b.description || '',
      category_id: b.category_id || '', tags: (b.tags || []).join(', '), visibility: b.visibility
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    if (!form.title.trim()) return setError('Title is required.')
    if (!isValidUrl(form.url)) return setError('Enter a valid URL (including https://).')
    setError('')
    setSaving(true)
    const payload = {
      title: form.title.trim(),
      url: form.url.trim(),
      description: form.description.trim() || null,
      category_id: form.category_id || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      visibility: form.visibility
    }
    try {
      if (editing) await updateBookmark(editing.id, payload)
      else await createBookmark(user.id, payload)
      setModalOpen(false)
      await load()
    } catch (err) {
      setError(err.message || 'Failed to save bookmark.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteBookmark(deleteTarget.id)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggleFavorite = async (b) => {
    setBookmarks((prev) => prev.map((x) => x.id === b.id ? { ...x, is_favorite: !x.is_favorite } : x))
    try { await toggleBookmarkFavorite(b.id, !b.is_favorite) } catch { load() }
  }

  const handleToggleVisibility = async (b) => {
    const next = b.visibility === 'public' ? 'private' : 'public'
    setBookmarks((prev) => prev.map((x) => x.id === b.id ? { ...x, visibility: next } : x))
    try { await toggleBookmarkVisibility(b.id, next) } catch { load() }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Bookmarks</h1>
          <p className="text-text-secondary text-sm mt-1">{bookmarks.length} saved link{bookmarks.length !== 1 && 's'}</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={18} /> New Bookmark</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search bookmarks..." /></div>
        <select className="input-field sm:w-52" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent-primary" size={28} /></div>
      ) : bookmarks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookmarkIcon}
            title={search || categoryId ? 'No bookmarks match your filters' : 'No bookmarks yet'}
            description="Save useful docs, articles and tools so you can find them again."
            actionLabel="Add a bookmark"
            onAction={openCreate}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {bookmarks.map((b) => (
            <ResourceCard
              key={b.id}
              type="bookmark"
              resource={b}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onToggleFavorite={handleToggleFavorite}
              onToggleVisibility={handleToggleVisibility}
            />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Bookmark' : 'New Bookmark'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
          <div>
            <label className="label-text">Title</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label-text">URL</label>
            <input className="input-field" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="label-text">Description</label>
            <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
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
            <input className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 size={18} className="animate-spin" />}
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Bookmark'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Bookmark" maxWidth="max-w-sm">
        <p className="text-sm text-text-secondary mb-5">Are you sure you want to delete "{deleteTarget?.title}"? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </Modal>
    </div>
  )
}
