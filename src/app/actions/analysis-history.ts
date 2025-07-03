// 'use server' - Disabled for static export compatibility

import { createClient } from '@/lib/supabase/server'
import { createAnalysisHistoryService } from '@/lib/database/analysis-history'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { AnalysisHistory } from '@/lib/supabase/types'

// Validation schemas
const createAnalysisSchema = z.object({
  originalPrompt: z.string().min(1, 'Original prompt is required'),
  enhancedPrompt: z.string().min(1, 'Enhanced prompt is required'),
  explanation: z.string().min(1, 'Explanation is required'),
  title: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

const updateAnalysisSchema = z.object({
  id: z.string().uuid('Invalid analysis ID'),
  title: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

const deleteAnalysisSchema = z.object({
  id: z.string().uuid('Invalid analysis ID'),
})

// Result types
export type AnalysisActionResult<T = any> = {
  success: true
  data: T
} | {
  success: false
  error: string
}

export async function createAnalysisHistory(
  formData: FormData
): Promise<AnalysisActionResult<AnalysisHistory>> {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: 'Authentication required'
      }
    }

    // Validate input
    const rawData = {
      originalPrompt: formData.get('originalPrompt') as string,
      enhancedPrompt: formData.get('enhancedPrompt') as string,
      explanation: formData.get('explanation') as string,
      title: formData.get('title') as string || undefined,
      tags: formData.get('tags') ? JSON.parse(formData.get('tags') as string) : undefined,
    }

    const validatedData = createAnalysisSchema.parse(rawData)

    // Create analysis history
    const service = createAnalysisHistoryService()
    const result = await service.create(validatedData)

    revalidatePath('/history')
    revalidatePath('/dashboard')

    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('Error creating analysis history:', error)
    
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map(e => e.message).join(', ')
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create analysis history'
    }
  }
}

export async function updateAnalysisHistory(
  formData: FormData
): Promise<AnalysisActionResult<AnalysisHistory>> {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: 'Authentication required'
      }
    }

    // Validate input
    const rawData = {
      id: formData.get('id') as string,
      title: formData.get('title') as string || undefined,
      tags: formData.get('tags') ? JSON.parse(formData.get('tags') as string) : undefined,
    }

    const validatedData = updateAnalysisSchema.parse(rawData)

    // Update analysis history
    const service = createAnalysisHistoryService()
    const result = await service.update(validatedData.id, {
      title: validatedData.title,
      tags: validatedData.tags,
    })

    revalidatePath('/history')
    revalidatePath('/dashboard')

    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('Error updating analysis history:', error)
    
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map(e => e.message).join(', ')
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update analysis history'
    }
  }
}

export async function deleteAnalysisHistory(
  formData: FormData
): Promise<AnalysisActionResult<void>> {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: 'Authentication required'
      }
    }

    // Validate input
    const rawData = {
      id: formData.get('id') as string,
    }

    const validatedData = deleteAnalysisSchema.parse(rawData)

    // Delete analysis history
    const service = createAnalysisHistoryService()
    await service.delete(validatedData.id)

    revalidatePath('/history')
    revalidatePath('/dashboard')

    return {
      success: true,
      data: undefined
    }
  } catch (error) {
    console.error('Error deleting analysis history:', error)
    
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map(e => e.message).join(', ')
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete analysis history'
    }
  }
}

export async function getAnalysisHistory(
  limit = 50,
  offset = 0
): Promise<AnalysisActionResult<AnalysisHistory[]>> {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return {
        success: false,
        error: 'Authentication required'
      }
    }

    // Get analysis history
    const service = createAnalysisHistoryService()
    const result = await service.getAll(limit, offset)

    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('Error fetching analysis history:', error)
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch analysis history'
    }
  }
}

export async function searchAnalysisHistory(
  query: string
): Promise<AnalysisActionResult<AnalysisHistory[]>> {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return {
        success: false,
        error: 'Authentication required'
      }
    }

    // Search analysis history
    const service = createAnalysisHistoryService()
    const result = await service.search(query)

    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('Error searching analysis history:', error)
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to search analysis history'
    }
  }
}
