"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { cn } from '@/lib/utils';

export function CopyButton({ textToCopy, className }: { textToCopy: string, className?: string }) {
  const [hasCopied, setHasCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(textToCopy);
    setHasCopied(true);
    setTimeout(() => {
      setHasCopied(false);
    }, 2000);
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      className={cn("h-8 w-8 text-muted-foreground transition-all hover:bg-transparent hover:text-accent hover:[filter:drop-shadow(0_0_4px_hsl(var(--accent)/0.9))]", className)}
      onClick={copyToClipboard}
      aria-label="Copy to clipboard"
    >
      {hasCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}
