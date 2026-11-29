import { useEffect, useState, useCallback } from 'react'
import { FolderKanban, Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { listCategories, createCategory, updateCategory, deleteCategory, getCategoryUsage } from '../services/categoryService'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'

const COLOR_OPTIONS = ['#6366F1', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#38BDF8', '#EC4899', '#84CC16']

const SUGGESTED = ['Python', 'Django', 'React', 'JavaScript', 'TypeScript', 'Database', 'API Development', 'AI / Machine Learning', 'DevOps', 'Git and GitHub', 'Programming Concepts', 'Other']

export default function Categories() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [usage, setUsage] = useState({})
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLOR_OPTIONS[0])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [cats, use] = await Promise.all([listCategories(user.id), getCategoryUsage(user.id)])
      setCategories(cats)
      setUsage(use)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setName(''); setColor(COLOR_OPTIONS[0]); setError(''); setModalOpen(true) }
  const openEdit = (c) => { setEditing(c); setName(c.name); setColor(c.color); setError(''); setModalOpen(true) }

  const quickAdd = async (label) => {
    if (categories.some((c) => c.name.toLowerCase() === label.toLowerCase())) return
    try {
      await createCategory(user.id, { name: label, color: COLOR_OPTIONS[categories.length % COLOR_OPTIONS.length] })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    if (!name.trim()) return setError('Category name is required.')
    setError('')
    setSaving(true)
    try {
      if (editing) await updateCategory(editing.id, { name: name.trim(), color })
      else await createCategory(user.id, { name: name.trim(), color })
      setModalOpen(false)
      await load()
    } catch (err) {
      setError(err.message || 'Failed to save category.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteCategory(deleteTarget.id)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const missingSuggestions = SUGGESTED.filter((s) => !categories.some((c) => c.name.toLowerCase() === s.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="text-text-secondary text-sm mt-1">Organize snippets, bookmarks and notes.</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={18} /> New Category</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent-primary" size={28} /></div>
      ) : categories.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FolderKanban}
            title="No categories yet"
            description="Create categories to keep your resources tidy."
            actionLabel="Create a category"
            onAction={openCreate}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                <div className="min-w-0">
                  <p className="font-medium text-text-primary truncate">{c.name}</p>
                  <p className="text-xs text-text-secondary">{usage[c.id] || 0} resource{(usage[c.id] || 0) !== 1 && 's'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary"><Pencil size={15} /></button>
                <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-lg hover:bg-status-danger/10 text-text-secondary hover:text-status-danger"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {missingSuggestions.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-text-primary mb-3 text-sm">Suggested Categories</h2>
          <div className="flex flex-wrap gap-2">
            {missingSuggestions.map((s) => (
              <button key={s} onClick={() => quickAdd(s)} className="badge bg-bg-secondary border-border text-text-secondary hover:text-text-primary hover:border-accent-primary/40">
                + {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'} maxWidth="max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
          <div>
            <label className="label-text">Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. React" />
          </div>
          <div>
            <label className="label-text">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-text-primary' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 size={18} className="animate-spin" />}
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Category" maxWidth="max-w-sm">
        <p className="text-sm text-text-secondary mb-5">
          Delete "{deleteTarget?.name}"? Resources using it will keep their data but lose this category tag.
        </p>
        <div className="flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </Modal>
    </div>
  )
}
