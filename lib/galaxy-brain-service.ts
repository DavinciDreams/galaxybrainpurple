import { safeLocalStorage } from "./browser-utils"
import { type Flow, flowService } from "./flow-service"
import type { KnowledgeNode, KnowledgeEdge, Workspace } from "./weaviate-service"

// Define types for our unified system
export type NodeCategory =
  | "document"
  | "canvas"
  | "ai"
  | "input"
  | "output"
  | "processing"
  | "memory"
  | "media"
  | "speech"
  | "knowledge"

export type GalaxyNode = KnowledgeNode & {
  category?: NodeCategory
  flowNodeId?: string // Reference to a flow node if this is part of a flow
  isExpanded?: boolean
  isSelected?: boolean
}

export type GalaxyEdge = KnowledgeEdge & {
  flowEdgeId?: string // Reference to a flow edge if this is part of a flow
}

export type GalaxyWorkspace = Workspace & {
  flows: string[] // IDs of flows in this workspace
  theme?: "galaxy" | "nebula" | "cosmic" | "default"
}

export type ToolGroup = {
  id: string
  name: string
  category: NodeCategory
  icon: string
  tools: Tool[]
}

export type Tool = {
  id: string
  name: string
  description: string
  icon: string
  nodeType?: string
  action?: () => void
}

// Galaxy Brain service for managing the unified system
export class GalaxyBrainService {
  private readonly NODES_STORAGE_KEY = "galaxyBrainNodes"
  private readonly EDGES_STORAGE_KEY = "galaxyBrainEdges"
  private readonly WORKSPACES_STORAGE_KEY = "galaxyBrainWorkspaces"
  private readonly USER_PREFERENCES_KEY = "galaxyBrainPreferences"

  // Get all nodes
  public getNodes(): GalaxyNode[] {
    const nodesJson = safeLocalStorage().getItem(this.NODES_STORAGE_KEY)
    if (!nodesJson) {
      return []
    }

    try {
      const nodes = JSON.parse(nodesJson)
      return nodes.map((node: any) => ({
        ...node,
        createdAt: new Date(node.createdAt),
        updatedAt: new Date(node.updatedAt),
      }))
    } catch (error) {
      console.error("Failed to parse nodes:", error)
      return []
    }
  }

  // Get all edges
  public getEdges(): GalaxyEdge[] {
    const edgesJson = safeLocalStorage().getItem(this.EDGES_STORAGE_KEY)
    if (!edgesJson) {
      return []
    }

    try {
      const edges = JSON.parse(edgesJson)
      return edges.map((edge: any) => ({
        ...edge,
        createdAt: new Date(edge.createdAt),
      }))
    } catch (error) {
      console.error("Failed to parse edges:", error)
      return []
    }
  }

  // Get all workspaces
  public getWorkspaces(): GalaxyWorkspace[] {
    const workspacesJson = safeLocalStorage().getItem(this.WORKSPACES_STORAGE_KEY)
    if (!workspacesJson) {
      return []
    }

    try {
      const workspaces = JSON.parse(workspacesJson)
      return workspaces.map((workspace: any) => ({
        ...workspace,
        createdAt: new Date(workspace.createdAt),
        updatedAt: new Date(workspace.updatedAt),
      }))
    } catch (error) {
      console.error("Failed to parse workspaces:", error)
      return []
    }
  }

  // Get a node by ID
  public getNode(id: string): GalaxyNode | null {
    const nodes = this.getNodes()
    return nodes.find((node) => node.id === id) || null
  }

  // Get edges connected to a node
  public getNodeEdges(nodeId: string): GalaxyEdge[] {
    const edges = this.getEdges()
    return edges.filter((edge) => edge.source === nodeId || edge.target === nodeId)
  }

  // Get a workspace by ID
  public getWorkspace(id: string): GalaxyWorkspace | null {
    const workspaces = this.getWorkspaces()
    return workspaces.find((workspace) => workspace.id === id) || null
  }

  // Create a new node
  public createNode(
    type: string,
    title: string,
    content = "",
    category?: NodeCategory,
    parentId?: string,
    position?: { x: number; y: number },
    size?: { width: number; height: number },
    tags: string[] = [],
    metadata: Record<string, any> = {},
  ): GalaxyNode {
    const nodes = this.getNodes()
    const now = new Date()

    const newNode: GalaxyNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type,
      title,
      content,
      category,
      tags,
      createdAt: now,
      updatedAt: now,
      position,
      size,
      parentId,
      metadata,
    }

    safeLocalStorage().setItem(this.NODES_STORAGE_KEY, JSON.stringify([...nodes, newNode]))
    return newNode
  }

  // Create a new edge
  public createEdge(
    source: string,
    target: string,
    label?: string,
    strength = 1,
    metadata: Record<string, any> = {},
  ): GalaxyEdge {
    const edges = this.getEdges()
    const now = new Date()

    const newEdge: GalaxyEdge = {
      id: `edge-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      source,
      target,
      label,
      strength,
      createdAt: now,
      metadata,
    }

    safeLocalStorage().setItem(this.EDGES_STORAGE_KEY, JSON.stringify([...edges, newEdge]))
    return newEdge
  }

  // Create a new workspace
  public createWorkspace(
    name: string,
    description?: string,
    theme: "galaxy" | "nebula" | "cosmic" | "default" = "galaxy",
  ): GalaxyWorkspace {
    const workspaces = this.getWorkspaces()
    const now = new Date()

    // Create root folder for the workspace
    const rootFolder = this.createNode("folder", name, "", "knowledge", undefined, undefined, undefined, [], {
      isRoot: true,
    })

    const newWorkspace: GalaxyWorkspace = {
      id: `workspace-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name,
      description,
      rootFolderId: rootFolder.id,
      flows: [],
      theme,
      createdAt: now,
      updatedAt: now,
    }

    safeLocalStorage().setItem(this.WORKSPACES_STORAGE_KEY, JSON.stringify([...workspaces, newWorkspace]))
    return newWorkspace
  }

  // Update a node
  public updateNode(id: string, updates: Partial<Omit<GalaxyNode, "id" | "createdAt">>): GalaxyNode | null {
    const nodes = this.getNodes()
    const index = nodes.findIndex((node) => node.id === id)

    if (index === -1) {
      return null
    }

    const updatedNode: GalaxyNode = {
      ...nodes[index],
      ...updates,
      updatedAt: new Date(),
    }

    nodes[index] = updatedNode
    safeLocalStorage().setItem(this.NODES_STORAGE_KEY, JSON.stringify(nodes))
    return updatedNode
  }

  // Update an edge
  public updateEdge(id: string, updates: Partial<Omit<GalaxyEdge, "id" | "createdAt">>): GalaxyEdge | null {
    const edges = this.getEdges()
    const index = edges.findIndex((edge) => edge.id === id)

    if (index === -1) {
      return null
    }

    const updatedEdge: GalaxyEdge = {
      ...edges[index],
      ...updates,
    }

    edges[index] = updatedEdge
    safeLocalStorage().setItem(this.EDGES_STORAGE_KEY, JSON.stringify(edges))
    return updatedEdge
  }

  // Update a workspace
  public updateWorkspace(
    id: string,
    updates: Partial<Omit<GalaxyWorkspace, "id" | "createdAt">>,
  ): GalaxyWorkspace | null {
    const workspaces = this.getWorkspaces()
    const index = workspaces.findIndex((workspace) => workspace.id === id)

    if (index === -1) {
      return null
    }

    const updatedWorkspace: GalaxyWorkspace = {
      ...workspaces[index],
      ...updates,
      updatedAt: new Date(),
    }

    workspaces[index] = updatedWorkspace
    safeLocalStorage().setItem(this.WORKSPACES_STORAGE_KEY, JSON.stringify(workspaces))
    return updatedWorkspace
  }

  // Delete a node
  public deleteNode(id: string): boolean {
    const nodes = this.getNodes()
    const filteredNodes = nodes.filter((node) => node.id !== id)

    if (filteredNodes.length === nodes.length) {
      return false
    }

    // Also delete any edges connected to this node
    const edges = this.getEdges()
    const filteredEdges = edges.filter((edge) => edge.source !== id && edge.target !== id)

    safeLocalStorage().setItem(this.NODES_STORAGE_KEY, JSON.stringify(filteredNodes))
    safeLocalStorage().setItem(this.EDGES_STORAGE_KEY, JSON.stringify(filteredEdges))
    return true
  }

  // Delete an edge
  public deleteEdge(id: string): boolean {
    const edges = this.getEdges()
    const filteredEdges = edges.filter((edge) => edge.id !== id)

    if (filteredEdges.length === edges.length) {
      return false
    }

    safeLocalStorage().setItem(this.EDGES_STORAGE_KEY, JSON.stringify(filteredEdges))
    return true
  }

  // Delete a workspace
  public deleteWorkspace(id: string): boolean {
    const workspaces = this.getWorkspaces()
    const workspace = workspaces.find((w) => w.id === id)

    if (!workspace) {
      return false
    }

    // Delete the root folder and all its contents
    this.deleteFolder(workspace.rootFolderId)

    // Delete all flows in this workspace
    workspace.flows.forEach((flowId) => {
      flowService.deleteFlow(flowId)
    })

    const filteredWorkspaces = workspaces.filter((w) => w.id !== id)
    safeLocalStorage().setItem(this.WORKSPACES_STORAGE_KEY, JSON.stringify(filteredWorkspaces))
    return true
  }

  // Delete a folder and all its contents recursively
  public deleteFolder(folderId: string): boolean {
    const nodes = this.getNodes()

    // Find all nodes that have this folder as parent
    const childNodes = nodes.filter((node) => node.parentId === folderId)

    // Recursively delete all child folders
    childNodes.forEach((node) => {
      if (node.type === "folder") {
        this.deleteFolder(node.id)
      } else {
        this.deleteNode(node.id)
      }
    })

    // Delete the folder itself
    return this.deleteNode(folderId)
  }

  // Add a flow to a workspace
  public addFlowToWorkspace(workspaceId: string, flowId: string): GalaxyWorkspace | null {
    const workspace = this.getWorkspace(workspaceId)
    if (!workspace) return null

    // Check if flow already exists in workspace
    if (workspace.flows.includes(flowId)) return workspace

    const updatedWorkspace = this.updateWorkspace(workspaceId, {
      flows: [...workspace.flows, flowId],
    })

    return updatedWorkspace
  }

  // Remove a flow from a workspace
  public removeFlowFromWorkspace(workspaceId: string, flowId: string): GalaxyWorkspace | null {
    const workspace = this.getWorkspace(workspaceId)
    if (!workspace) return null

    const updatedWorkspace = this.updateWorkspace(workspaceId, {
      flows: workspace.flows.filter((id) => id !== flowId),
    })

    return updatedWorkspace
  }

  // Get all flows in a workspace
  public getWorkspaceFlows(workspaceId: string): Flow[] {
    const workspace = this.getWorkspace(workspaceId)
    if (!workspace) return []

    return workspace.flows.map((flowId) => flowService.getFlow(flowId)).filter((flow): flow is Flow => flow !== null)
  }

  // Create a node from a flow node
  public createNodeFromFlowNode(flowNode: any, workspaceId: string): GalaxyNode | null {
    const workspace = this.getWorkspace(workspaceId)
    if (!workspace) return null

    // Determine category based on node type
    let category: NodeCategory = "processing"
    if (flowNode.type.includes("ai")) category = "ai"
    else if (flowNode.type.includes("input") || flowNode.type.includes("prompt")) category = "input"
    else if (flowNode.type.includes("output")) category = "output"
    else if (flowNode.type.includes("memory") || flowNode.type.includes("knowledge")) category = "memory"
    else if (flowNode.type.includes("media") || flowNode.type.includes("image")) category = "media"
    else if (flowNode.type.includes("speech") || flowNode.type.includes("audio")) category = "speech"
    else if (flowNode.type.includes("document")) category = "document"
    else if (flowNode.type.includes("canvas")) category = "canvas"

    const newNode = this.createNode(
      flowNode.type,
      flowNode.data.label,
      JSON.stringify(flowNode.data),
      category,
      workspace.rootFolderId,
      flowNode.position,
      { width: 200, height: 100 },
      [flowNode.type],
      { flowNodeId: flowNode.id },
    )

    return newNode
  }

  // Create a knowledge node from a document
  public createNodeFromDocument(
    file: File,
    workspaceId: string,
    position?: { x: number; y: number },
  ): Promise<GalaxyNode | null> {
    return new Promise((resolve) => {
      const workspace = this.getWorkspace(workspaceId)
      if (!workspace) {
        resolve(null)
        return
      }

      // Determine file type and category
      let type = "document"
      let category: NodeCategory = "document"

      if (file.type.startsWith("image/")) {
        type = "image"
        category = "media"
      } else if (file.type.startsWith("audio/")) {
        type = "audio"
        category = "speech"
      } else if (file.type.startsWith("video/")) {
        type = "video"
        category = "media"
      } else if (file.type === "application/pdf") {
        type = "pdf"
        category = "document"
      } else if (file.type.includes("spreadsheet") || file.name.endsWith(".csv") || file.name.endsWith(".xlsx")) {
        type = "spreadsheet"
        category = "document"
      }

      // Read file content
      const reader = new FileReader()

      reader.onload = (e) => {
        const content = (e.target?.result as string) || ""

        const newNode = this.createNode(
          type,
          file.name,
          content,
          category,
          workspace.rootFolderId,
          position || { x: Math.random() * 500, y: Math.random() * 500 },
          { width: 300, height: 200 },
          [type, file.type],
          {
            fileType: file.type,
            fileSize: file.size,
            fileName: file.name,
            lastModified: new Date(file.lastModified),
          },
        )

        resolve(newNode)
      }

      reader.onerror = () => {
        resolve(null)
      }

      if (type === "image" || type === "audio" || type === "video") {
        reader.readAsDataURL(file)
      } else {
        reader.readAsText(file)
      }
    })
  }

  // Get tool groups based on category
  public getToolGroups(category?: NodeCategory): ToolGroup[] {
    // Define all tool groups
    const allToolGroups: ToolGroup[] = [
      {
        id: "document",
        name: "Document Tools",
        category: "document",
        icon: "FileText",
        tools: [
          {
            id: "text-editor",
            name: "Text Editor",
            description: "Create and edit text documents",
            icon: "FileText",
            nodeType: "textEditorNode",
          },
          {
            id: "markdown-editor",
            name: "Markdown Editor",
            description: "Create and edit markdown documents",
            icon: "FileCode",
            nodeType: "markdownEditorNode",
          },
          {
            id: "pdf-viewer",
            name: "PDF Viewer",
            description: "View and annotate PDF documents",
            icon: "FileType",
            nodeType: "pdfViewerNode",
          },
          {
            id: "document-parser",
            name: "Document Parser",
            description: "Extract text and structure from documents",
            icon: "FileSearch",
            nodeType: "documentParserNode",
          },
        ],
      },
      {
        id: "canvas",
        name: "Canvas Tools",
        category: "canvas",
        icon: "Pencil",
        tools: [
          {
            id: "drawing-tool",
            name: "Drawing Tool",
            description: "Create freehand drawings",
            icon: "Pencil",
            nodeType: "drawingToolNode",
          },
          {
            id: "shape-tool",
            name: "Shape Tool",
            description: "Create geometric shapes",
            icon: "Square",
            nodeType: "shapeToolNode",
          },
          {
            id: "mind-map",
            name: "Mind Map",
            description: "Create mind maps and concept diagrams",
            icon: "Network",
            nodeType: "mindMapNode",
          },
        ],
      },
      {
        id: "ai",
        name: "AI Tools",
        category: "ai",
        icon: "Bot",
        tools: [
          {
            id: "ai-model",
            name: "AI Model",
            description: "Use AI models for text generation",
            icon: "Bot",
            nodeType: "aiNode",
          },
          {
            id: "prompt-template",
            name: "Prompt Template",
            description: "Create and manage prompt templates",
            icon: "MessageSquare",
            nodeType: "promptNode",
          },
          {
            id: "chain",
            name: "Chain",
            description: "Create chains of AI operations",
            icon: "Workflow",
            nodeType: "chainNode",
          },
        ],
      },
      {
        id: "input",
        name: "Input Tools",
        category: "input",
        icon: "Input",
        tools: [
          {
            id: "text-input",
            name: "Text Input",
            description: "Capture text input",
            icon: "Type",
            nodeType: "textInputNode",
          },
          {
            id: "file-upload",
            name: "File Upload",
            description: "Upload files",
            icon: "Upload",
            nodeType: "fileUploadNode",
          },
          {
            id: "form-builder",
            name: "Form Builder",
            description: "Create input forms",
            icon: "FormInput",
            nodeType: "formBuilderNode",
          },
        ],
      },
      {
        id: "output",
        name: "Output Tools",
        category: "output",
        icon: "Output",
        tools: [
          {
            id: "visualization",
            name: "Visualization",
            description: "Create data visualizations",
            icon: "BarChart",
            nodeType: "visualizationNode",
          },
          {
            id: "export",
            name: "Export",
            description: "Export data to various formats",
            icon: "Download",
            nodeType: "exportNode",
          },
          {
            id: "presentation",
            name: "Presentation",
            description: "Create presentations",
            icon: "Presentation",
            nodeType: "presentationNode",
          },
        ],
      },
      {
        id: "processing",
        name: "Processing Tools",
        category: "processing",
        icon: "Cog",
        tools: [
          {
            id: "data-transform",
            name: "Data Transform",
            description: "Transform and process data",
            icon: "RefreshCw",
            nodeType: "dataTransformNode",
          },
          {
            id: "filter",
            name: "Filter",
            description: "Filter data based on criteria",
            icon: "Filter",
            nodeType: "filterNode",
          },
          {
            id: "aggregation",
            name: "Aggregation",
            description: "Aggregate and summarize data",
            icon: "Layers",
            nodeType: "aggregationNode",
          },
        ],
      },
      {
        id: "memory",
        name: "Memory Tools",
        category: "memory",
        icon: "Database",
        tools: [
          {
            id: "vector-database",
            name: "Vector Database",
            description: "Store and query vector embeddings",
            icon: "Database",
            nodeType: "vectorDatabaseNode",
          },
          {
            id: "embedding",
            name: "Embedding",
            description: "Create vector embeddings",
            icon: "Search",
            nodeType: "embeddingNode",
          },
          {
            id: "knowledge-base",
            name: "Knowledge Base",
            description: "Manage knowledge bases",
            icon: "BookOpen",
            nodeType: "knowledgeNode",
          },
        ],
      },
      {
        id: "media",
        name: "Media Tools",
        category: "media",
        icon: "Image",
        tools: [
          {
            id: "image-editor",
            name: "Image Editor",
            description: "Edit and manipulate images",
            icon: "Image",
            nodeType: "imageEditorNode",
          },
          {
            id: "media-player",
            name: "Media Player",
            description: "Play audio and video files",
            icon: "Play",
            nodeType: "mediaPlayerNode",
          },
          {
            id: "media-processor",
            name: "Media Processor",
            description: "Process media files",
            icon: "Film",
            nodeType: "mediaProcessorNode",
          },
        ],
      },
      {
        id: "speech",
        name: "Speech Tools",
        category: "speech",
        icon: "Mic",
        tools: [
          {
            id: "audio-input",
            name: "Audio Input",
            description: "Capture audio input",
            icon: "Mic",
            nodeType: "audioInputNode",
          },
          {
            id: "transcription",
            name: "Transcription",
            description: "Transcribe speech to text",
            icon: "Headphones",
            nodeType: "transcriptionNode",
          },
          {
            id: "text-to-speech",
            name: "Text to Speech",
            description: "Convert text to speech",
            icon: "Speaker",
            nodeType: "textToSpeechNode",
          },
        ],
      },
      {
        id: "knowledge",
        name: "Knowledge Tools",
        category: "knowledge",
        icon: "Brain",
        tools: [
          {
            id: "note",
            name: "Note",
            description: "Create and manage notes",
            icon: "StickyNote",
            nodeType: "noteNode",
          },
          {
            id: "concept-map",
            name: "Concept Map",
            description: "Create concept maps",
            icon: "GitBranch",
            nodeType: "conceptMapNode",
          },
          {
            id: "bibliography",
            name: "Bibliography",
            description: "Manage citations and references",
            icon: "BookMarked",
            nodeType: "bibliographyNode",
          },
        ],
      },
    ]

    // If no category specified, return all tool groups
    if (!category) {
      return allToolGroups
    }

    // Return tool groups for the specified category
    return allToolGroups.filter((group) => group.category === category)
  }

  // Get user preferences
  public getUserPreferences(): Record<string, any> {
    const preferencesJson = safeLocalStorage().getItem(this.USER_PREFERENCES_KEY)
    if (!preferencesJson) {
      return {}
    }

    try {
      return JSON.parse(preferencesJson)
    } catch (error) {
      console.error("Failed to parse user preferences:", error)
      return {}
    }
  }

  // Update user preferences
  public updateUserPreferences(updates: Record<string, any>): void {
    const currentPreferences = this.getUserPreferences()
    const updatedPreferences = { ...currentPreferences, ...updates }
    safeLocalStorage().setItem(this.USER_PREFERENCES_KEY, JSON.stringify(updatedPreferences))
  }

  // Track node interaction for personalization
  public trackNodeInteraction(nodeId: string, action: string): void {
    const preferences = this.getUserPreferences()
    const interactions = preferences.interactions || {}

    if (!interactions[nodeId]) {
      interactions[nodeId] = []
    }

    interactions[nodeId].push({
      action,
      timestamp: new Date().toISOString()
    })

    // Keep only the last 10 interactions per node
    if (interactions[nodeId].length > 10) {
      interactions[nodeId] = interactions[nodeId].slice(-10)
    }

    this.updateUserPreferences({ interactions })
  }

  // Initialize with demo data if empty
  public initializeWithDemoData(): void {
    const nodes = this.getNodes()
    const workspaces = this.getWorkspaces()

    if (nodes.length === 0 && workspaces.length === 0) {
      // Create a demo workspace
      const workspace = this.createWorkspace(
        "Galaxy Brain",
        "Your unified knowledge hub for research, writing, and AI workflows",
        "galaxy",
      )

      // Create some folders
      const researchFolder = this.createNode("folder", "Research", "", "knowledge", workspace.rootFolderId)
      const projectsFolder = this.createNode("folder", "Projects", "", "knowledge", workspace.rootFolderId)
      const aiFlowsFolder = this.createNode("folder", "AI Flows", "", "knowledge", workspace.rootFolderId)

      // Create some notes
      const note1 = this.createNode(
        "note",
        "Knowledge Graphs Introduction",
        "Knowledge graphs are a powerful way to represent and connect information. They consist of nodes (entities) and edges (relationships).",
        "knowledge",
        researchFolder.id,
        { x: 100, y: 100 },
        { width: 300, height: 200 },
        ["knowledge-graph", "research"],
      )

      const note2 = this.createNode(
        "note",
        "Project Ideas",
        "1. Build a personal knowledge management system\n2. Create a recommendation engine\n3. Develop a note-taking app with graph visualization",
        "knowledge",
        projectsFolder.id,
        { x: 500, y: 200 },
        { width: 300, height: 200 },
        ["projects", "ideas"],
      )

      const note3 = this.createNode(
        "note",
        "AI Workflow Design",
        "- Document ingestion\n- Text extraction\n- Embedding generation\n- Vector storage\n- Query processing\n- Response generation",
        "ai",
        aiFlowsFolder.id,
        { x: 300, y: 400 },
        { width: 300, height: 200 },
        ["ai", "workflow", "design"],
      )

      // Create some connections
      this.createEdge(note1.id, note2.id, "inspires", 0.8)
      this.createEdge(note2.id, note3.id, "implements", 0.6)
      this.createEdge(note1.id, note3.id, "related", 0.4)

      // Create a demo flow
      const flow = flowService.createFlow(
        "Document Processing Flow",
        "A flow for processing documents with AI",
        [
          {
            id: "1",
            type: "documentParserNode",
            position: { x: 100, y: 100 },
            data: { label: "Document Parser" },
          },
          {
            id: "2",
            type: "embeddingNode",
            position: { x: 400, y: 100 },
            data: { label: "Embedding" },
          },
          {
            id: "3",
            type: "vectorDatabaseNode",
            position: { x: 700, y: 100 },
            data: { label: "Vector Database" },
          },
          {
            id: "4",
            type: "aiNode",
            position: { x: 400, y: 300 },
            data: { label: "GPT-4", model: "gpt-4" },
          },
          {
            id: "5",
            type: "outputNode",
            position: { x: 700, y: 300 },
            data: { label: "Output" },
          },
        ],
        [
          { id: "e1-2", source: "1", target: "2", animated: true },
          { id: "e2-3", source: "2", target: "3", animated: true },
          { id: "e3-4", source: "3", target: "4", animated: true },
          { id: "e4-5", source: "4", target: "5", animated: true },
        ],
      )

      // Add flow to workspace
      this.addFlowToWorkspace(workspace.id, flow.id)

      // Create nodes from flow nodes
      flow.nodes.forEach((flowNode) => {
        this.createNodeFromFlowNode(flowNode, workspace.id)
      })
    }
  }
}

// Export a singleton instance
export const galaxyBrainService = new GalaxyBrainService()
