'use client'

import { useAuth as useAuthContext } from '@/contexts/auth-context'
import { signInWithGoogle } from '@/lib/auth/utils'
import { useState } from 'react'

export function useAuth() {
  return useAuthContext()
}

export function useSignIn() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const signInWithGoogleProvider = async () => {
    try {
      setLoading(true)
      setError(null)
      await signInWithGoogle()
      // The redirect will happen automatically
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during sign in'
      setError(errorMessage)
      console.error('Sign in error:', err)
    } finally {
      setLoading(false)
    }
  }

  return {
    signInWithGoogle: signInWithGoogleProvider,
    loading,
    error,
    clearError: () => setError(null),
  }
}

export function useSignOut() {
  const { signOut } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignOut = async () => {
    try {
      setLoading(true)
      setError(null)
      await signOut()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during sign out'
      setError(errorMessage)
      console.error('Sign out error:', err)
    } finally {
      setLoading(false)
    }
  }

  return {
    signOut: handleSignOut,
    loading,
    error,
    clearError: () => setError(null),
  }
}
