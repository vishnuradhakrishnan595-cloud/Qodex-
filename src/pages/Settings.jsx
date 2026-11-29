import { useState } from 'react'
import { Loader2, Check, LogOut } from 'lucide-react'
import { updatePassword, signOut, getAuthErrorMessage } from '../services/authService'
import { isValidPassword } from '../utils/validators'

export default function Settings() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    if (!isValidPassword(password)) return setError('Password must be at least 6 characters.')
    if (password !== confirmPassword) return setError('Passwords do not match.')
    setError('')
    setSuccess(false)
    setSaving(true)
    try {
      await updatePassword(password)
      setPassword('')
      setConfirmPassword('')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2500)
    } catch (err) {
      setError(getAuthErrorMessage(err) || 'Failed to update password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your account security and preferences.</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h2 className="font-semibold text-text-primary">Change Password</h2>
        {error && <div className="bg-status-danger/10 border border-status-danger/30 text-status-danger text-sm rounded-xl px-4 py-2.5">{error}</div>}
        {success && (
          <div className="bg-status-success/10 border border-status-success/30 text-status-success text-sm rounded-xl px-4 py-2.5 flex items-center gap-2">
            <Check size={16} /> Password updated successfully.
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
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={18} className="animate-spin" />}
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-text-primary">Account</h2>
        <p className="text-sm text-text-secondary">Sign out of Qodex on this device.</p>
        <button onClick={() => signOut()} className="btn-danger">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  )
}
