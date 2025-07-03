import { createClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { authConfig } from './config'
import type { User } from '@supabase/supabase-js'

export interface AuthUser {
  id: string
  email: string
  name: string
  avatar_url?: string
  provider?: string
}

export function transformUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email || '',
    name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'Anonymous',
    avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
    provider: user.app_metadata?.provider,
  }
}

export async function signInWithGoogle() {
  const supabase = createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${authConfig.redirectUrls.callback}`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
      // Ensure PKCE is enabled (this is the default for Supabase)
      skipBrowserRedirect: false,
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function signOut() {
  const supabase = createClient()
  
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    throw new Error(error.message)
  }
  
  // Redirect to home page
  window.location.href = authConfig.redirectUrls.afterSignOut
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = createClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  return transformUser(user)
}

export async function getCurrentUserServer(): Promise<AuthUser | null> {
  const supabase = await createServerClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  return transformUser(user)
}

export async function refreshSession() {
  const supabase = createClient()
  
  const { data, error } = await supabase.auth.refreshSession()
  
  if (error) {
    throw new Error(error.message)
  }
  
  return data
}

export function getAuthRedirectUrl(path?: string): string {
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXTAUTH_URL || 'http://localhost:9002'
  
  return `${baseUrl}${path || authConfig.redirectUrls.callback}`
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
