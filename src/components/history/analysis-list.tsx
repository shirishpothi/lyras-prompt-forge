'use client'

import { useState } from 'react'
import { AnalysisCard } from './analysis-card'
import { EditAnalysisDialog } from './edit-analysis-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingSpinner } from '@/components/loading-spinner'
import { useAnalysisHistory } from '@/hooks/use-analysis-history'
import { useToast } from '@/hooks/use-toast'
import { Search, RefreshCw } from 'lucide-react'
import type { AnalysisHistory } from '@/lib/supabase/types'

interface AnalysisListProps {
  initialHistory?: AnalysisHistory[]
}

export function AnalysisList({ initialHistory = [] }: AnalysisListProps) {
  const { 
    history, 
    loading, 
    error, 
    fetchHistory, 
    updateAnalysis, 
    deleteAnalysis,
    searchHistory,
    clearError 
  } = useAnalysisHistory()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<AnalysisHistory[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [editingAnalysis, setEditingAnalysis] = useState<AnalysisHistory | null>(null)
  const { toast } = useToast()

  const displayedHistory = searchQuery ? searchResults : history.length > 0 ? history : initialHistory

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchHistory(query)
      setSearchResults(results)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Search failed',
        description: 'Failed to search analysis history. Please try again.',
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleEdit = (analysis: AnalysisHistory) => {
    setEditingAnalysis(analysis)
  }

  const handleEditSave = async (id: string, data: { title?: string; tags?: string[] }) => {
    const success = await updateAnalysis(id, data)
    if (success) {
      toast({
        title: 'Analysis updated',
        description: 'Your analysis has been successfully updated.',
      })
      setEditingAnalysis(null)
    } else {
      toast({
        variant: 'destructive',
        title: 'Update failed',
        description: 'Failed to update analysis. Please try again.',
      })
    }
  }

  const handleDelete = async (id: string) => {
    const success = await deleteAnalysis(id)
    if (success) {
      toast({
        title: 'Analysis deleted',
        description: 'Your analysis has been successfully deleted.',
      })
    } else {
      toast({
        variant: 'destructive',
        title: 'Delete failed',
        description: 'Failed to delete analysis. Please try again.',
      })
    }
  }

  const handleRefresh = () => {
    fetchHistory()
    setSearchQuery('')
    setSearchResults([])
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={() => { clearError(); handleRefresh(); }}>
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search and Controls */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search your analysis history..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <LoadingSpinner className="h-4 w-4" />
            </div>
          )}
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Results */}
      {loading && displayedHistory.length === 0 ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner message="Loading your analysis history..." />
        </div>
      ) : displayedHistory.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            {searchQuery 
              ? 'No analyses found matching your search.' 
              : 'No analysis history found. Start by enhancing a prompt!'
            }
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {displayedHistory.map((analysis) => (
            <AnalysisCard
              key={analysis.id}
              analysis={analysis}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      {editingAnalysis && (
        <EditAnalysisDialog
          analysis={editingAnalysis}
          open={!!editingAnalysis}
          onOpenChange={(open) => !open && setEditingAnalysis(null)}
          onSave={handleEditSave}
        />
      )}
    </div>
  )
}
