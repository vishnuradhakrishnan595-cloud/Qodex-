import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Code2, Bookmark, FileText, FolderKanban, Star,
  Compass, User, Settings, LogOut, Database, X
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/authService'

const mainLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/snippets', label: 'My Snippets', icon: Code2 },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/notes', label: 'My Notes', icon: FileText },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/favorites', label: 'Favorites', icon: Star }
]

const discoverLinks = [{ to: '/explore', label: 'Explore Public Resources', icon: Compass }]

const accountLinks = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings }
]

function SectionLabel({ children }) {
  return <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-text-secondary/70">{children}</p>
}

function Item({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-accent-primary/15 text-accent-primary border border-accent-primary/30'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary border border-transparent'
        }`
      }
    >
      <Icon size={18} />
      <span>{label}</span>
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const handleLogout = async () => {
    await signOut()
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed lg:static top-0 left-0 h-full w-64 bg-bg-secondary border-r border-border z-40
        flex flex-col transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-primary/20 flex items-center justify-center">
              <Database size={18} className="text-accent-primary" />
            </div>
            <div>
              <p className="font-semibold text-text-primary leading-none">Qodex</p>
              <p className="text-[11px] text-text-secondary mt-0.5">Knowledge Hub</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-text-secondary">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
          <div>
            <SectionLabel>Main</SectionLabel>
            <div className="space-y-1">
              {mainLinks.map((l) => <Item key={l.to} {...l} onClick={onClose} />)}
            </div>
          </div>
          <div>
            <SectionLabel>Discover</SectionLabel>
            <div className="space-y-1">
              {discoverLinks.map((l) => <Item key={l.to} {...l} onClick={onClose} />)}
            </div>
          </div>
          <div>
            <SectionLabel>Account</SectionLabel>
            <div className="space-y-1">
              {accountLinks.map((l) => <Item key={l.to} {...l} onClick={onClose} />)}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                text-status-danger hover:bg-status-danger/10 transition-colors duration-150"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </nav>
      </aside>
    </>
  )
}
