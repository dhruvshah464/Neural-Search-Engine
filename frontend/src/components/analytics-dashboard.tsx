"use client"

import * as React from "react"
import { FileText, Database, Clock, TrendingUp, Activity, Zap } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { IndexStats } from "@/lib/api"

interface AnalyticsDashboardProps {
  stats: IndexStats | null
  loading: boolean
}

export function AnalyticsDashboard({ stats, loading }: AnalyticsDashboardProps) {
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle>No Statistics Available</CardTitle>
          <CardDescription>
            Unable to retrieve index statistics
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const metrics = [
    {
      title: "Total Documents",
      value: stats.total_documents.toLocaleString(),
      icon: FileText,
      description: "Indexed documents",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Index Size",
      value: formatBytes(stats.index_size),
      icon: Database,
      description: "FAISS index size",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Vector Dimension",
      value: stats.dimension.toString(),
      icon: Zap,
      description: "Embedding dimensions",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      title: "Model",
      value: stats.model_name.split('/').pop() || stats.model_name,
      icon: Activity,
      description: "Embedding model",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h2>
        <p className="text-muted-foreground">
          Real-time index statistics and performance metrics
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Card key={metric.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {metric.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
                <p className="text-xs text-muted-foreground">
                  {metric.description}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Index Information</CardTitle>
          <CardDescription>
            Detailed information about the neural search index
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Documents</span>
                <Badge variant="secondary">{stats.total_documents.toLocaleString()}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Index Size</span>
                <Badge variant="secondary">{formatBytes(stats.index_size)}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Vector Dimension</span>
                <Badge variant="secondary">{stats.dimension}</Badge>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Model Name</span>
                <Badge variant="outline" className="max-w-[200px] truncate">
                  {stats.model_name}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last Updated</span>
                <Badge variant="secondary">
                  {new Date(stats.last_updated).toLocaleString()}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>
            Expected performance characteristics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span>Query Latency</span>
              </div>
              <p className="text-2xl font-bold">&lt; 25ms</p>
              <p className="text-xs text-muted-foreground">P99 latency</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span>Index Load Time</span>
              </div>
              <p className="text-2xl font-bold">&lt; 1s</p>
              <p className="text-xs text-muted-foreground">Cold start</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Activity className="h-4 w-4 text-blue-500" />
                <span>Max Capacity</span>
              </div>
              <p className="text-2xl font-bold">1.2M+</p>
              <p className="text-xs text-muted-foreground">Documents</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
