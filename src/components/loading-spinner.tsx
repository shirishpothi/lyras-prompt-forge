import { cn } from "@/lib/utils";

export function LoadingSpinner({
  className,
  message,
}: {
  className?: string;
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10">
      <div
        className={cn(
          "relative h-24 w-24",
          className
        )}
      >
        <div className="absolute h-full w-full rounded-full border-4 border-dashed border-accent/50 animate-spin-slow"></div>
        <div className="absolute h-full w-full scale-75 rounded-full border-4 border-dashed border-primary/50 animate-spin-slow-reverse"></div>
        
        <div className="absolute inset-0 flex items-center justify-center font-headline text-5xl font-bold animate-pulse text-accent [text-shadow:0_0_15px_hsl(var(--accent))]">
          L
        </div>
      </div>
      <p className="text-lg font-medium tracking-widest text-muted-foreground text-center px-4">
        {message || "FORGING..."}
      </p>
    </div>
  );
}
