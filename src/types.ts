export interface MindMapNode {
  id: string;
  parentId: string | null;
  text: string;
  notes?: string;
  color?: string;
  isCollapsed?: boolean; // client-side state for collapse/expand
}

export interface MindMap {
  id: string;
  title: string;
  description: string;
  nodes: MindMapNode[];
  createdAt: string;
}
