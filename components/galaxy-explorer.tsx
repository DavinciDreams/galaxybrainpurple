"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen, Plus, Search, MoreHorizontal, Edit, Trash2, Bot, Database, Image, Music, Video, Brain } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type GalaxyNode, galaxyBrainService } from "@/lib/galaxy-brain-service"

interface GalaxyExplorerProps {
  workspaceId: string
  onNodeSelect: (node: GalaxyNode | null) => void
  selectedNodeId?: string
}

interface TreeNode extends GalaxyNode {
  children: TreeNode[]
  isExpanded?: boolean
}

export function GalaxyExplorer({ workspaceId, onNodeSelect, selectedNodeId }: GalaxyExplorerProps) {
  const [treeData, setTreeData] = useState<TreeNode[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())

  // Load and organize nodes into tree structure
  useEffect(() => {
    const workspace = galaxyBrainService.getWorkspace(workspaceId)
    if (!workspace) return

    const allNodes = galaxyBrainService.getNodes()
    const workspaceNodes = allNodes.filter(node => 
      node.parentId === workspace.rootFolderId || 
      allNodes.some(parent => parent.id === node.parentId)
    )

    // Build tree structure
    const nodeMap = new Map<string, TreeNode>()
    const rootNodes: TreeNode[] = []

    // Initialize all nodes
    workspaceNodes.forEach(node => {
      nodeMap.set(node.id, { ...node, children: [] })
    })

    // Build parent-child relationships
    workspaceNodes.forEach(node => {
      const treeNode = nodeMap.get(node.id)!
      
      if (node.parentId === workspace.rootFolderId) {
        rootNodes.push(treeNode)
      } else if (node.parentId) {
        const parent = nodeMap.get(node.parentId)
        if (parent) {
          parent.children.push(treeNode)
        }
      }
    })

    // Sort nodes: folders first, then by name
    const sortNodes = (nodes: TreeNode[]) => {
      return nodes.sort((a, b) => {
        if (a.type === "folder" && b.type !== "folder") return -1
        if (a.type !== "folder" && b.type === "folder") return 1
        return a.title.localeCompare(b.title)
      })
    }

    const sortTree = (nodes: TreeNode[]): TreeNode[] => {
      return sortNodes(nodes).map(node => ({
        ...node,
        children: sortTree(node.children)
      }))
    }

    setTreeData(sortTree(rootNodes))
  }, [workspaceId])

  // Get icon for node type
  const getNodeIcon = (node: TreeNode, isExpanded = false) => {
    if (node.type === "folder") {
      return isExpanded ? (
        <FolderOpen className="h-4 w-4 text-galaxy-500" />
      ) : (
        <Folder className="h-4 w-4 text-galaxy-500" />
      )
    }

    switch (node.type) {
      case "note":
        return <FileText className="h-4 w-4 text-galaxy-600" />
      case "document":
        return <FileText className="h-4 w-4 text-blue-600" />
      case "image":
        return <Image className="h-4 w-4 text-purple-600" />
      case "audio":
        return <Music className="h-4 w-4 text-green-600" />
      case "video":
        return <Video className="h-4 w-4 text-red-600" />
      case "aiNode":
        return <Bot className="h-4 w-4 text-nebula-600" />
      case "vectorDatabaseNode":
        return <Database className="h-4 w-4 text-indigo-600" />
      case "knowledgeNode":
        return <Brain className="h-4 w-4 text-galaxy-600" />
      default:
        return <FileText className="h-4 w-4 text-gray-600" />
    }
  }

  // Toggle node expansion
  const toggleExpanded = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId)
    } else {
      newExpanded.add(nodeId)
    }
    setExpandedNodes(newExpanded)
  }

  // Handle node click
  const handleNodeClick = (node: TreeNode) => {
    if (node.type === "folder") {
      toggleExpanded(node.id)
    } else {
      onNodeSelect(node)
    }
  }

  // Create new folder
  const createFolder = (parentId?: string) => {
    const workspace = galaxyBrainService.getWorkspace(workspaceId)
    if (!workspace) return

    const newFolder = galaxyBrainService.createNode(
      "folder",
      "New Folder",
      "",
      "knowledge",
      parentId || workspace.rootFolderId
    )

    // Refresh tree data
    const event = new CustomEvent('refreshExplorer')
    window.dispatchEvent(event)
  }

  // Create new note
  const createNote = (parentId?: string) => {
    const workspace = galaxyBrainService.getWorkspace(workspaceId)
    if (!workspace) return

    const newNote = galaxyBrainService.createNode(
      "note",
      "New Note",
      "",
      "knowledge",
      parentId || workspace.rootFolderId
    )

    onNodeSelect(newNote)
  }

  // Delete node
  const deleteNode = (nodeId: string) => {
    galaxyBrainService.deleteNode(nodeId)
    
    // Refresh tree data
    const event = new CustomEvent('refreshExplorer')
    window.dispatchEvent(event)
  }

  // Filter nodes based on search
  const filterNodes = (nodes: TreeNode[], query: string): TreeNode[] => {
    if (!query) return nodes

    return nodes.reduce((filtered: TreeNode[], node) => {
      const matchesQuery = node.title.toLowerCase().includes(query.toLowerCase()) ||
                          node.content.toLowerCase().includes(query.toLowerCase())
      
      const filteredChildren = filterNodes(node.children, query)
      
      if (matchesQuery || filteredChildren.length > 0) {
        filtered.push({
          ...node,
          children: filteredChildren
        })
      }
      
      return filtered
    }, [])
  }

  // Render tree node
  const renderTreeNode = (node: TreeNode, depth = 0) => {
    const isExpanded = expandedNodes.has(node.id)
    const isSelected = selectedNodeId === node.id
    const hasChildren = node.children.length > 0

    return (
      <div key={node.id}>
        <div
          className={`flex items-center gap-1 py-1 px-2 rounded cursor-pointer hover:bg-galaxy-50 dark:hover:bg-galaxy-900 group ${
            isSelected ? 'bg-galaxy-100 dark:bg-galaxy-800' : ''
          }`}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => handleNodeClick(node)}
        >
          {hasChildren ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 hover:bg-transparent"
              onClick={(e) => {
                e.stopPropagation()
                toggleExpanded(node.id)
              }}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          ) : (
            <div className="w-4" />
          )}

          {getNodeIcon(node, isExpanded)}
          
          <span className="flex-1 text-sm truncate">{node.title}</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => createNote(node.id)}>
                <FileText className="h-4 w-4 mr-2" />
                New Note
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => createFolder(node.id)}>
                <Folder className="h-4 w-4 mr-2" />
                New Folder
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => deleteNode(node.id)}
                className="text-red-600 dark:text-red-400"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isExpanded && hasChildren && (
          <div>
            {node.children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  const filteredNodes = filterNodes(treeData, searchQuery)

  return (
    <div className="h-full flex flex-col">
      {/* Search */}
      <div className="p-3 border-b border-galaxy-200 dark:border-galaxy-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            className="pl-9 h-8"
          />
        </div>
      </div>

      {/* Tree */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {filteredNodes.map(node => renderTreeNode(node))}
        </div>
      </ScrollArea>

      {/* Actions */}
      <div className="p-3 border-t border-galaxy-200 dark:border-galaxy-800">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => createNote()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Note
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => createFolder()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Folder
          </Button>
        </div>
      </div>
    </div>
  )
}
