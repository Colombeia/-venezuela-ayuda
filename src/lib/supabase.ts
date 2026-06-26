import { createBrowserClient, createServerClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey)

export const createServerSupabaseClient = () => createServerClient(supabaseUrl, supabaseAnonKey, {
  cookies: {
    getAll() { return [] },
    setAll() { },
  },
})