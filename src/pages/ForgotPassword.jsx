import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Loader2, MailCheck } from 'lucide-react'
import { sendPasswordReset, getAuthErrorMessage } from '../services/authService'
import { isValidEmail } from '../utils/validators'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(getAuthErrorMessage(err) || 'Unable to send reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 flex items-center justify-center mb-3">
            <KeyRound size={24} className="text-accent-primary" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">Reset your password</h1>
          <p className="text-sm text-text-secondary mt-1 text-center">We'll email you a link to reset it.</p>
        </div>

        {sent ? (
          <div className="card p-6 text-center">
            <MailCheck size={28} className="text-status-success mx-auto mb-3" />
            <p className="text-sm text-text-secondary">
              If an account exists for <span className="text-text-primary">{email}</span>, you'll receive a reset link shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            {error && (
              <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">
                {error}
              </div>
            )}
            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-text-secondary mt-6">
          <Link to="/login" className="text-accent-primary hover:underline font-medium">Back to Login</Link>
        </p>
      </div>
    </div>
  )
}
