import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Plus, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/authService'
import SearchBar from './SearchBar'

export default function Navbar({ onMenuClick, onCreateClick }) {
  const { profile, user } = useAuth()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User'
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <header className="sticky top-0 z-20 bg-bg-primary/95 backdrop-blur border-b border-border px-4 lg:px-6 py-3 flex items-center gap-3">
      <button onClick={onMenuClick} className="lg:hidden text-text-secondary">
        <Menu size={22} />
      </button>

      <div className="flex-1 max-w-xl">
        <SearchBar onSubmit={(q) => navigate(`/snippets?q=${encodeURIComponent(q)}`)} />
      </div>

      <button onClick={onCreateClick} className="btn-primary hidden sm:inline-flex">
        <Plus size={18} />
        <span>Create Resource</span>
      </button>
      <button onClick={onCreateClick} className="btn-primary sm:hidden !px-3">
        <Plus size={18} />
      </button>

      <button className="relative text-text-secondary hover:text-text-primary transition-colors">
        <Bell size={20} />
      </button>

      <div className="relative" ref={ref}>
        <button
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex items-center gap-2 pl-1"
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt={displayName} className="w-9 h-9 rounded-full object-cover border border-border" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-accent-primary/20 text-accent-primary flex items-center justify-center text-xs font-semibold">
              {initials}
            </div>
          )}
          <ChevronDown size={16} className="text-text-secondary hidden sm:block" />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 card py-1.5 shadow-lg">
            <p className="px-4 py-2 text-sm text-text-primary font-medium truncate border-b border-border">{displayName}</p>
            <button
              onClick={() => { setDropdownOpen(false); navigate('/profile') }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
            >
              <User size={16} /> Profile
            </button>
            <button
              onClick={() => { setDropdownOpen(false); navigate('/settings') }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
            >
              <Settings size={16} /> Settings
            </button>
            <button
              onClick={() => signOut()}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-status-danger hover:bg-status-danger/10"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
