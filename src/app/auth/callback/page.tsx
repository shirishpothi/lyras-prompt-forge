'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { authConfig } from '@/lib/auth/config'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function AuthCallbackPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const supabase = createClient()

        // Check if we have URL parameters indicating an OAuth callback
        const urlParams = new URLSearchParams(window.location.search)
        const code = urlParams.get('code')
        const error_code = urlParams.get('error')
        const error_description = urlParams.get('error_description')

        // Handle OAuth errors
        if (error_code) {
          console.error('OAuth error:', error_code, error_description)
          setError(error_description || error_code)
          setStatus('error')
          return
        }

        // If we have a code, this is an OAuth callback
        if (code) {
          console.log('Processing OAuth callback with code:', code.substring(0, 10) + '...')

          // Use the session-based approach which handles PKCE automatically
          // This should work better with static exports
          const { error } = await supabase.auth.getSession()

          if (error) {
            console.error('Session retrieval error:', error)
            // If session retrieval fails, try manual code exchange
            const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

            if (exchangeError) {
              console.error('Code exchange error:', exchangeError)
              setError(`Authentication failed: ${exchangeError.message}`)
              setStatus('error')
              return
            }
          }

          // Check if we now have a valid session
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

          if (sessionError || !sessionData.session) {
            console.error('No valid session after authentication:', sessionError)
            setError('Failed to establish authenticated session')
            setStatus('error')
            return
          }

          console.log('Authentication successful, user:', sessionData.session.user.email)
          setStatus('success')

          // Get the next URL from query params or use default
          const next = urlParams.get('next') || authConfig.redirectUrls.afterSignIn

          // Redirect after a short delay to show success message
          setTimeout(() => {
            router.push(next)
          }, 1500)
        } else {
          // No code parameter, check if we already have a session
          const { data, error } = await supabase.auth.getSession()

          if (error) {
            console.error('Session check error:', error)
            setError('Failed to check authentication status')
            setStatus('error')
            return
          }

          if (data.session) {
            // Already authenticated, redirect
            setStatus('success')
            const next = urlParams.get('next') || authConfig.redirectUrls.afterSignIn
            setTimeout(() => {
              router.push(next)
            }, 1500)
          } else {
            setError('No authorization code found in callback URL')
            setStatus('error')
          }
        }
      } catch (err) {
        console.error('Auth callback error:', err)
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
        setStatus('error')
      }
    }

    handleAuthCallback()
  }, [router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Completing Sign In</CardTitle>
            <CardDescription>
              Please wait while we complete your authentication...
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <LoadingSpinner message="Authenticating..." />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle>Sign In Successful!</CardTitle>
            <CardDescription>
              You have been successfully signed in. Redirecting you now...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
          </div>
          <CardTitle>Authentication Error</CardTitle>
          <CardDescription>
            There was a problem completing your sign in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {error || 'An unexpected error occurred during authentication.'}
            </p>
            <button
              onClick={() => router.push('/')}
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Return to Home
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
