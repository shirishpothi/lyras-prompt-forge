import { createClient } from '@/lib/supabase/server'
import { createAnalysisHistoryService } from '@/lib/database/analysis-history'
import { NextRequest, NextResponse } from 'next/server'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get analysis history by ID
    const service = createAnalysisHistoryService()
    const result = await service.getById(params.id)

    if (!result) {
      return NextResponse.json(
        { error: 'Analysis history not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: result })
  } catch (error) {
    console.error('Error fetching analysis history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analysis history' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { title, tags } = body

    // Update analysis history
    const service = createAnalysisHistoryService()
    const result = await service.update(params.id, { title, tags })

    return NextResponse.json({ data: result })
  } catch (error) {
    console.error('Error updating analysis history:', error)
    return NextResponse.json(
      { error: 'Failed to update analysis history' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Verify authentication
    const supabase = createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Delete analysis history
    const service = createAnalysisHistoryService()
    await service.delete(params.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting analysis history:', error)
    return NextResponse.json(
      { error: 'Failed to delete analysis history' },
      { status: 500 }
    )
  }
}
