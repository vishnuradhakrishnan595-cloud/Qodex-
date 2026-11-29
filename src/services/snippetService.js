import { supabase } from './supabase'

const TABLE = 'snippets'

export async function listSnippets(userId, { search = '', categoryId = null, language = null, favoritesOnly = false } = {}) {
  let query = supabase.from(TABLE).select('*, categories(id, name, color)').eq('user_id', userId)

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,code.ilike.%${search}%`)
  }
  if (categoryId) query = query.eq('category_id', categoryId)
  if (language) query = query.eq('language', language)
  if (favoritesOnly) query = query.eq('is_favorite', true)

  query = query.order('created_at', { ascending: false })

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getSnippet(id) {
  const { data, error } = await supabase.from(TABLE).select('*, categories(id, name, color)').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createSnippet(userId, payload) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ ...payload, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateSnippet(id, updates) {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteSnippet(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

export async function toggleFavorite(id, isFavorite) {
  return updateSnippet(id, { is_favorite: isFavorite })
}

export async function toggleVisibility(id, visibility) {
  return updateSnippet(id, { visibility })
}

export async function countSnippets(userId) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw error
  return count ?? 0
}

export async function listPublicSnippets({ search = '' } = {}) {
  let query = supabase
    .from(TABLE)
    .select('*')
    .eq('visibility', 'public')
  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  query = query.order('created_at', { ascending: false }).limit(50)
  const { data, error } = await query
  if (error) throw error

  const snippets = data || []
  const userIds = [...new Set(snippets.map((item) => item.user_id).filter(Boolean))]
  if (userIds.length === 0) return snippets

  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .in('id', userIds)
  if (profileError) throw profileError

  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]))
  return snippets.map((item) => ({ ...item, profiles: profilesById.get(item.user_id) || null }))
}
