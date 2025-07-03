'use client'

import { useAuth } from '@/hooks/use-auth'
import { SignInButton } from './sign-in-button'
import { UserMenu } from './user-menu'
import { LoadingSpinner } from '@/components/loading-spinner'

interface AuthStatusProps {
  showSignInText?: boolean
  signInVariant?: 'default' | 'outline' | 'ghost'
  signInSize?: 'default' | 'sm' | 'lg'
  className?: string
}

export function AuthStatus({ 
  showSignInText = true, 
  signInVariant = 'outline',
  signInSize = 'default',
  className 
}: AuthStatusProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className={className}>
        <LoadingSpinner className="h-4 w-4" />
      </div>
    )
  }

  if (user) {
    return (
      <div className={className}>
        <UserMenu />
      </div>
    )
  }

  return (
    <div className={className}>
      <SignInButton 
        variant={signInVariant} 
        size={signInSize}
      >
        {showSignInText ? 'Sign In' : undefined}
      </SignInButton>
    </div>
  )
}
