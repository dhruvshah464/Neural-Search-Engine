"use client"

import * as React from "react"
import { Search, X, Sparkles, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { searchApi } from "@/lib/api"

interface SearchOptions {
  topK: number
  hybrid: boolean
  minScore: number
}

interface SearchInterfaceProps {
  onSearch: (query: string, options: SearchOptions) => void
  loading: boolean
}

export function SearchInterface({ onSearch, loading }: SearchInterfaceProps) {
  const [query, setQuery] = React.useState("")
  const [suggestions, setSuggestions] = React.useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = React.useState(false)
  const [options, setOptions] = React.useState<SearchOptions>({
    topK: 10,
    hybrid: true,
    minScore: 0.3,
  })

  const debounceTimer = React.useRef<NodeJS.Timeout | undefined>(undefined)

  React.useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current as NodeJS.Timeout)
    }

    if (query.trim().length > 2) {
      debounceTimer.current = setTimeout(async () => {
        try {
          const data = await searchApi.suggest(query, 8)
          setSuggestions(data.suggestions || [])
          setShowSuggestions(true)
        } catch (error) {
          console.error('Error fetching suggestions:', error)
        }
      }, 300)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current as NodeJS.Timeout)
      }
    }
  }, [query])

  const handleSearch = (searchQuery?: string) => {
    const finalQuery = searchQuery || query
    if (finalQuery.trim()) {
      setShowSuggestions(false)
      onSearch(finalQuery, options)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion)
    setShowSuggestions(false)
    handleSearch(suggestion)
  }

  const sampleQueries = [
    "machine learning algorithms",
    "neural network architectures",
    "natural language processing",
    "computer vision techniques",
    "deep learning frameworks",
  ]

  return (
    <div className="w-full max-w-4xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Neural Search Engine
        </h1>
        <p className="text-xl text-muted-foreground">
          Powered by FAISS & Sentence Transformers
        </p>
      </div>

      <Card className="border-2 shadow-lg">
        <CardContent className="pt-6">
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search for documents using natural language..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  className="pl-10 h-12 text-lg"
                  disabled={loading}
                />
                {query && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2"
                    onClick={() => {
                      setQuery("")
                      setSuggestions([])
                      setShowSuggestions(false)
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Button
                onClick={() => handleSearch()}
                disabled={!query.trim() || loading}
                size="lg"
                className="h-12 px-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Search
                  </>
                )}
              </Button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 mt-2 w-full rounded-md border bg-background shadow-lg">
                <Command>
                  <CommandList>
                    <CommandGroup>
                      {suggestions.map((suggestion, index) => (
                        <CommandItem
                          key={index}
                          onSelect={() => handleSuggestionClick(suggestion)}
                          className="cursor-pointer"
                        >
                          <Search className="mr-2 h-4 w-4" />
                          <span>{suggestion}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-4 rounded-lg bg-muted/50 p-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="topK">Results: {options.topK}</Label>
                <Slider
                  id="topK"
                  min={5}
                  max={50}
                  step={5}
                  value={[options.topK]}
                  onValueChange={(value: number | readonly number[]) => setOptions({ ...options, topK: Array.isArray(value) ? value[0] : value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minScore">Min Score: {options.minScore.toFixed(2)}</Label>
                <Slider
                  id="minScore"
                  min={0}
                  max={1}
                  step={0.05}
                  value={[options.minScore]}
                  onValueChange={(value: number | readonly number[]) => setOptions({ ...options, minScore: Array.isArray(value) ? value[0] : value })}
                />
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <Switch
                  id="hybrid"
                  checked={options.hybrid}
                  onCheckedChange={(checked) => setOptions({ ...options, hybrid: checked })}
                />
                <Label htmlFor="hybrid" className="cursor-pointer">
                  Hybrid Search
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {!query && (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm font-medium text-muted-foreground">Try searching for:</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {sampleQueries.map((sampleQuery) => (
              <Badge
                key={sampleQuery}
                variant="outline"
                className="cursor-pointer hover:bg-primary/10"
                onClick={() => {
                  setQuery(sampleQuery)
                  handleSearch(sampleQuery)
                }}
              >
                {sampleQuery}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
