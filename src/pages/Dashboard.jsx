import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Code2, Bookmark, FileText, Star, Plus } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { listSnippets, countSnippets } from '../services/snippetService'
import { listBookmarks, countBookmarks } from '../services/bookmarkService'
import { listNotes, countNotes } from '../services/noteService'
import { listCategories, getCategoryUsage } from '../services/categoryService'
import EmptyState from '../components/EmptyState'
import { timeAgo } from '../utils/formatDate'

const COLORS = ['#6366F1', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#38BDF8']

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-5 flex items-center justify-between">
      <div>
        <p className="text-sm text-text-secondary">{label}</p>
        <p className="text-2xl font-semibold text-text-primary mt-1">{value}</p>
      </div>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}22` }}>
        <Icon size={20} style={{ color }} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, profile } = useAuth()
  const [stats, setStats] = useState({ snippets: 0, bookmarks: 0, notes: 0, favorites: 0 })
  const [recentSnippets, setRecentSnippets] = useState([])
  const [recentNotes, setRecentNotes] = useState([])
  const [favorites, setFavorites] = useState([])
  const [categories, setCategories] = useState([])
  const [categoryUsage, setCategoryUsage] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let active = true

    async function load() {
      setLoading(true)
      try {
        const [snippetCount, bookmarkCount, noteCount, snippets, bookmarks, notes, cats, usage] = await Promise.all([
          countSnippets(user.id),
          countBookmarks(user.id),
          countNotes(user.id),
          listSnippets(user.id, { favoritesOnly: false }),
          listBookmarks(user.id, { favoritesOnly: false }),
          listNotes(user.id, { favoritesOnly: false }),
          listCategories(user.id),
          getCategoryUsage(user.id)
        ])
        if (!active) return

        const favoriteItems = [
          ...snippets.filter((s) => s.is_favorite).map((s) => ({ ...s, _type: 'snippet' })),
          ...bookmarks.filter((b) => b.is_favorite).map((b) => ({ ...b, _type: 'bookmark' })),
          ...notes.filter((n) => n.is_favorite).map((n) => ({ ...n, _type: 'note' }))
        ]

        setStats({ snippets: snippetCount, bookmarks: bookmarkCount, notes: noteCount, favorites: favoriteItems.length })
        setRecentSnippets(snippets.slice(0, 5))
        setRecentNotes(notes.slice(0, 5))
        setFavorites(favoriteItems.slice(0, 6))
        setCategories(cats)
        setCategoryUsage(usage)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [user])

  const chartData = categories
    .map((c) => ({ name: c.name, value: categoryUsage[c.id] || 0, color: c.color }))
    .filter((c) => c.value > 0)

  const totalResources = stats.snippets + stats.bookmarks + stats.notes

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-2 border-border border-t-accent-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Welcome back, {profile?.full_name?.split(' ')[0] || 'Developer'} 👋</h1>
          <p className="text-text-secondary text-sm mt-1">Here's what's happening in your workspace.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/snippets" className="btn-secondary"><Plus size={16} /> Snippet</Link>
          <Link to="/bookmarks" className="btn-secondary"><Plus size={16} /> Bookmark</Link>
          <Link to="/notes" className="btn-primary"><Plus size={16} /> Note</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Code2} label="Total Snippets" value={stats.snippets} color="#6366F1" />
        <StatCard icon={Bookmark} label="Total Bookmarks" value={stats.bookmarks} color="#8B5CF6" />
        <StatCard icon={FileText} label="Total Notes" value={stats.notes} color="#10B981" />
        <StatCard icon={Star} label="Favorite Resources" value={stats.favorites} color="#F59E0B" />
      </div>

      {totalResources === 0 ? (
        <div className="card">
          <EmptyState
            icon={Code2}
            title="Your vault is empty"
            description="Start by saving a code snippet, a useful bookmark, or a technical note. Everything you add will show up here."
            actionLabel="Create your first resource"
            onAction={() => document.querySelector('[data-create-trigger]')?.click()}
          />
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-5">
              <h2 className="font-semibold text-text-primary mb-4">Recently Added Snippets</h2>
              {recentSnippets.length === 0 ? (
                <p className="text-sm text-text-secondary">No snippets yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentSnippets.map((s) => (
                    <Link key={s.id} to="/snippets" className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-bg-secondary">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">{s.title}</p>
                        <p className="text-xs text-text-secondary">{s.language}</p>
                      </div>
                      <span className="text-xs text-text-secondary shrink-0">{timeAgo(s.created_at)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-text-primary mb-4">Recently Updated Notes</h2>
              {recentNotes.length === 0 ? (
                <p className="text-sm text-text-secondary">No notes yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentNotes.map((n) => (
                    <Link key={n.id} to="/notes" className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-bg-secondary">
                      <p className="text-sm font-medium text-text-primary truncate">{n.title}</p>
                      <span className="text-xs text-text-secondary shrink-0">{timeAgo(n.updated_at)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-5">
              <h2 className="font-semibold text-text-primary mb-4">Resource Distribution</h2>
              {chartData.length === 0 ? (
                <p className="text-sm text-text-secondary">Assign categories to see a breakdown.</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                      {chartData.map((entry, index) => (
                        <Cell key={entry.name} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#172033', border: '1px solid #273449', borderRadius: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#94A3B8' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-text-primary mb-4">Favorite Resources</h2>
              {favorites.length === 0 ? (
                <p className="text-sm text-text-secondary">Star resources to pin them here.</p>
              ) : (
                <div className="space-y-2">
                  {favorites.map((f) => (
                    <div key={`${f._type}-${f.id}`} className="flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-bg-secondary">
                      <Star size={14} className="fill-status-warning text-status-warning shrink-0" />
                      <p className="text-sm text-text-primary truncate">{f.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
