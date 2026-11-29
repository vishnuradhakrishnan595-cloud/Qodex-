import { supabase } from './supabase'

const TABLE = 'categories'

export async function listCategories(userId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true })
  if (error) throw error
  return data
}

export async function createCategory(userId, { name, color }) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ user_id: userId, name, color: color || '#6366F1' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCategory(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteCategory(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

// Returns category usage counts across snippets, bookmarks and notes for a user,
// used to render "Most-used categories" on the dashboard and counts on the Categories page.
export async function getCategoryUsage(userId) {
  const [{ data: snippets, error: e1 }, { data: bookmarks, error: e2 }, { data: notes, error: e3 }] = await Promise.all([
    supabase.from('snippets').select('category_id').eq('user_id', userId),
    supabase.from('bookmarks').select('category_id').eq('user_id', userId),
    supabase.from('notes').select('category_id').eq('user_id', userId)
  ])
  if (e1) throw e1
  if (e2) throw e2
  if (e3) throw e3

  const counts = {}
  for (const row of [...(snippets || []), ...(bookmarks || []), ...(notes || [])]) {
    if (!row.category_id) continue
    counts[row.category_id] = (counts[row.category_id] || 0) + 1
  }
  return counts
}
