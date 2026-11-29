import { supabase } from './supabase'

const TABLE = 'notes'

export async function listNotes(userId, { search = '', categoryId = null, favoritesOnly = false } = {}) {
  let query = supabase.from(TABLE).select('*, categories(id, name, color)').eq('user_id', userId)

  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
  }
  if (categoryId) query = query.eq('category_id', categoryId)
  if (favoritesOnly) query = query.eq('is_favorite', true)

  query = query.order('updated_at', { ascending: false })

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getNote(id) {
  const { data, error } = await supabase.from(TABLE).select('*, categories(id, name, color)').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createNote(userId, payload) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ ...payload, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateNote(id, updates) {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteNote(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

export async function toggleFavorite(id, isFavorite) {
  return updateNote(id, { is_favorite: isFavorite })
}

export async function toggleVisibility(id, visibility) {
  return updateNote(id, { visibility })
}

export async function countNotes(userId) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw error
  return count ?? 0
}

export async function listPublicNotes({ search = '' } = {}) {
  let query = supabase
    .from(TABLE)
    .select('*')
    .eq('visibility', 'public')
  if (search) query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
  query = query.order('created_at', { ascending: false }).limit(50)
  const { data, error } = await query
  if (error) throw error

  const notes = data || []
  const userIds = [...new Set(notes.map((item) => item.user_id).filter(Boolean))]
  if (userIds.length === 0) return notes

  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .in('id', userIds)
  if (profileError) throw profileError

  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]))
  return notes.map((item) => ({ ...item, profiles: profilesById.get(item.user_id) || null }))
}
