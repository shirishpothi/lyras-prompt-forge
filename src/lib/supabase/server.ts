import { createBrowserClient } from '@supabase/ssr'

// For static exports, we need to use the browser client even on "server" side
// since there's no actual server-side rendering happening
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // For demo/development purposes, provide fallback values if not configured
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your_supabase_project_url')) {
    console.warn('Supabase not configured - using demo mode')
    // Return a mock client that won't cause errors
    return createBrowserClient(
      'https://demo.supabase.co',
      'demo-key'
    )
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
