'use server';

import { enhancePrompt, type EnhancePromptOutput } from "@/ai/flows/enhance-prompt";
import { z } from "zod";

const enhancePromptSchema = z.object({
  originalPrompt: z.string().min(10, { message: "Prompt must be at least 10 characters long." }),
});

export type EnhanceResult = {
  success: true;
  data: EnhancePromptOutput;
} | {
  success: false;
  error: string;
};

export async function handleEnhancePrompt(formData: FormData): Promise<EnhanceResult> {
  const originalPrompt = formData.get('originalPrompt');
  
  const validatedFields = enhancePromptSchema.safeParse({
    originalPrompt: originalPrompt,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      error: validatedFields.error.flatten().fieldErrors.originalPrompt?.join(", ") || "Invalid input.",
    };
  }
  
  try {
    const result = await enhancePrompt({ originalPrompt: validatedFields.data.originalPrompt });
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred.";
    return { success: false, error: `Failed to enhance prompt: ${errorMessage}` };
  }
}
