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

    // Get analysis history stats
    const service = createAnalysisHistoryService()
    const stats = await service.getStats()

    return NextResponse.json({ data: stats })
  } catch (error) {
    console.error('Error fetching analysis history stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analysis history stats' },
      { status: 500 }
    )
  }
}
