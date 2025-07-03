'use client'; 

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md">
         <Card className="bg-card/50 backdrop-blur-sm border-destructive/50 text-center">
           <CardHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/20 mb-4">
              <AlertTriangle size={40} className="text-destructive" />
            </div>
            <CardTitle className="text-3xl font-bold">A Forge in Flames</CardTitle>
            <CardDescription className="text-lg text-muted-foreground pt-2">
              An unexpected error occurred.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <div className="p-4 rounded-md bg-background/70 whitespace-pre-wrap font-mono text-sm text-destructive">
                <p>{error.message}</p>
             </div>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button 
                onClick={() => reset()}
                className="hover:[filter:drop-shadow(0_0_8px_hsl(var(--primary)/0.7))] active:[filter:drop-shadow(0_0_16px_hsl(var(--primary)/0.9))]">
              Try Forging Again
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
