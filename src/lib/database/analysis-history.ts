import { createClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'
import type { AnalysisHistory, AnalysisHistoryInsert, AnalysisHistoryUpdate } from '@/lib/supabase/types'

export interface CreateAnalysisHistoryData {
  originalPrompt: string
  enhancedPrompt: string
  explanation: string
  title?: string
  tags?: string[]
}

export interface UpdateAnalysisHistoryData {
  title?: string
  tags?: string[]
}

export class AnalysisHistoryService {
  private supabase

  constructor(isServer = false) {
    this.supabase = isServer ? createServerClient() : createClient()
  }

  private getSupabase() {
    return this.supabase
  }

  async create(data: CreateAnalysisHistoryData): Promise<AnalysisHistory> {
    const supabase = this.getSupabase()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      throw new Error('User not authenticated')
    }

    const insertData: AnalysisHistoryInsert = {
      user_id: user.id,
      original_prompt: data.originalPrompt,
      enhanced_prompt: data.enhancedPrompt,
      explanation: data.explanation,
      title: data.title || null,
      tags: data.tags || null,
    }

    const { data: result, error } = await supabase
      .from('analysis_history')
      .insert(insertData)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create analysis history: ${error.message}`)
    }

    return result
  }

  async getAll(limit = 50, offset = 0): Promise<AnalysisHistory[]> {
    const supabase = this.getSupabase()
    
    const { data, error } = await supabase
      .from('analysis_history')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      throw new Error(`Failed to fetch analysis history: ${error.message}`)
    }

    return data || []
  }

  async getById(id: string): Promise<AnalysisHistory | null> {
    const supabase = this.getSupabase()
    
    const { data, error } = await supabase
      .from('analysis_history')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Not found
      }
      throw new Error(`Failed to fetch analysis history: ${error.message}`)
    }

    return data
  }

  async update(id: string, data: UpdateAnalysisHistoryData): Promise<AnalysisHistory> {
    const supabase = this.getSupabase()

    const updateData: AnalysisHistoryUpdate = {
      title: data.title,
      tags: data.tags,
    }

    const { data: result, error } = await supabase
      .from('analysis_history')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update analysis history: ${error.message}`)
    }

    return result
  }

  async delete(id: string): Promise<void> {
    const supabase = this.getSupabase()

    const { error } = await supabase
      .from('analysis_history')
      .delete()
      .eq('id', id)

    if (error) {
      throw new Error(`Failed to delete analysis history: ${error.message}`)
    }
  }

  async search(query: string, limit = 20): Promise<AnalysisHistory[]> {
    const supabase = this.getSupabase()

    const { data, error } = await supabase
      .from('analysis_history')
      .select('*')
      .or(`original_prompt.ilike.%${query}%,enhanced_prompt.ilike.%${query}%,title.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      throw new Error(`Failed to search analysis history: ${error.message}`)
    }

    return data || []
  }

  async getByTags(tags: string[], limit = 20): Promise<AnalysisHistory[]> {
    const supabase = this.getSupabase()
    
    const { data, error } = await supabase
      .from('analysis_history')
      .select('*')
      .overlaps('tags', tags)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      throw new Error(`Failed to fetch analysis history by tags: ${error.message}`)
    }

    return data || []
  }

  async getStats(): Promise<{ total: number; thisMonth: number; thisWeek: number }> {
    const supabase = this.getSupabase()
    
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))

    const [totalResult, monthResult, weekResult] = await Promise.all([
      supabase.from('analysis_history').select('id', { count: 'exact', head: true }),
      supabase.from('analysis_history').select('id', { count: 'exact', head: true }).gte('created_at', startOfMonth.toISOString()),
      supabase.from('analysis_history').select('id', { count: 'exact', head: true }).gte('created_at', startOfWeek.toISOString()),
    ])

    return {
      total: totalResult.count || 0,
      thisMonth: monthResult.count || 0,
      thisWeek: weekResult.count || 0,
    }
  }
}

// Convenience functions for client-side usage
export const analysisHistoryService = new AnalysisHistoryService(false)

// Server-side service factory
export function createAnalysisHistoryService() {
  return new AnalysisHistoryService(true)
}
