'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AuthStatus } from '@/components/auth/auth-status'
import { useAuth } from '@/hooks/use-auth'
import { Wand2, History, User } from 'lucide-react'

export function Header() {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-headline font-bold text-lg">
            <Wand2 className="h-6 w-6 text-primary" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-accent">
              Lyra&apos;s Prompt Forge
            </span>
          </Link>
          
          {user && (
            <nav className="hidden md:flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/history" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  History
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
            </nav>
          )}
        </div>

        <AuthStatus />
      </div>
    </header>
  )
}
