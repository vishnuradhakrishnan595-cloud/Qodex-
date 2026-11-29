import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Database, Loader2 } from 'lucide-react'
import { signIn, getAuthErrorMessage } from '../services/authService'
import { validateLoginForm } from '../utils/validators'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    const validation = validateLoginForm(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setServerError('')
    setLoading(true)
    try {
      await signIn(form)
      const redirectTo = location.state?.from?.pathname || '/dashboard'
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(getAuthErrorMessage(err) || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 flex items-center justify-center mb-3">
            <Database size={24} className="text-accent-primary" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">Welcome back to Qodex</h1>
          <p className="text-sm text-text-secondary mt-1">Your Development Knowledge. One Workspace.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {serverError && (
            <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">
              {serverError}
            </div>
          )}

          <div>
            <label className="label-text">Email</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email && <p className="text-xs text-status-danger mt-1">{errors.email}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="label-text">Password</label>
              <Link to="/forgot-password" className="text-xs text-accent-primary hover:underline">Forgot password?</Link>
            </div>
            <input
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {errors.password && <p className="text-xs text-status-danger mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-accent-primary hover:underline font-medium">Create one</Link>
        </p>
      </div>
    </div>
  )
}
