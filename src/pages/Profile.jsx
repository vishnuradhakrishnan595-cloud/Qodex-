import { useEffect, useState } from 'react'
import { Loader2, Check } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { updateProfile } from '../services/authService'
import { formatDate } from '../utils/formatDate'
import { countSnippets } from '../services/snippetService'
import { countBookmarks } from '../services/bookmarkService'
import { countNotes } from '../services/noteService'

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [counts, setCounts] = useState({ snippets: 0, bookmarks: 0, notes: 0 })

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setBio(profile.bio || '')
      setAvatarUrl(profile.avatar_url || '')
    }
  }, [profile])

  useEffect(() => {
    if (!user) return
    Promise.all([countSnippets(user.id), countBookmarks(user.id), countNotes(user.id)])
      .then(([snippets, bookmarks, notes]) => setCounts({ snippets, bookmarks, notes }))
      .catch(() => {})
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    setError('')
    setSuccess(false)
    setSaving(true)
    try {
      await updateProfile(user.id, { full_name: fullName.trim(), bio: bio.trim() || null, avatar_url: avatarUrl.trim() || null })
      await refreshProfile()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2500)
    } catch (err) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials = (fullName || user?.email || 'U').slice(0, 2).toUpperCase()

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="text-text-secondary text-sm mt-1">Manage how you appear across Qodex.</p>
      </div>

      <div className="card p-6 flex items-center gap-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt={fullName} className="w-16 h-16 rounded-full object-cover border border-border" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-accent-primary/20 text-accent-primary flex items-center justify-center text-lg font-semibold">
            {initials}
          </div>
        )}
        <div>
          <p className="font-semibold text-text-primary">{fullName || 'Unnamed Developer'}</p>
          <p className="text-sm text-text-secondary">{user?.email}</p>
          <p className="text-xs text-text-secondary mt-1">Joined {formatDate(profile?.created_at || user?.created_at)}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-xl font-semibold text-text-primary">{counts.snippets}</p>
          <p className="text-xs text-text-secondary mt-1">Snippets</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xl font-semibold text-text-primary">{counts.bookmarks}</p>
          <p className="text-xs text-text-secondary mt-1">Bookmarks</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xl font-semibold text-text-primary">{counts.notes}</p>
          <p className="text-xs text-text-secondary mt-1">Notes</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        {error && <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
        {success && (
          <div className="bg-status-success/10 border border-status-success/30 text-status-success text-sm rounded-xl px-4 py-2.5 flex items-center gap-2">
            <Check size={16} /> Profile updated successfully.
          </div>
        )}
        <div>
          <label className="label-text">Full Name</label>
          <input className="input-field" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="label-text">Email</label>
          <input className="input-field opacity-60" value={user?.email || ''} disabled />
          <p className="text-xs text-text-secondary mt-1">Email changes aren't supported from this screen.</p>
        </div>
        <div>
          <label className="label-text">Avatar URL</label>
          <input className="input-field" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <label className="label-text">Bio</label>
          <textarea className="input-field min-h-[90px]" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell other developers about yourself" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={18} className="animate-spin" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
