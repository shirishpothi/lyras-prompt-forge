'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CopyButton } from '@/components/copy-button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Calendar,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Tag,
  Clock
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { AnalysisHistory } from '@/lib/supabase/types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface AnalysisCardProps {
  analysis: AnalysisHistory
  onEdit?: (analysis: AnalysisHistory) => void
  onDelete?: (id: string) => void
}

export function AnalysisCard({ analysis, onEdit, onDelete }: AnalysisCardProps) {
  const [showDetails, setShowDetails] = useState(false)

  const handleEdit = () => {
    onEdit?.(analysis)
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this analysis? This action cannot be undone.')) {
      onDelete?.(analysis.id)
    }
  }

  const createdAt = new Date(analysis.created_at)
  const timeAgo = formatDistanceToNow(createdAt, { addSuffix: true })

  return (
    <>
      <Card className="group hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg line-clamp-2">
                {analysis.title || 'Untitled Analysis'}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Clock className="h-3 w-3" />
                <span>{timeAgo}</span>
                <Calendar className="h-3 w-3 ml-2" />
                <span>{createdAt.toLocaleDateString()}</span>
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowDetails(true)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Original Prompt</p>
            <p className="text-sm line-clamp-3 bg-muted/50 p-2 rounded">
              {analysis.original_prompt}
            </p>
          </div>
          
          {analysis.tags && analysis.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-3 w-3 text-muted-foreground" />
              {analysis.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowDetails(true)}
              className="flex-1"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </Button>
            <CopyButton 
              textToCopy={analysis.enhanced_prompt}
              variant="outline"
              size="sm"
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {analysis.title || 'Analysis Details'}
            </DialogTitle>
            <DialogDescription>
              Created {timeAgo} on {createdAt.toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold mb-2">Original Prompt</h4>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{analysis.original_prompt}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Enhanced Prompt</h4>
                <CopyButton textToCopy={analysis.enhanced_prompt} />
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{analysis.enhanced_prompt}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Enhancement Explanation</h4>
              <div className="p-4 bg-muted/50 rounded-lg prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {analysis.explanation}
                </ReactMarkdown>
              </div>
            </div>

            {analysis.tags && analysis.tags.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
