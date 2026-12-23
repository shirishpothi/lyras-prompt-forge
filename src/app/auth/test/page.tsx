'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

export default function AuthTestPage() {
  const [logs, setLogs] = useState<string[]>([])
  const [session, setSession] = useState<unknown>(null)
  const { user } = useAuth()

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [...prev, `[${timestamp}] ${message}`])
  }

  useEffect(() => {
    const supabase = createClient()
    
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (error) {
        addLog(`Session error: ${error.message}`)
      } else {
        addLog(`Session check: ${data.session ? 'Authenticated' : 'Not authenticated'}`)
        setSession(data.session)
      }
    }

    checkSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      addLog(`Auth state change: ${event}`)
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const testGoogleSignIn = async () => {
    try {
      addLog('Starting Google sign-in...')
      const supabase = createClient()
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })

      if (error) {
        addLog(`Sign-in error: ${error.message}`)
      } else {
        addLog('Sign-in initiated successfully')
      }
    } catch (err) {
      addLog(`Sign-in exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const testSignOut = async () => {
    try {
      addLog('Starting sign-out...')
      const supabase = createClient()
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        addLog(`Sign-out error: ${error.message}`)
      } else {
        addLog('Sign-out successful')
      }
    } catch (err) {
      addLog(`Sign-out exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const clearLogs = () => {
    setLogs([])
  }

  return (
    <main className="container mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Authentication Test Page</CardTitle>
          <CardDescription>
            Test and debug the authentication flow
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={testGoogleSignIn} variant="default">
              Test Google Sign In
            </Button>
            <Button onClick={testSignOut} variant="outline">
              Test Sign Out
            </Button>
            <Button onClick={clearLogs} variant="ghost">
              Clear Logs
            </Button>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold">Current Status:</h3>
            <p>User: {user ? user.email : 'Not authenticated'}</p>
            <p>Session: {session ? 'Active' : 'None'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Debug Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-black text-green-400 p-4 rounded-md font-mono text-sm max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <p>No logs yet...</p>
            ) : (
              logs.map((log, index) => (
                <div key={index}>{log}</div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuration Check</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing'}</p>
            <p>Supabase Anon Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}</p>
            <p>Current URL: {typeof window !== 'undefined' ? window.location.origin : 'Server-side'}</p>
            <p>Callback URL: {typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'N/A'}</p>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
