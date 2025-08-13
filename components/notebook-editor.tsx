"use client"

import { useState, useEffect } from "react"
import { Save, X, Bold, Italic, List, Link, Image, Hash } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { type GalaxyNode, galaxyBrainService } from "@/lib/galaxy-brain-service"

interface NotebookEditorProps {
  node: GalaxyNode
  onSave: (node: GalaxyNode) => void
  onClose: () => void
}

export function NotebookEditor({ node, onSave, onClose }: NotebookEditorProps) {
  const [title, setTitle] = useState(node.title)
  const [content, setContent] = useState(node.content)
  const [tags, setTags] = useState(node.tags?.join(", ") || "")
  const [isModified, setIsModified] = useState(false)

  useEffect(() => {
    setIsModified(
      title !== node.title || 
      content !== node.content || 
      tags !== (node.tags?.join(", ") || "")
    )
  }, [title, content, tags, node])

  const handleSave = () => {
    const updatedNode = galaxyBrainService.updateNode(node.id, {
      title,
      content,
      tags: tags.split(",").map(tag => tag.trim()).filter(Boolean)
    })

    if (updatedNode) {
      onSave(updatedNode)
      setIsModified(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 's') {
        e.preventDefault()
        handleSave()
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900" onKeyDown={handleKeyDown}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-galaxy-200 dark:border-galaxy-800 bg-gradient-to-r from-galaxy-50 to-nebula-50 dark:from-galaxy-950 dark:to-nebula-950">
        <div className="flex items-center gap-4 flex-1">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-semibold bg-transparent border-none shadow-none focus-visible:ring-0 px-0"
            placeholder="Untitled"
          />
          {isModified && (
            <span className="text-xs text-galaxy-500 bg-galaxy-100 dark:bg-galaxy-800 px-2 py-1 rounded">
              Modified
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={!isModified}
            className="bg-galaxy-gradient hover:opacity-90 text-white border-none"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-galaxy-200 dark:border-galaxy-800 bg-gray-50 dark:bg-gray-900">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Bold className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Italic className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <List className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Link className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Image className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Hash className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 p-6 overflow-auto">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing your thoughts..."
            className="min-h-[400px] resize-none border-none shadow-none focus-visible:ring-0 text-base leading-relaxed bg-transparent"
            style={{
              fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
              lineHeight: "1.7"
            }}
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-galaxy-200 dark:border-galaxy-800 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Add tags separated by commas"
                className="mt-1"
              />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Last updated: {node.updatedAt.toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
