export function getSupabaseErrorMessage(error, fallback = 'Unable to complete the request. Please try again.') {
  const message = error?.message || ''

  if (/network|fetch failed/i.test(message)) return 'A network error occurred. Check your connection and try again.'
  if (/invalid api key|apikey|jwt/i.test(message)) return 'Supabase configuration is invalid. Check the environment variables.'
  if (/row-level security|permission denied|42501/i.test(message)) return 'You do not have permission to access this record.'
  if (/relation .* does not exist|could not find the table/i.test(message)) return 'The database schema is not configured. Run supabase/schema.sql in Supabase.'
  if (/duplicate key|unique constraint/i.test(message)) return 'This record already exists.'
  if (/violates foreign key constraint/i.test(message)) return 'This record references unavailable or deleted data.'

  return fallback
}
