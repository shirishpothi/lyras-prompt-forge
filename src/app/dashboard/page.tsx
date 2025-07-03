import { ProtectedRoute } from '@/components/auth/auth-guard'
import { AnalysisStats } from '@/components/history/analysis-stats'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { getCurrentUserServer } from '@/lib/auth/utils'
import { getAnalysisHistory } from '@/app/actions/analysis-history'
import { Wand2, History, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

export default async function DashboardPage() {
  const user = await getCurrentUserServer()
  let recentAnalyses = []

  if (user) {
    try {
      const result = await getAnalysisHistory(5, 0)
      if (result.success) {
        recentAnalyses = result.data
      }
    } catch (error) {
      console.error('Failed to fetch recent analyses:', error)
    }
  }

  return (
    <>
      <Header />
      <ProtectedRoute>
        <main className="container mx-auto min-h-screen p-4 sm:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Welcome Section */}
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-bold tracking-tight">
                Welcome back, {user?.name?.split(' ')[0] || 'there'}!
              </h1>
              <p className="text-xl text-muted-foreground">
                Ready to forge some amazing prompts today?
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="group hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wand2 className="h-5 w-5 text-primary" />
                      Enhance a Prompt
                    </CardTitle>
                    <CardDescription>
                      Transform your ideas into powerful prompts
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Start enhancing →
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Link>
              </Card>

              <Card className="group hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/history">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="h-5 w-5 text-primary" />
                      View History
                    </CardTitle>
                    <CardDescription>
                      Browse your past prompt enhancements
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Browse history →
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Link>
              </Card>
            </div>

            {/* Statistics */}
            <div>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-primary" />
                Your Statistics
              </h2>
              <AnalysisStats />
            </div>

            {/* Recent Analyses */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Recent Analyses</h2>
                <Button variant="outline" asChild>
                  <Link href="/history">
                    View All
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              {recentAnalyses.length > 0 ? (
                <div className="grid gap-4">
                  {recentAnalyses.map((analysis) => (
                    <Card key={analysis.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg line-clamp-1">
                              {analysis.title || 'Untitled Analysis'}
                            </CardTitle>
                            <CardDescription>
                              {formatDistanceToNow(new Date(analysis.created_at), { addSuffix: true })}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {analysis.original_prompt}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-muted-foreground">
                      No analyses yet. Start by enhancing your first prompt!
                    </p>
                    <Button className="mt-4" asChild>
                      <Link href="/">
                        <Wand2 className="mr-2 h-4 w-4" />
                        Enhance a Prompt
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </ProtectedRoute>
    </>
  )
}
