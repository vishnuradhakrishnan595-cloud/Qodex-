import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, Loader2 } from 'lucide-react'
import { updatePassword, getAuthErrorMessage } from '../services/authService'
import { isValidPassword } from '../utils/validators'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    if (!isValidPassword(password)) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setLoading(true)
    try {
      // Supabase automatically establishes a recovery session from the emailed link,
      // so updateUser here applies to the account that requested the reset.
      await updatePassword(password)
      setSuccess(true)
      setTimeout(() => navigate('/dashboard', { replace: true }), 1500)
    } catch (err) {
      setError(getAuthErrorMessage(err) || 'Unable to reset password. The link may have expired.')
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
          <h1 className="text-xl font-semibold text-text-primary">Set a new password</h1>
        </div>

        {success ? (
          <div className="card p-6 text-center text-sm text-status-success">
            Password updated. Redirecting to your dashboard...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            {error && (
              <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">
                {error}
              </div>
            )}
            <div>
              <label className="label-text">New Password</label>
              <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div>
              <label className="label-text">Confirm New Password</label>
              <input type="password" className="input-field" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
