import { MindMapNode } from "../types";

export interface NodePosition {
  x: number;
  y: number;
  side: "center" | "left" | "right";
  level: number;
}

export type LayoutMap = Record<string, NodePosition>;

interface LayoutNode {
  id: string;
  text: string;
  parentId: string | null;
  children: LayoutNode[];
  color?: string;
}

/**
 * Computes coordinates for each node in a bipolar mind map layout.
 * @param nodes List of all nodes
 * @param collapsedNodeIds Set of collapsed node IDs
 * @param nodeWidth Horizontal spacing factor
 * @param nodeHeight Vertical spacing factor
 */
export function computeMindMapLayout(
  nodes: MindMapNode[],
  collapsedNodeIds: Set<string>,
  nodeWidth: number = 240,
  nodeHeight: number = 80
): LayoutMap {
  const layoutMap: LayoutMap = {};
  if (nodes.length === 0) return layoutMap;

  // 1. Build tree structures
  const root = nodes.find((n) => n.parentId === null) || nodes[0];
  const nodeMap = new Map<string, MindMapNode>();
  const childrenMap = new Map<string, MindMapNode[]>();

  nodes.forEach((node) => {
    nodeMap.set(node.id, node);
    if (node.parentId) {
      const list = childrenMap.get(node.parentId) || [];
      list.push(node);
      childrenMap.set(node.parentId, list);
    }
  });

  // Helper to build recursive layout structure
  function buildTree(nodeId: string): LayoutNode {
    const node = nodeMap.get(nodeId)!;
    const rawChildren = childrenMap.get(nodeId) || [];
    const children = collapsedNodeIds.has(nodeId)
      ? []
      : rawChildren.map((c) => buildTree(c.id));
    return {
      id: node.id,
      text: node.text,
      parentId: node.parentId,
      children,
      color: node.color,
    };
  }

  const rootTree = buildTree(root.id);

  // 2. Split root's children into Left and Right sides
  const rootChildren = rootTree.children;
  const rightChildren: LayoutNode[] = [];
  const leftChildren: LayoutNode[] = [];

  rootChildren.forEach((child, index) => {
    // Alternate or split in half
    if (index % 2 === 0) {
      rightChildren.push(child);
    } else {
      leftChildren.push(child);
    }
  });

  // 3. Compute subtree weights (height required)
  // If collapsed or no children, weight = 1. Otherwise sum of children weights.
  const weights: Record<string, number> = {};
  function computeWeight(node: LayoutNode): number {
    if (node.children.length === 0) {
      weights[node.id] = 1;
      return 1;
    }
    const w = node.children.reduce((acc, child) => acc + computeWeight(child), 0);
    weights[node.id] = w;
    return w;
  }

  computeWeight(rootTree);

  // Position root at (0, 0)
  layoutMap[rootTree.id] = { x: 0, y: 0, side: "center", level: 0 };

  // Helper to layout a single side
  function layoutSide(
    node: LayoutNode,
    startY: number,
    side: "left" | "right",
    level: number
  ) {
    const direction = side === "right" ? 1 : -1;
    const x = direction * level * nodeWidth;
    const nodeWeight = weights[node.id] || 1;
    const centerY = startY + (nodeWeight * nodeHeight) / 2;

    layoutMap[node.id] = { x, y: centerY, side, level };

    let currentY = startY;
    node.children.forEach((child) => {
      const childWeight = weights[child.id] || 1;
      layoutSide(child, currentY, side, level + 1);
      currentY += childWeight * nodeHeight;
    });
  }

  // Layout Right side children
  const rightTotalWeight = rightChildren.reduce((acc, c) => acc + (weights[c.id] || 1), 0);
  let rightStartY = -(rightTotalWeight * nodeHeight) / 2;
  rightChildren.forEach((child) => {
    const childWeight = weights[child.id] || 1;
    layoutSide(child, rightStartY, "right", 1);
    rightStartY += childWeight * nodeHeight;
  });

  // Layout Left side children
  const leftTotalWeight = leftChildren.reduce((acc, c) => acc + (weights[c.id] || 1), 0);
  let leftStartY = -(leftTotalWeight * nodeHeight) / 2;
  leftChildren.forEach((child) => {
    const childWeight = weights[child.id] || 1;
    layoutSide(child, leftStartY, "left", 1);
    leftStartY += childWeight * nodeHeight;
  });

  return layoutMap;
}
