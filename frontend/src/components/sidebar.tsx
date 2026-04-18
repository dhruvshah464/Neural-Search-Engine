"use client"

import * as React from "react"
import { Search, FileText, BarChart3, Settings, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ className, activeTab, onTabChange }: SidebarProps) {
  const tabs = [
    { id: "search", label: "Search", icon: Search },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className={cn("flex h-full w-64 flex-col border-r bg-background", className)}>
      <div className="flex h-16 items-center border-b px-6">
        <Sparkles className="mr-2 h-6 w-6 text-primary" />
        <span className="text-xl font-bold">TITAN</span>
      </div>
      
      <nav className="flex-1 space-y-1 p-4">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start",
                activeTab === tab.id && "bg-primary/10 text-primary"
              )}
              onClick={() => onTabChange(tab.id)}
            >
              <Icon className="mr-2 h-4 w-4" />
              {tab.label}
            </Button>
          )
        })}
      </nav>

      <div className="border-t p-4">
        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p className="font-medium">Neural Search Engine</p>
          <p className="text-xs text-muted-foreground">v2.0 Production</p>
        </div>
      </div>
    </div>
  )
}
