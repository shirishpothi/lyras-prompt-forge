'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { transformUser, type AuthUser } from '@/lib/auth/utils'
import type { Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [, setSupabaseConfigured] = useState(true)

  // Check if Supabase is properly configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const isConfigured = supabaseUrl && supabaseKey &&
    !supabaseUrl.includes('your_supabase_project_url') &&
    !supabaseKey.includes('your_supabase_anon_key')

  const supabase = createClient()

  const refreshUser = async () => {
    if (!isConfigured) {
      setLoading(false)
      setSupabaseConfigured(false)
      return
    }

    try {
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser()
      if (error) {
        console.error('Error fetching user:', error)
        setUser(null)
        return
      }

      if (supabaseUser) {
        setUser(transformUser(supabaseUser))
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error refreshing user:', error)
      setUser(null)
    }
  }

  const signOut = async () => {
    if (!isConfigured) {
      return
    }

    try {
      setLoading(true)
      const { error } = await supabase.auth.signOut()
      if (error) {
        throw error
      }
      setUser(null)
      setSession(null)
      // Redirect will be handled by the auth state change listener
    } catch (error) {
      console.error('Error signing out:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      setSupabaseConfigured(false)
      return
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting initial session:', error)
          setLoading(false)
          return
        }

        setSession(initialSession)
        
        if (initialSession?.user) {
          setUser(transformUser(initialSession.user))
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes (only if configured)
    if (!isConfigured) {
      return
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id)

        setSession(session)

        if (session?.user) {
          setUser(transformUser(session.user))
        } else {
          setUser(null)
        }

        setLoading(false)

        // Handle specific auth events
        if (event === 'SIGNED_IN') {
          // User just signed in
          console.log('User signed in')
        } else if (event === 'SIGNED_OUT') {
          // User just signed out
          console.log('User signed out')
          // Redirect to home page
          window.location.href = '/'
        } else if (event === 'TOKEN_REFRESHED') {
          // Token was refreshed
          console.log('Token refreshed')
        }
      }
    )

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [supabase.auth, isConfigured])

  const value: AuthContextType = {
    user,
    session,
    loading,
    signOut,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
