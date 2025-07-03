import { createClient } from '@/lib/supabase/server'
import { createAnalysisHistoryService } from '@/lib/database/analysis-history'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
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

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const search = searchParams.get('search')
    const tags = searchParams.get('tags')?.split(',').filter(Boolean)

    const service = createAnalysisHistoryService()
    let result

    if (search) {
      result = await service.search(search, limit)
    } else if (tags && tags.length > 0) {
      result = await service.getByTags(tags, limit)
    } else {
      result = await service.getAll(limit, offset)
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

export async function POST(request: NextRequest) {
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
    const { originalPrompt, enhancedPrompt, explanation, title, tags } = body

    if (!originalPrompt || !enhancedPrompt || !explanation) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create analysis history
    const service = createAnalysisHistoryService()
    const result = await service.create({
      originalPrompt,
      enhancedPrompt,
      explanation,
      title,
      tags,
    })

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error) {
    console.error('Error creating analysis history:', error)
    return NextResponse.json(
      { error: 'Failed to create analysis history' },
      { status: 500 }
    )
  }
}
