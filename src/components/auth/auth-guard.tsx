'use client'

import { useAuth } from '@/hooks/use-auth'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SignInButton } from './sign-in-button'
import { Shield } from 'lucide-react'

interface AuthGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  loadingFallback?: React.ReactNode
}

export function AuthGuard({ children, fallback, loadingFallback }: AuthGuardProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return loadingFallback || (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner message="Checking authentication..." />
      </div>
    )
  }

  if (!user) {
    return fallback || (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Shield className="h-12 w-12 text-primary" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please sign in to access this feature.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignInButton className="w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  return (
    <AuthGuard>
      {children}
    </AuthGuard>
  )
}
