"use client"

import { useEffect, useState } from "react"
import {
  BookOpen,
  FileText,
  FolderOpen,
  Grid,
  LayoutGrid,
  Menu,
  Network,
  Plus,
  Search,
  Settings,
  Star,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { GalaxyCanvas } from "@/components/galaxy-canvas"
import { GalaxyExplorer } from "@/components/galaxy-explorer"
import { NotebookEditor } from "@/components/notebook-editor"
import { ToolPanel } from "@/components/tool-panel"
import { type GalaxyNode, type GalaxyWorkspace, galaxyBrainService } from "@/lib/galaxy-brain-service"

type ViewMode = "canvas" | "graph" | "list"

export function GalaxyBrain() {
  const [workspaces, setWorkspaces] = useState<GalaxyWorkspace[]>([])
  const [currentWorkspace, setCurrentWorkspace] = useState<GalaxyWorkspace | null>(null)
  const [selectedNode, setSelectedNode] = useState<GalaxyNode | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("canvas")

  // Initialize workspaces
  useEffect(() => {
    // Initialize with demo data if empty
    galaxyBrainService.initializeWithDemoData()

    // Load workspaces
    const workspaces = galaxyBrainService.getWorkspaces()
    setWorkspaces(workspaces)

    // Set current workspace to the first one
    if (workspaces.length > 0 && !currentWorkspace) {
      setCurrentWorkspace(workspaces[0])
    }

    // Load user preferences
    const preferences = galaxyBrainService.getUserPreferences()
    if (preferences.viewMode) {
      setViewMode(preferences.viewMode as ViewMode)
    }
  }, [])

  // Handle node selection
  const handleNodeSelect = (node: GalaxyNode | null) => {
    setSelectedNode(node)

    if (node) {
      // Track this interaction for personalization
      galaxyBrainService.trackNodeInteraction(node.id, "view")

      // Open editor for note type
      if (node.type === "note" || node.type === "document" || node.type === "code") {
        setIsEditorOpen(true)
      }
    }
  }

  // Handle node creation
  const handleAddNode = (type: string, label: string) => {
    if (!currentWorkspace) return

    // Create a new node
    const newNode = galaxyBrainService.createNode(
      type,
      label,
      "",
      type.includes("ai")
        ? "ai"
        : type.includes("document")
          ? "document"
          : type.includes("media")
            ? "media"
            : type.includes("speech")
              ? "speech"
              : "knowledge",
      currentWorkspace.rootFolderId,
      { x: Math.random() * 500, y: Math.random() * 500 },
      { width: 300, height: 200 },
    )

    // Select the new node
    handleNodeSelect(newNode)
  }

  // Handle node save
  const handleNodeSave = (node: GalaxyNode) => {
    setSelectedNode(node)
  }

  // Change view mode
  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode)

    // Save preference
    galaxyBrainService.updateUserPreferences({ viewMode: mode })
  }

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  return (
    <div className="flex h-screen bg-white dark:bg-gray-950">
      {/* Sidebar */}
      {isSidebarOpen && (
        <div className="w-64 flex flex-col bg-white dark:bg-gray-950 border-r border-galaxy-200 dark:border-galaxy-800">
          <div className="p-4 border-b border-galaxy-200 dark:border-galaxy-800 bg-gradient-to-r from-galaxy-500/10 to-nebula-500/10">
            <h1 className="font-semibold text-transparent bg-clip-text bg-galaxy-gradient">Galaxy Brain</h1>
          </div>

          {currentWorkspace && (
            <GalaxyExplorer
              workspaceId={currentWorkspace.id}
              onNodeSelect={handleNodeSelect}
              selectedNodeId={selectedNode?.id}
            />
          )}
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top toolbar */}
        <div className="h-12 border-b border-galaxy-200 dark:border-galaxy-800 flex items-center justify-between px-4 bg-white dark:bg-gray-950">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={toggleSidebar}>
              <Menu className="h-5 w-5" />
            </Button>

            <div className="ml-4 flex items-center gap-2">
              <Button
                variant={viewMode === "canvas" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => changeViewMode("canvas")}
                className="text-galaxy-700 dark:text-galaxy-300"
              >
                <LayoutGrid className="h-4 w-4 mr-2" />
                Canvas
              </Button>
              <Button
                variant={viewMode === "graph" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => changeViewMode("graph")}
                className="text-nebula-700 dark:text-nebula-300"
              >
                <Network className="h-4 w-4 mr-2" />
                Graph
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => changeViewMode("list")}
                className="text-galaxy-700 dark:text-galaxy-300"
              >
                <FileText className="h-4 w-4 mr-2" />
                List
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsSearchOpen(true)}>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button size="sm" className="bg-galaxy-gradient hover:opacity-90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              New Note
            </Button>
          </div>
        </div>

        {/* Main view */}
        <div className="flex-1 overflow-hidden bg-white dark:bg-gray-950">
          {viewMode === "canvas" && currentWorkspace && (
            <div className="flex h-full">
              <div className="flex-1 relative">
                <GalaxyCanvas
                  workspaceId={currentWorkspace.id}
                  onNodeSelect={handleNodeSelect}
                  selectedNodeId={selectedNode?.id}
                />
              </div>
              <div className="w-64 border-l border-galaxy-200 dark:border-galaxy-800">
                <ToolPanel onAddNode={handleAddNode} />
              </div>
            </div>
          )}

          {viewMode === "graph" && currentWorkspace && (
            <div className="flex h-full">
              <div className="flex-1">
                {/* Graph visualization would go here */}
                <div className="h-full flex items-center justify-center bg-stars">
                  <div className="text-center p-8 bg-white/10 backdrop-blur-md rounded-lg">
                    <Network className="h-16 w-16 mx-auto mb-4 text-galaxy-500" />
                    <h2 className="text-xl font-medium mb-2">Knowledge Graph View</h2>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md">
                      Visualize connections between your notes, documents, and AI workflows.
                    </p>
                  </div>
                </div>
              </div>
              <div className="w-64 border-l border-galaxy-200 dark:border-galaxy-800">
                <ToolPanel onAddNode={handleAddNode} />
              </div>
            </div>
          )}

          {viewMode === "list" && (
            <div className="p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center">
                <Star className="h-5 w-5 mr-2 text-galaxy-500" />
                Recent Notes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {galaxyBrainService
                  .getNodes()
                  .filter((node) => node.type !== "folder")
                  .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
                  .slice(0, 6)
                  .map((node) => (
                    <div
                      key={node.id}
                      className="border border-galaxy-200 dark:border-galaxy-800 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow duration-200 hover:border-galaxy-300 dark:hover:border-galaxy-700"
                      onClick={() => handleNodeSelect(node)}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {node.type === "note" ? (
                          <FileText className="h-4 w-4 text-galaxy-500" />
                        ) : node.type === "document" ? (
                          <BookOpen className="h-4 w-4 text-nebula-500" />
                        ) : node.type === "folder" ? (
                          <FolderOpen className="h-4 w-4 text-galaxy-500" />
                        ) : (
                          <Grid className="h-4 w-4 text-nebula-500" />
                        )}
                        <h3 className="font-medium">{node.title}</h3>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3">{node.content}</p>
                      {node.tags && node.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {node.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-1.5 py-0.5 bg-galaxy-100 dark:bg-galaxy-800 rounded text-xs">
                              {tag}
                            </span>
                          ))}
                          {node.tags.length > 3 && (
                            <span className="px-1.5 py-0.5 bg-galaxy-100 dark:bg-galaxy-800 rounded text-xs">
                              +{node.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>

              <h2 className="text-lg font-medium mt-8 mb-4 flex items-center">
                <Network className="h-5 w-5 mr-2 text-nebula-500" />
                AI Workflows
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentWorkspace &&
                  galaxyBrainService.getWorkspaceFlows(currentWorkspace.id).map((flow) => (
                    <div
                      key={flow.id}
                      className="border border-nebula-200 dark:border-nebula-800 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow duration-200 hover:border-nebula-300 dark:hover:border-nebula-700"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Network className="h-4 w-4 text-nebula-500" />
                        <h3 className="font-medium">{flow.name}</h3>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3">
                        {flow.description || "No description"}
                      </p>
                      <div className="mt-2 text-xs text-gray-400">
                        Last updated: {new Date(flow.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Note editor */}
      {isEditorOpen && selectedNode && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-4xl h-[80vh] overflow-hidden">
            <NotebookEditor node={selectedNode} onSave={handleNodeSave} onClose={() => setIsEditorOpen(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
