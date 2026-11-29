import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'

import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Snippets from './pages/Snippets.jsx'
import Bookmarks from './pages/Bookmarks.jsx'
import Notes from './pages/Notes.jsx'
import Categories from './pages/Categories.jsx'
import Favorites from './pages/Favorites.jsx'
import Explore from './pages/Explore.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import GuestPage from './pages/GuestPage.jsx'

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicOnlyRoute>
            <GuestPage />
          </PublicOnlyRoute>
        }
      />

      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Explore uses the dashboard chrome but is intentionally outside ProtectedRoute:
          public resources must be viewable by visitors who are not logged in. */}
      <Route element={<DashboardLayout />}>
        <Route path="/explore" element={<Explore />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/snippets" element={<Snippets />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
