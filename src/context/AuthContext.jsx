import { createContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../services/supabase'
import { getProfile } from '../services/authService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null)
      return
    }
    try {
      const data = await getProfile(userId)
      setProfile(data)
    } catch (err) {
      console.error('Failed to load profile:', err?.message || 'Unknown error')
      setProfile(null)
    }
  }, [])

  const refreshProfile = useCallback(() => {
    if (session?.user?.id) return loadProfile(session.user.id)
  }, [session, loadProfile])

  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!mounted) return
      if (error) console.error('Failed to restore session:', error.message)

      setSession(data?.session ?? null)
      if (data?.session?.user?.id) await loadProfile(data.session.user.id)
      setLoading(false)
    }

    initialize()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return
      setSession(newSession)
      setLoading(false)
      if (newSession?.user?.id) {
        loadProfile(newSession.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [loadProfile])

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAuthenticated: !!session?.user,
    refreshProfile
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
