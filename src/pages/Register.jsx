import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Database, Loader2, MailCheck } from 'lucide-react'
import { signUp, getAuthErrorMessage } from '../services/authService'
import { validateRegisterForm } from '../utils/validators'

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    const validation = validateRegisterForm(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setServerError('')
    setLoading(true)
    try {
      await signUp(form)
      setSubmitted(true)
    } catch (err) {
      setServerError(getAuthErrorMessage(err) || 'Unable to create your account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
        <div className="w-full max-w-md card p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-status-success/15 flex items-center justify-center mx-auto mb-4">
            <MailCheck size={24} className="text-status-success" />
          </div>
          <h1 className="text-lg font-semibold text-text-primary mb-2">Check your inbox</h1>
          <p className="text-sm text-text-secondary mb-6">
            We sent a verification link to <span className="text-text-primary">{form.email}</span>. Confirm your email to activate your account.
          </p>
          <button onClick={() => navigate('/login')} className="btn-primary w-full">Go to Login</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 flex items-center justify-center mb-3">
            <Database size={24} className="text-accent-primary" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">Create your Qodex account</h1>
          <p className="text-sm text-text-secondary mt-1">Start organizing your development knowledge.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {serverError && (
            <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">
              {serverError}
            </div>
          )}

          <div>
            <label className="label-text">Full Name</label>
            <input
              type="text"
              className="input-field"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Jane Developer"
              autoComplete="name"
            />
            {errors.fullName && <p className="text-xs text-status-danger mt-1">{errors.fullName}</p>}
          </div>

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
            <label className="label-text">Password</label>
            <input
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
            {errors.password && <p className="text-xs text-status-danger mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="label-text">Confirm Password</label>
            <input
              type="password"
              className="input-field"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              autoComplete="new-password"
            />
            {errors.confirmPassword && <p className="text-xs text-status-danger mt-1">{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-primary hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
