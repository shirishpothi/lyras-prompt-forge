import { createBrowserClient } from '@supabase/ssr'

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

  return createBrowserClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      // Ensure PKCE is enabled and properly configured for static exports
      flowType: 'pkce',
      // Use localStorage for storing auth state in static exports
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      // Ensure proper detection of auth state changes
      detectSessionInUrl: true,
      // Auto refresh tokens
      autoRefreshToken: true,
      // Persist session across page reloads
      persistSession: true,
    },
  })
}
