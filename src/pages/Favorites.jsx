import { useEffect, useState, useCallback } from 'react'
import { Star, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { listSnippets, toggleFavorite as toggleSnippetFavorite } from '../services/snippetService'
import { listBookmarks, toggleFavorite as toggleBookmarkFavorite } from '../services/bookmarkService'
import { listNotes, toggleFavorite as toggleNoteFavorite } from '../services/noteService'
import ResourceCard from '../components/ResourceCard'
import EmptyState from '../components/EmptyState'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'snippet', label: 'Snippets' },
  { key: 'bookmark', label: 'Bookmarks' },
  { key: 'note', label: 'Notes' }
]

export default function Favorites() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [tab, setTab] = useState('all')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [snippets, bookmarks, notes] = await Promise.all([
        listSnippets(user.id, { favoritesOnly: true }),
        listBookmarks(user.id, { favoritesOnly: true }),
        listNotes(user.id, { favoritesOnly: true })
      ])
      const combined = [
        ...snippets.map((s) => ({ ...s, _type: 'snippet' })),
        ...bookmarks.map((b) => ({ ...b, _type: 'bookmark' })),
        ...notes.map((n) => ({ ...n, _type: 'note' }))
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setItems(combined)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { load() }, [load])

  const handleRemove = async (item) => {
    setItems((prev) => prev.filter((x) => !(x.id === item.id && x._type === item._type)))
    try {
      if (item._type === 'snippet') await toggleSnippetFavorite(item.id, false)
      else if (item._type === 'bookmark') await toggleBookmarkFavorite(item.id, false)
      else await toggleNoteFavorite(item.id, false)
    } catch {
      load()
    }
  }

  const filtered = tab === 'all' ? items : items.filter((i) => i._type === tab)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Favorites</h1>
        <p className="text-text-secondary text-sm mt-1">Everything you've starred, in one place.</p>
      </div>

      <div className="flex gap-2 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.key ? 'border-accent-primary text-accent-primary' : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent-primary" size={28} /></div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={Star} title="No favorites here yet" description="Star snippets, bookmarks or notes to pin them to this page." />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <ResourceCard
              key={`${item._type}-${item.id}`}
              type={item._type}
              resource={item}
              onToggleFavorite={handleRemove}
              readOnly
            />
          ))}
        </div>
      )}
    </div>
  )
}
