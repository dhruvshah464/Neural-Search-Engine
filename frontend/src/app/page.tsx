"use client"

import * as React from "react"
import { Sidebar } from "@/components/sidebar"
import { SearchInterface } from "@/components/search-interface"
import { ResultsDisplay } from "@/components/results-display"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { DocumentManager } from "@/components/document-manager"
import { Settings } from "@/components/settings"
import { searchApi, SearchResult, SearchOptions } from "@/lib/api"

export default function Home() {
  const [activeTab, setActiveTab] = React.useState("search")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [query, setQuery] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [searchTime, setSearchTime] = React.useState<number | null>(null)
  const [stats, setStats] = React.useState<any>(null)
  const [statsLoading, setStatsLoading] = React.useState(false)

  const handleSearch = async (searchQuery: string, options: SearchOptions) => {
    setQuery(searchQuery)
    setLoading(true)
    setError(null)
    setResults([])

    try {
      const startTime = performance.now()
      const data = await searchApi.search(
        searchQuery,
        options.topK,
        options.hybrid,
        options.minScore
      )
      const endTime = performance.now()

      setResults(data.results || [])
      setSearchTime(endTime - startTime)
    } catch (err) {
      setError('Failed to perform search. Make sure the backend is running.')
      console.error('Search error:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = React.useCallback(async () => {
    setStatsLoading(true)
    try {
      const data = await searchApi.getStats()
      setStats(data)
    } catch (err) {
      console.error('Failed to load stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (activeTab === "analytics") {
      loadStats()
    }
  }, [activeTab, loadStats])

  const renderContent = () => {
    switch (activeTab) {
      case "search":
        return (
          <div className="space-y-8">
            <SearchInterface onSearch={handleSearch} loading={loading} />
            {query && <ResultsDisplay results={results} query={query} loading={loading} error={error} searchTime={searchTime} />}
          </div>
        )
      case "documents":
        return <DocumentManager />
      case "analytics":
        return <AnalyticsDashboard stats={stats} loading={statsLoading} />
      case "settings":
        return <Settings />
      default:
        return null
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
