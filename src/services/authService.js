import { supabase } from './supabase'

const REDIRECT_BASE = typeof window !== 'undefined' ? window.location.origin : ''

export function getAuthErrorMessage(error) {
  const message = error?.message || ''
  const code = error?.code || error?.status

  if (/invalid login credentials|invalid_credentials/i.test(message)) return 'The email or password is incorrect.'
  if (/email.*already|user already registered|already been registered/i.test(message)) return 'An account with this email already exists.'
  if (/weak password|password.*too short|password.*characters/i.test(message)) return 'Choose a stronger password with at least 6 characters.'
  if (/email not confirmed/i.test(message)) return 'Confirm your email before signing in.'
  if (/otp expired|link.*expired|recovery.*expired/i.test(message)) return 'This verification or recovery link has expired. Please request a new one.'
  if (/invalid api key|apikey|jwt/i.test(message)) return 'Supabase configuration is invalid. Check your environment variables.'
  if (/network|fetch failed/i.test(message)) return 'A network error occurred. Check your connection and try again.'
  if (code === 42501 || /row-level security|permission denied/i.test(message)) return 'You do not have permission to access this record.'
  if (/relation .* does not exist|could not find the table/i.test(message)) return 'The database schema is not configured. Run the Supabase schema.sql file.'
  return 'Unable to complete the request. Please try again.'
}

export async function signUp({ fullName, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${REDIRECT_BASE}/login`
    }
  })
  if (error) throw error

  // Profile creation is handled only by the secure auth.users trigger.
  // Do not upsert while registration is pending email confirmation and no session exists.
  return data
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${REDIRECT_BASE}/reset-password`
  })
  if (error) throw error
}

export async function updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle()
  if (error) throw error
  return data
}
