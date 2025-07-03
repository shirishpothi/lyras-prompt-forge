// Demo version for GitHub Pages static deployment
import { z } from "zod";
import { createClient } from '@/lib/supabase/server';
import { createAnalysisHistoryService } from '@/lib/database/analysis-history';

const enhancePromptSchema = z.object({
  originalPrompt: z.string().min(10, { message: "Prompt must be at least 10 characters long." }),
});

export type EnhancePromptOutput = {
  enhancedPrompt: string;
  explanation: string;
};

export type EnhanceResult = {
  success: true;
  data: EnhancePromptOutput;
} | {
  success: false;
  error: string;
};

// Simulated AI enhancement for demo purposes
function simulateEnhancement(originalPrompt: string): EnhancePromptOutput {
  // Simple enhancement logic for demo
  const isBasic = originalPrompt.length < 50 || !originalPrompt.includes('.');

  let enhancedPrompt: string;
  let explanation: string;

  if (isBasic) {
    enhancedPrompt = `Create a detailed and engaging ${originalPrompt.toLowerCase().replace(/^write\s+/i, '').replace(/^create\s+/i, '')}. Please include:

- Specific details and vivid descriptions
- Clear structure and organization
- Engaging tone and style appropriate for the content
- Proper length and depth for the topic
- Examples or specific elements where relevant

Focus on making the content informative, well-structured, and compelling for the intended audience.`;

    explanation = `## Enhancement Analysis

**Original Prompt Type:** BASIC

Your original prompt was quite general and open-ended. Here's how I enhanced it:

### Key Improvements Made:

1. **Added Specific Instructions**: Transformed the vague request into clear, actionable guidelines
2. **Structured Format**: Organized requirements into bullet points for clarity
3. **Defined Scope**: Specified desired length, tone, and depth
4. **Enhanced Clarity**: Removed ambiguity and provided concrete direction

### Why These Changes Help:

- **Better AI Understanding**: Clear instructions help AI models produce more targeted results
- **Consistent Quality**: Specific requirements ensure more predictable output quality
- **Reduced Iterations**: Detailed prompts typically require fewer revisions
- **Professional Results**: Structured prompts lead to more polished, professional content

This enhanced version will help any AI model understand exactly what you're looking for and deliver higher-quality results.`;
  } else {
    enhancedPrompt = originalPrompt + `

Additional refinements:
- Ensure clear structure and logical flow
- Include specific examples and concrete details
- Maintain consistent tone throughout
- Verify all requirements are addressed comprehensively`;

    explanation = `## Enhancement Analysis

**Original Prompt Type:** DETAILED

Your prompt was already well-structured! Here's how I refined it further:

### Refinements Applied:

1. **Added Quality Assurance**: Included checkpoints for consistency and completeness
2. **Enhanced Structure**: Emphasized logical flow and organization
3. **Improved Specificity**: Added guidance for concrete examples and details

### Why These Refinements Matter:

- **Quality Control**: Built-in checks ensure higher output quality
- **Consistency**: Guidelines help maintain uniform tone and style
- **Completeness**: Verification steps reduce missing elements
- **Professional Polish**: Additional structure creates more refined results

Your original prompt showed good understanding of effective prompting - these refinements just add that extra layer of quality assurance.`;
  }

  return { enhancedPrompt, explanation };
}

export async function handleEnhancePrompt(formData: FormData): Promise<EnhanceResult> {
  // Simulate processing delay for realistic demo experience
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));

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
    const result = simulateEnhancement(validatedFields.data.originalPrompt);

    // Try to save to history if user is authenticated
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const historyService = createAnalysisHistoryService();
        await historyService.create({
          originalPrompt: validatedFields.data.originalPrompt,
          enhancedPrompt: result.enhancedPrompt,
          explanation: result.explanation,
        });
        console.log('Analysis saved to history');
      }
    } catch (historyError) {
      // Don't fail the main operation if history saving fails
      console.error('Failed to save to history:', historyError);
    }

    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred.";
    return { success: false, error: `Failed to enhance prompt: ${errorMessage}` };
  }
}
