"use client"

import { useState } from "react"
import { Bot, Database, FileText, Image, Mic, Pencil, Plus, Search, Speaker, Type, Upload, Workflow, ChevronDown, ChevronRight } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ScrollArea } from "@/components/ui/scroll-area"
import { type NodeCategory, type ToolGroup, galaxyBrainService } from "@/lib/galaxy-brain-service"

interface ToolPanelProps {
  onAddNode: (type: string, label: string) => void
}

export function ToolPanel({ onAddNode }: ToolPanelProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["ai", "document", "knowledge"]))
  const [selectedCategory, setSelectedCategory] = useState<NodeCategory | null>(null)

  const toolGroups = galaxyBrainService.getToolGroups()

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ReactNode> = {
      FileText: <FileText className="h-4 w-4" />,
      FileCode: <FileText className="h-4 w-4" />,
      FileType: <FileText className="h-4 w-4" />,
      FileSearch: <Search className="h-4 w-4" />,
      Pencil: <Pencil className="h-4 w-4" />,
      Square: <div className="h-4 w-4 border border-current" />,
      Network: <Workflow className="h-4 w-4" />,
      Bot: <Bot className="h-4 w-4" />,
      MessageSquare: <FileText className="h-4 w-4" />,
      Workflow: <Workflow className="h-4 w-4" />,
      Type: <Type className="h-4 w-4" />,
      Upload: <Upload className="h-4 w-4" />,
      FormInput: <FileText className="h-4 w-4" />,
      BarChart: <div className="h-4 w-4 border-b-2 border-current" />,
      Download: <Upload className="h-4 w-4 rotate-180" />,
      Presentation: <FileText className="h-4 w-4" />,
      RefreshCw: <div className="h-4 w-4 border-2 border-current rounded-full border-t-transparent animate-spin" />,
      Filter: <div className="h-4 w-4 border border-current" />,
      Layers: <div className="h-4 w-4 border border-current" />,
      Database: <Database className="h-4 w-4" />,
      Search: <Search className="h-4 w-4" />,
      BookOpen: <FileText className="h-4 w-4" />,
      Image: <Image className="h-4 w-4" />,
      Play: <div className="h-4 w-4 border-l-4 border-current" />,
      Film: <Image className="h-4 w-4" />,
      Mic: <Mic className="h-4 w-4" />,
      Headphones: <Mic className="h-4 w-4" />,
      Speaker: <Speaker className="h-4 w-4" />,
      Brain: <Bot className="h-4 w-4" />,
      StickyNote: <FileText className="h-4 w-4" />,
      GitBranch: <Workflow className="h-4 w-4" />,
      BookMarked: <FileText className="h-4 w-4" />,
    }
    return icons[iconName] || <FileText className="h-4 w-4" />
  }

  const getCategoryColor = (category: NodeCategory) => {
    switch (category) {
      case "ai":
        return "text-nebula-600 dark:text-nebula-400"
      case "document":
        return "text-galaxy-600 dark:text-galaxy-400"
      case "canvas":
        return "text-purple-600 dark:text-purple-400"
      case "media":
        return "text-pink-600 dark:text-pink-400"
      case "speech":
        return "text-blue-600 dark:text-blue-400"
      case "memory":
        return "text-indigo-600 dark:text-indigo-400"
      case "knowledge":
        return "text-galaxy-600 dark:text-galaxy-400"
      default:
        return "text-gray-600 dark:text-gray-400"
    }
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-950">
      <div className="p-4 border-b border-galaxy-200 dark:border-galaxy-800">
        <h2 className="font-semibold text-transparent bg-clip-text bg-galaxy-gradient">Tools</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Drag tools to canvas or click to add
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {toolGroups.map((group) => (
            <Collapsible
              key={group.id}
              open={expandedGroups.has(group.id)}
              onOpenChange={() => toggleGroup(group.id)}
            >
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start p-2 h-auto hover:bg-galaxy-50 dark:hover:bg-galaxy-900"
                >
                  <div className="flex items-center gap-2 flex-1">
                    <div className={getCategoryColor(group.category)}>
                      {getIcon(group.icon)}
                    </div>
                    <span className="font-medium text-sm">{group.name}</span>
                  </div>
                  {expandedGroups.has(group.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="space-y-1 ml-2">
                {group.tools.map((tool) => (
                  <Card
                    key={tool.id}
                    className="p-2 cursor-pointer hover:shadow-sm transition-shadow duration-200 border-galaxy-200 dark:border-galaxy-800 hover:border-galaxy-300 dark:hover:border-galaxy-700"
                    onClick={() => onAddNode(tool.nodeType || tool.id, tool.name)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={getCategoryColor(group.category)}>
                        {getIcon(tool.icon)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{tool.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                          {tool.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-galaxy-200 dark:border-galaxy-800">
        <Button 
          className="w-full bg-galaxy-gradient hover:opacity-90 text-white"
          onClick={() => onAddNode("note", "New Note")}
        >
          <Plus className="h-4 w-4 mr-2" />
          Quick Note
        </Button>
      </div>
    </div>
  )
}
