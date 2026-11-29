import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase environment variables. Check your .env file.'
  );
}

function sanitizeSupabaseUrl(value) {
  return value
    .replace(/\/(?:rest\/v1|auth\/v1|graphql\/v1)\/?.*$/i, '')
    .replace(/\/+$/, '');
}

export const supabase = createClient(
  sanitizeSupabaseUrl(supabaseUrl),
  supabaseKey
);