import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
let client = null

// Vite embeds this key in the frontend; it must be a public publishable/anon key.
function publicKey(value) {
  if (!value) return false
  if (value.startsWith('sb_publishable_')) return true
  try {
    const payload = value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).role === 'anon'
  } catch { return false }
}

try {
  if (url && publicKey(key)) client = createClient(url, key)
} catch {
  // main.jsx shows an actionable configuration message instead of a blank page.
}

export const supabase = client
export const supabaseConfigured = Boolean(client)
