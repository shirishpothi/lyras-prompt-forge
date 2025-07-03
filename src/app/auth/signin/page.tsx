import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SignInButton } from '@/components/auth/sign-in-button'
import { Wand2 } from 'lucide-react'
import Link from 'next/link'

export default function SignInPage() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <h1 className="pb-4 font-headline text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-accent">
              Lyra&apos;s Prompt Forge
            </h1>
          </Link>
          <p className="text-muted-foreground">
            Sign in to save your analysis history and access advanced features.
          </p>
        </div>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Wand2 className="text-accent" />
              <span>Welcome Back</span>
            </CardTitle>
            <CardDescription>
              Continue your prompt enhancement journey
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SignInButton className="w-full" size="lg" />
            
            <div className="text-center text-sm text-muted-foreground">
              <p>
                By signing in, you agree to our{' '}
                <Link href="/terms" className="underline hover:text-primary">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="underline hover:text-primary">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link 
            href="/" 
            className="text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            ← Back to Prompt Forge
          </Link>
        </div>
      </div>
    </main>
  )
}
