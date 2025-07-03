import { ProtectedRoute } from '@/components/auth/auth-guard'
import { AnalysisList } from '@/components/history/analysis-list'
import { AnalysisStats } from '@/components/history/analysis-stats'
import { Button } from '@/components/ui/button'
import { History, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { getAnalysisHistory } from '@/app/actions/analysis-history'
import { getCurrentUserServer } from '@/lib/auth/utils'

export default async function HistoryPage() {
  // Check if user is authenticated on server side
  const user = await getCurrentUserServer()
  let initialHistory = []

  if (user) {
    try {
      const result = await getAnalysisHistory(20, 0)
      if (result.success) {
        initialHistory = result.data
      }
    } catch (error) {
      console.error('Failed to fetch initial history:', error)
    }
  }

  return (
    <ProtectedRoute>
      <main className="container mx-auto min-h-screen p-4 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Forge
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                  <History className="h-8 w-8 text-primary" />
                  Analysis History
                </h1>
                <p className="text-muted-foreground mt-1">
                  View and manage your prompt enhancement history
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <AnalysisStats />

          {/* History List */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Analyses</h2>
            <AnalysisList initialHistory={initialHistory} />
          </div>
        </div>
      </main>
    </ProtectedRoute>
  )
}
