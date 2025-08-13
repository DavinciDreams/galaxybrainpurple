"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { FileText, Image, Music, Video, File, Brain, Bot, Database, Mic, Speaker, Search, Plus, Trash2, Edit3 } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { type GalaxyNode, type GalaxyEdge, galaxyBrainService } from "@/lib/galaxy-brain-service"

interface GalaxyCanvasProps {
  workspaceId: string
  onNodeSelect: (node: GalaxyNode | null) => void
  selectedNodeId?: string
}

interface CanvasNode extends GalaxyNode {
  isDragging?: boolean
  dragOffset?: { x: number; y: number }
}

export function GalaxyCanvas({ workspaceId, onNodeSelect, selectedNodeId }: GalaxyCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [nodes, setNodes] = useState<CanvasNode[]>([])
  const [edges, setEdges] = useState<GalaxyEdge[]>([])
  const [draggedNode, setDraggedNode] = useState<string | null>(null)
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false)
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 })

  // Load nodes and edges
  useEffect(() => {
    const workspace = galaxyBrainService.getWorkspace(workspaceId)
    if (!workspace) return

    const allNodes = galaxyBrainService.getNodes()
    const workspaceNodes = allNodes.filter(node => 
      node.parentId === workspace.rootFolderId || 
      allNodes.some(parent => parent.id === node.parentId && parent.parentId === workspace.rootFolderId)
    )
    
    setNodes(workspaceNodes)
    setEdges(galaxyBrainService.getEdges())
  }, [workspaceId])

  // Get icon for node type
  const getNodeIcon = (node: GalaxyNode) => {
    switch (node.type) {
      case "note":
        return <FileText className="h-5 w-5" />
      case "document":
        return <FileText className="h-5 w-5" />
      case "image":
        return <Image className="h-5 w-5" />
      case "audio":
        return <Music className="h-5 w-5" />
      case "video":
        return <Video className="h-5 w-5" />
      case "aiNode":
        return <Bot className="h-5 w-5" />
      case "vectorDatabaseNode":
        return <Database className="h-5 w-5" />
      case "audioInputNode":
        return <Mic className="h-5 w-5" />
      case "textToSpeechNode":
        return <Speaker className="h-5 w-5" />
      case "embeddingNode":
        return <Search className="h-5 w-5" />
      case "knowledgeNode":
        return <Brain className="h-5 w-5" />
      default:
        return <File className="h-5 w-5" />
    }
  }

  // Get color for node category
  const getNodeColor = (node: GalaxyNode) => {
    switch (node.category) {
      case "ai":
        return "border-nebula-400 bg-nebula-50 dark:bg-nebula-950"
      case "document":
        return "border-galaxy-400 bg-galaxy-50 dark:bg-galaxy-950"
      case "media":
        return "border-purple-400 bg-purple-50 dark:bg-purple-950"
      case "speech":
        return "border-blue-400 bg-blue-50 dark:bg-blue-950"
      case "memory":
        return "border-indigo-400 bg-indigo-50 dark:bg-indigo-950"
      case "knowledge":
        return "border-galaxy-400 bg-galaxy-50 dark:bg-galaxy-950"
      default:
        return "border-gray-400 bg-gray-50 dark:bg-gray-950"
    }
  }

  // Handle node drag start
  const handleNodeDragStart = useCallback((e: React.MouseEvent, nodeId: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    const node = nodes.find(n => n.id === nodeId)
    if (!node || !node.position) return

    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const dragOffset = {
      x: e.clientX - rect.left - (node.position.x * scale + canvasOffset.x),
      y: e.clientY - rect.top - (node.position.y * scale + canvasOffset.y)
    }

    setDraggedNode(nodeId)
    setNodes(prev => prev.map(n => 
      n.id === nodeId 
        ? { ...n, isDragging: true, dragOffset }
        : n
    ))
  }, [nodes, scale, canvasOffset])

  // Handle mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggedNode) {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const node = nodes.find(n => n.id === draggedNode)
      if (!node?.dragOffset) return

      const newPosition = {
        x: (e.clientX - rect.left - canvasOffset.x - node.dragOffset.x) / scale,
        y: (e.clientY - rect.top - canvasOffset.y - node.dragOffset.y) / scale
      }

      setNodes(prev => prev.map(n => 
        n.id === draggedNode 
          ? { ...n, position: newPosition }
          : n
      ))
    } else if (isDraggingCanvas) {
      const deltaX = e.clientX - lastMousePos.x
      const deltaY = e.clientY - lastMousePos.y
      
      setCanvasOffset(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }))
      
      setLastMousePos({ x: e.clientX, y: e.clientY })
    }
  }, [draggedNode, isDraggingCanvas, lastMousePos, nodes, scale, canvasOffset])

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (draggedNode) {
      const node = nodes.find(n => n.id === draggedNode)
      if (node?.position) {
        // Update node position in storage
        galaxyBrainService.updateNode(draggedNode, { position: node.position })
      }
      
      setDraggedNode(null)
      setNodes(prev => prev.map(n => ({ ...n, isDragging: false, dragOffset: undefined })))
    }
    
    setIsDraggingCanvas(false)
  }, [draggedNode, nodes])

  // Handle canvas drag start
  const handleCanvasDragStart = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsDraggingCanvas(true)
      setLastMousePos({ x: e.clientX, y: e.clientY })
    }
  }, [])

  // Handle node click
  const handleNodeClick = useCallback((node: GalaxyNode) => {
    onNodeSelect(node)
  }, [onNodeSelect])

  // Handle file drop
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    
    const files = Array.from(e.dataTransfer.files)
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const dropPosition = {
      x: (e.clientX - rect.left - canvasOffset.x) / scale,
      y: (e.clientY - rect.top - canvasOffset.y) / scale
    }

    for (const file of files) {
      const node = await galaxyBrainService.createNodeFromDocument(file, workspaceId, dropPosition)
      if (node) {
        setNodes(prev => [...prev, node])
        // Offset subsequent files
        dropPosition.x += 50
        dropPosition.y += 50
      }
    }
  }, [workspaceId, canvasOffset, scale])

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  // Handle wheel for zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.max(0.1, Math.min(3, scale * delta))
    
    setScale(newScale)
  }, [scale])

  // Add event listeners
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.addEventListener('mousemove', handleMouseMove as any)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mouseleave', handleMouseUp)

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove as any)
      canvas.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('mouseleave', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  return (
    <div 
      ref={canvasRef}
      className="relative w-full h-full overflow-hidden bg-stars cursor-grab active:cursor-grabbing"
      onMouseDown={handleCanvasDragStart}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onWheel={handleWheel}
      style={{ cursor: isDraggingCanvas ? 'grabbing' : 'grab' }}
    >
      {/* Grid background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: `${20 * scale}px ${20 * scale}px`,
          transform: `translate(${canvasOffset.x % (20 * scale)}px, ${canvasOffset.y % (20 * scale)}px)`
        }}
      />

      {/* Edges */}
      <svg 
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px) scale(${scale})` }}
      >
        {edges.map(edge => {
          const sourceNode = nodes.find(n => n.id === edge.source)
          const targetNode = nodes.find(n => n.id === edge.target)
          
          if (!sourceNode?.position || !targetNode?.position) return null

          const sourceX = sourceNode.position.x + (sourceNode.size?.width || 200) / 2
          const sourceY = sourceNode.position.y + (sourceNode.size?.height || 100) / 2
          const targetX = targetNode.position.x + (targetNode.size?.width || 200) / 2
          const targetY = targetNode.position.y + (targetNode.size?.height || 100) / 2

          return (
            <line
              key={edge.id}
              x1={sourceX}
              y1={sourceY}
              x2={targetX}
              y2={targetY}
              stroke="rgba(99, 102, 241, 0.4)"
              strokeWidth="2"
              strokeDasharray="5,5"
            />
          )
        })}
      </svg>

      {/* Nodes */}
      {nodes.map(node => {
        if (!node.position) return null

        return (
          <Card
            key={node.id}
            className={`absolute cursor-pointer transition-all duration-200 hover:shadow-lg ${getNodeColor(node)} ${
              selectedNodeId === node.id ? 'ring-2 ring-galaxy-500 shadow-lg' : ''
            } ${node.isDragging ? 'shadow-xl scale-105' : ''}`}
            style={{
              left: node.position.x * scale + canvasOffset.x,
              top: node.position.y * scale + canvasOffset.y,
              width: (node.size?.width || 200) * scale,
              height: (node.size?.height || 100) * scale,
              transform: node.isDragging ? 'scale(1.05)' : 'scale(1)',
            }}
            onMouseDown={(e) => handleNodeDragStart(e, node.id)}
            onClick={() => handleNodeClick(node)}
          >
            <div className="p-3 h-full flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                {getNodeIcon(node)}
                <h3 className="font-medium text-sm truncate flex-1">{node.title}</h3>
              </div>
              
              <div className="flex-1 overflow-hidden">
                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3">
                  {node.content}
                </p>
              </div>

              {node.tags && node.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {node.tags.slice(0, 2).map(tag => (
                    <span 
                      key={tag}
                      className="px-1.5 py-0.5 bg-white/50 dark:bg-black/20 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                  {node.tags.length > 2 && (
                    <span className="px-1.5 py-0.5 bg-white/50 dark:bg-black/20 rounded text-xs">
                      +{node.tags.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>
          </Card>
        )
      })}

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <Button
          size="sm"
          variant="outline"
          className="bg-white/90 backdrop-blur-sm"
          onClick={() => setScale(prev => Math.min(3, prev * 1.2))}
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="bg-white/90 backdrop-blur-sm"
          onClick={() => setScale(prev => Math.max(0.1, prev / 1.2))}
        >
          <span className="text-lg font-bold">−</span>
        </Button>
        <div className="text-xs text-center bg-white/90 backdrop-blur-sm rounded px-2 py-1">
          {Math.round(scale * 100)}%
        </div>
      </div>

      {/* Drop zone indicator */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-galaxy-500/10 backdrop-blur-sm rounded-lg px-4 py-2 text-sm text-galaxy-700 dark:text-galaxy-300">
        Drop files anywhere to add them to your knowledge base
      </div>
    </div>
  )
}
