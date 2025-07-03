'use client'

import { Button } from '@/components/ui/button'
import { useSignIn } from '@/hooks/use-auth'
import { LoadingSpinner } from '@/components/loading-spinner'
import { LogIn } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useEffect } from 'react'

interface SignInButtonProps {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg'
  className?: string
  children?: React.ReactNode
}

export function SignInButton({ 
  variant = 'default', 
  size = 'default', 
  className,
  children 
}: SignInButtonProps) {
  const { signInWithGoogle, loading, error, clearError } = useSignIn()
  const { toast } = useToast()

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Sign In Error',
        description: error,
      })
      clearError()
    }
  }, [error, toast, clearError])

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={signInWithGoogle}
      disabled={loading}
    >
      {loading ? (
        <>
          <LoadingSpinner className="mr-2 h-4 w-4" />
          Signing in...
        </>
      ) : (
        <>
          <LogIn className="mr-2 h-4 w-4" />
          {children || 'Sign In with Google'}
        </>
      )}
    </Button>
  )
}
