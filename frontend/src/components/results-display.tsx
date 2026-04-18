"use client"

import * as React from "react"
import { FileText, Clock, TrendingUp, ExternalLink, Copy, Check } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SearchResult } from "@/lib/api"

interface ResultsDisplayProps {
  results: SearchResult[]
  query: string
  searchTime: number | null
  loading: boolean
  error: string | null
}

export function ResultsDisplay({ results, query, searchTime, loading, error }: ResultsDisplayProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "bg-green-500"
    if (score >= 0.6) return "bg-blue-500"
    if (score >= 0.4) return "bg-yellow-500"
    return "bg-gray-500"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return "Excellent"
    if (score >= 0.6) return "Good"
    if (score >= 0.4) return "Fair"
    return "Low"
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-muted-foreground">Searching neural index...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader>
          <CardTitle className="text-destructive">Search Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">{error}</p>
        </CardContent>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle>No Results Found</CardTitle>
          <CardDescription>
            Try adjusting your search query or search options
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-sm">
            {results.length} results
          </Badge>
          {searchTime && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{searchTime.toFixed(0)}ms</span>
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Query: <span className="font-medium">{query}</span>
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-300px)] pr-4">
        <div className="space-y-4">
          {results.map((result, index) => (
            <Card key={result.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        #{index + 1}
                      </Badge>
                      <CardTitle className="text-lg">{result.title}</CardTitle>
                    </div>
                    <CardDescription className="text-xs">
                      ID: {result.id}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${getScoreColor(result.score)}`}></div>
                      <span className="text-sm font-medium">{(result.score * 100).toFixed(0)}%</span>
                      <Badge variant="outline" className="text-xs">
                        {getScoreLabel(result.score)}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => copyToClipboard(result.content, result.id)}
                    >
                      {copiedId === result.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed">{result.content}</p>
                {result.metadata && Object.keys(result.metadata).length > 0 && (
                  <>
                    <Separator />
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(result.metadata).map(([key, value]) => (
                        <Badge key={key} variant="secondary" className="text-xs">
                          {key}: {String(value)}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
