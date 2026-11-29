import { useEffect, useState, useCallback } from 'react'
import { Compass, Loader2 } from 'lucide-react'
import { listPublicSnippets } from '../services/snippetService'
import { listPublicBookmarks } from '../services/bookmarkService'
import { listPublicNotes } from '../services/noteService'
import ResourceCard from '../components/ResourceCard'
import SearchBar from '../components/SearchBar'
import EmptyState from '../components/EmptyState'

const TABS = [
  { key: 'snippet', label: 'Snippets' },
  { key: 'bookmark', label: 'Bookmarks' },
  { key: 'note', label: 'Notes' }
]

export default function Explore() {
  const [tab, setTab] = useState('snippet')
  const [search, setSearch] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (tab === 'snippet') setItems(await listPublicSnippets({ search }))
      else if (tab === 'bookmark') setItems(await listPublicBookmarks({ search }))
      else setItems(await listPublicNotes({ search }))
    } finally {
      setLoading(false)
    }
  }, [tab, search])

  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Explore Public Resources</h1>
        <p className="text-text-secondary text-sm mt-1">Snippets, bookmarks and notes the community has chosen to share publicly.</p>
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

      <SearchBar value={search} onChange={setSearch} placeholder="Search public resources..." />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-accent-primary" size={28} /></div>
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Compass} title="Nothing public here yet" description="Be the first to share a resource publicly from its card menu." />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="space-y-1">
              <ResourceCard type={tab} resource={item} readOnly />
              {item.profiles?.full_name && (
                <p className="text-xs text-text-secondary px-1">by {item.profiles.full_name}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
