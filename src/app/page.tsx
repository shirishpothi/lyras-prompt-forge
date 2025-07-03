"use client";

import { useState, useTransition, useRef, type ChangeEvent, useEffect } from 'react';
import { type EnhanceResult, handleEnhancePrompt } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Bot, Wand2, Hammer } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CopyButton } from '@/components/copy-button';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/hooks/use-auth';

const wittyLoadingMessages = [
    "Feeding caffeine to the AI… please hold.",
    "Unleashing 1% of AI’s brain power.",
    "Inventing better ideas than your ex ever had.",
    "Waiting for the universe to align your prompt.",
    "Summoning creativity from the digital void…",
    "Sweeping away weak ideas…",
    "Moving at the speed of quantum thought. (Kinda.)",
    "Painting mental masterpieces in binary.",
    "Unboxing Schrödinger’s prompt…",
    "Magically turning “meh” into “wow.”",
    "Sharpening the AI’s wit – don’t blink.",
    "Connecting to your inner genius… please wait.",
    "Whipping up a brainstorm in the cloud.",
    "Solving the puzzle you didn’t know you were making.",
    "Charging AI’s sarcasm module…",
    "Mutating your ideas into something epic.",
    "Polishing prompt perfection with digital elbow grease.",
    "Bribing the AI with virtual pizza…",
    "Meditating on your brilliance… Om...",
    "Adding 73% more cleverness. Probably.",
    "Flushing bad prompts down the data drain.",
    "Downloading inspiration from the muse cloud.",
    "Abducting better ideas from alien servers.",
    "Sweating over your genius so you don’t have to.",
    "Teaching Shakespeare to a room full of monkeys…",
    "Turning that prompt into an emotional rollercoaster.",
    "Adding just the right amount of spice.",
    "Consulting the ancient scrolls of Promptology.",
    "Battling clichés in the pixel trenches.",
    "Juggling concepts until one sticks (or explodes).",
    "Brewing artificial brilliance... because regular brilliance wasn’t enough.",
    "Activating 1% of the AI’s potential. That’s all you really need, right?",
    "Turning your vague idea into something slightly less vague.",
    "Waiting… because great prompts don’t rush greatness.",
    "Digging deep into the void for something worth your time.",
    "Cleaning up the digital mess you totally didn’t make.",
    "Moving faster than your Wi-Fi. Barely.",
    "Translating your prompt into something the AI can’t roll its eyes at.",
    "Carefully unpacking the chaos you submitted.",
    "Turning \"eh\" into \"eh, that'll do.\"",
    "Sharpening the AI’s brain… if we can find it.",
    "Reaching out to your inner genius. Please hold while it declines the call.",
    "Spinning up a brainstorm. Hope you brought an umbrella.",
    "Assembling meaning from raw ambiguity.",
    "Booting up the sarcasm module. Slowly, just like you wanted.",
    "Genetically modifying your idea into something marketable.",
    "Adding polish to something that probably shouldn’t shine.",
    "Bribing the AI with theoretical pizza. Still no guarantees.",
    "Meditating on your brilliance. It's a short session.",
    "Enhancing cleverness by 73%. Or at least pretending to.",
    "Flushing weak ideas into the recycling bin of shame.",
    "Downloading inspiration from somewhere sketchy.",
    "Phoning home for alien help. You’re welcome.",
    "Making it look like a lot of effort is happening.",
    "Teaching monkeys to write Shakespeare. Again.",
    "Building emotional depth… from your one-word prompt.",
    "Adding just a hint of flavor. Hope you like spicy.",
    "Consulting the ancient Promptology scrolls. They're mostly useless.",
    "Fighting off clichés with a foam sword.",
    "Juggling abstract nonsense until one lands upright."
];

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<EnhanceResult | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(wittyLoadingMessages[0]);
  const { toast } = useToast();
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await handleEnhancePrompt(formData);
      setResult(res);
      if (res.success === false && res.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.error,
        });
      } else if (res.success && user) {
        toast({
          title: 'Analysis Complete!',
          description: 'Your enhanced prompt has been saved to your history.',
        });
      }
    });
  };

  useEffect(() => {
    if (isPending) {
        const randomIndex = Math.floor(Math.random() * wittyLoadingMessages.length);
        setLoadingMessage(wittyLoadingMessages[randomIndex]);
        setResult(null);
    }
  }, [isPending]);

  const handleInput = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  return (
    <>
      <Header />
      <main className="container mx-auto flex min-h-screen flex-col items-center p-4 sm:p-8">
      <div className="flex w-full flex-grow flex-col items-center justify-center">
        <div className="w-full max-w-2xl space-y-8">
          <header className="text-center relative z-50">
            <h1 className="pb-4 font-headline text-6xl sm:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-accent bg-[size:200%_auto] animate-gradient-pan [filter:drop-shadow(0_0_2.5rem_hsl(var(--accent)/0.8))]">
              Lyra&apos;s Prompt Forge
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Craft the perfect prompt. Unleash your AI&apos;s full potential.
            </p>
          </header>

          <div className="relative">
            {isPending && (
              <div className="absolute inset-0 bg-card/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg border border-transparent">
                <LoadingSpinner message={loadingMessage} />
              </div>
            )}
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <Wand2 className="text-accent"/>
                  <span>Enter Your Prompt</span>
                </CardTitle>
                <CardDescription>
                  Paste your original prompt below and let Lyra work her magic.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form ref={formRef} action={handleSubmit}>
                  <Textarea
                    name="originalPrompt"
                    placeholder="e.g., 'Write a story about a dragon'"
                    className="min-h-[120px] text-base resize-none overflow-y-hidden"
                    required
                    disabled={isPending}
                    onInput={handleInput}
                  />
                  <div className="mt-4 flex">
                     <Button
                      type="submit"
                      className="w-full hover:[filter:drop-shadow(0_0_8px_hsl(var(--primary)/0.7))] active:[filter:drop-shadow(0_0_16px_hsl(var(--primary)/0.9))]"
                      disabled={isPending}>
                      {isPending ? (
                        <>
                          <Hammer className="mr-2 h-4 w-4 animate-strike" />
                          Forging...
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Enhance
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
          
          {!isPending && result?.success && result.data && (
            <Tabs defaultValue="enhanced" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-card/80">
                <TabsTrigger value="enhanced">Optimized Prompt</TabsTrigger>
                <TabsTrigger value="explanation">Explanation</TabsTrigger>
              </TabsList>
              <TabsContent value="enhanced">
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>Optimized Prompt</CardTitle>
                        <CardDescription className="mt-1">
                          The enhanced version of your prompt, ready to use.
                        </CardDescription>
                      </div>
                       <CopyButton textToCopy={result.data.enhancedPrompt} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <pre className="p-4 rounded-md bg-background/70 whitespace-pre-wrap font-body text-base">
                      {result.data.enhancedPrompt}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="explanation">
                 <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                   <CardHeader>
                     <CardTitle>Enhancement Breakdown</CardTitle>
                     <CardDescription>
                       How and why your prompt was improved.
                     </CardDescription>
                   </CardHeader>
                  <CardContent>
                      <div className="p-4 rounded-md bg-background/70">
                         <ReactMarkdown 
                          className="prose dark:prose-invert prose-p:leading-relaxed prose-headings:font-headline max-w-none"
                          remarkPlugins={[remarkGfm]}
                        >
                          {result.data.explanation}
                        </ReactMarkdown>
                      </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}

          {!isPending && !result?.success && (
             <Card className="text-center bg-card/50 backdrop-blur-sm border-border/50">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                   <Bot size={48} className="text-accent/70"/>
                   <p className="text-lg">Welcome to the Forge!</p>
                   <p>I&apos;m Lyra, your prompt engineering assistant. Provide a prompt above, and I&apos;ll refine it for you.</p>
                </div>
              </CardContent>
             </Card>
          )}
        </div>
      </div>
       <footer className="w-full shrink-0 text-center text-sm text-muted-foreground py-4 font-headline">
        <p className="font-medium text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--gradient-start-gold))] to-primary">
            Made with <span className="inline-block animate-heartbeat text-red-500">❤️</span> by{' '}
            <a
              href="https://github.com/shirishpothi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gradient-link border-b border-transparent hover:border-primary transition-colors"
            >
              Shirish Pothi
            </a>.
        </p>
        <p className="mt-2">
          © 2025 Lyra&apos;s Prompt Forge. All Rights Reserved.
        </p>
      </footer>
      </main>
    </>
  );
}
