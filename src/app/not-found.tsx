import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 text-center">
          <CardHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/20 mb-4">
              <Compass size={40} className="text-accent" />
            </div>
            <CardTitle className="text-3xl font-bold">404 - Lost in the Forge</CardTitle>
            <CardDescription className="text-lg text-muted-foreground pt-2">
              Oops! It seems you&apos;ve wandered off the beaten path.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-6">The page you were looking for doesn&apos;t exist or has been moved. Lyra couldn&apos;t forge this one for you.</p>
            <Button asChild className="hover:[filter:drop-shadow(0_0_8px_hsl(var(--primary)/0.7))] active:[filter:drop-shadow(0_0_16px_hsl(var(--primary)/0.9))]">
              <Link href="/">Return to the Forge</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
