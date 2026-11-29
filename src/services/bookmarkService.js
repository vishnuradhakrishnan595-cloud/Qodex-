import { supabase } from './supabase'

const TABLE = 'bookmarks'

export async function listBookmarks(userId, { search = '', categoryId = null, favoritesOnly = false } = {}) {
  let query = supabase.from(TABLE).select('*, categories(id, name, color)').eq('user_id', userId)

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,url.ilike.%${search}%`)
  }
  if (categoryId) query = query.eq('category_id', categoryId)
  if (favoritesOnly) query = query.eq('is_favorite', true)

  query = query.order('created_at', { ascending: false })

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function createBookmark(userId, payload) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ ...payload, user_id: userId })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateBookmark(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteBookmark(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

export async function toggleFavorite(id, isFavorite) {
  return updateBookmark(id, { is_favorite: isFavorite })
}

export async function toggleVisibility(id, visibility) {
  return updateBookmark(id, { visibility })
}

export async function countBookmarks(userId) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw error
  return count ?? 0
}

export async function listPublicBookmarks({ search = '' } = {}) {
  let query = supabase
    .from(TABLE)
    .select('*')
    .eq('visibility', 'public')
  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  query = query.order('created_at', { ascending: false }).limit(50)
  const { data, error } = await query
  if (error) throw error

  const bookmarks = data || []
  const userIds = [...new Set(bookmarks.map((item) => item.user_id).filter(Boolean))]
  if (userIds.length === 0) return bookmarks

  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .in('id', userIds)
  if (profileError) throw profileError

  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]))
  return bookmarks.map((item) => ({ ...item, profiles: profilesById.get(item.user_id) || null }))
}
