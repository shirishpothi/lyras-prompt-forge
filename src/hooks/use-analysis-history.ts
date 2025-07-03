'use client'

import { useState, useEffect } from 'react'
import { analysisHistoryService, type CreateAnalysisHistoryData, type UpdateAnalysisHistoryData } from '@/lib/database/analysis-history'
import type { AnalysisHistory } from '@/lib/supabase/types'
import { useAuth } from './use-auth'

export function useAnalysisHistory() {
  const { user } = useAuth()
  const [history, setHistory] = useState<AnalysisHistory[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHistory = async (limit = 50, offset = 0) => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      const data = await analysisHistoryService.getAll(limit, offset)
      setHistory(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analysis history'
      setError(errorMessage)
      console.error('Error fetching analysis history:', err)
    } finally {
      setLoading(false)
    }
  }

  const createAnalysis = async (data: CreateAnalysisHistoryData): Promise<AnalysisHistory | null> => {
    if (!user) {
      setError('User not authenticated')
      return null
    }

    try {
      setError(null)
      const newAnalysis = await analysisHistoryService.create(data)
      setHistory(prev => [newAnalysis, ...prev])
      return newAnalysis
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create analysis'
      setError(errorMessage)
      console.error('Error creating analysis:', err)
      return null
    }
  }

  const updateAnalysis = async (id: string, data: UpdateAnalysisHistoryData): Promise<boolean> => {
    try {
      setError(null)
      const updatedAnalysis = await analysisHistoryService.update(id, data)
      setHistory(prev => prev.map(item => item.id === id ? updatedAnalysis : item))
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update analysis'
      setError(errorMessage)
      console.error('Error updating analysis:', err)
      return false
    }
  }

  const deleteAnalysis = async (id: string): Promise<boolean> => {
    try {
      setError(null)
      await analysisHistoryService.delete(id)
      setHistory(prev => prev.filter(item => item.id !== id))
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete analysis'
      setError(errorMessage)
      console.error('Error deleting analysis:', err)
      return false
    }
  }

  const searchHistory = async (query: string): Promise<AnalysisHistory[]> => {
    if (!user) return []

    try {
      setError(null)
      const results = await analysisHistoryService.search(query)
      return results
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search analysis history'
      setError(errorMessage)
      console.error('Error searching analysis history:', err)
      return []
    }
  }

  useEffect(() => {
    if (user) {
      fetchHistory()
    } else {
      setHistory([])
    }
  }, [user])

  return {
    history,
    loading,
    error,
    fetchHistory,
    createAnalysis,
    updateAnalysis,
    deleteAnalysis,
    searchHistory,
    clearError: () => setError(null),
  }
}

export function useAnalysisStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, thisWeek: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      const data = await analysisHistoryService.getStats()
      setStats(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch stats'
      setError(errorMessage)
      console.error('Error fetching stats:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchStats()
    } else {
      setStats({ total: 0, thisMonth: 0, thisWeek: 0 })
    }
  }, [user])

  return {
    stats,
    loading,
    error,
    fetchStats,
    clearError: () => setError(null),
  }
}
