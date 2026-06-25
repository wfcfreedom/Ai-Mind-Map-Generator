import React, { useState, useRef, useEffect, MouseEvent, WheelEvent } from "react";
import { Search, ZoomIn, ZoomOut, Maximize, RefreshCw, Eye, EyeOff, Edit3, HelpCircle } from "lucide-react";
import { MindMapNode } from "../types";
import { NodePosition, computeMindMapLayout } from "../utils/layout";
import { motion } from "motion/react";

interface MindMapCanvasProps {
  nodes: MindMapNode[];
  onSelectNode: (nodeId: string) => void;
  selectedNodeId: string | null;
  collapsedNodeIds: Set<string>;
  onToggleCollapse: (nodeId: string) => void;
}

export default function MindMapCanvas({
  nodes,
  onSelectNode,
  selectedNodeId,
  collapsedNodeIds,
  onToggleCollapse,
}: MindMapCanvasProps) {
  const [transform, setTransform] = useState({ x: 0, y: 0, zoom: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set());

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Dimensions of a typical node
  const nodeWidth = 200;
  const nodeHeight = 64;

  // Compute Layout
  const layout = computeMindMapLayout(nodes, collapsedNodeIds, 260, 100);

  // Center the mind map on initial render or node change
  const handleCenter = () => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    // Center of container
    setTransform({
      x: width / 2,
      y: height / 2,
      zoom: 1,
    });
  };

  useEffect(() => {
    handleCenter();
  }, [nodes]); // Recenter when a new mind map is loaded

  // Pan interaction
  const handleMouseDown = (e: MouseEvent<SVGSVGElement>) => {
    // Only drag on left click and on background (not nodes/buttons)
    const target = e.target as SVGElement;
    if (target.closest(".node-element") || target.closest(".control-btn")) return;

    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    setTransform((prev) => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Zoom on wheel
  const handleWheel = (e: WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const zoomFactor = 1.1;
    const nextZoom = e.deltaY < 0 ? transform.zoom * zoomFactor : transform.zoom / zoomFactor;

    // Bound zoom between 0.2x and 4x
    const boundedZoom = Math.max(0.2, Math.min(4, nextZoom));

    // Zoom centered on mouse pointer or center if not over SVG
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate new translation to zoom towards mouse position
    setTransform((prev) => {
      const dx = mouseX - prev.x;
      const dy = mouseY - prev.y;
      return {
        zoom: boundedZoom,
        x: mouseX - dx * (boundedZoom / prev.zoom),
        y: mouseY - dy * (boundedZoom / prev.zoom),
      };
    });
  };

  // Zoom buttons
  const handleZoomIn = () => {
    setTransform((prev) => ({ ...prev, zoom: Math.min(4, prev.zoom * 1.2) }));
  };

  const handleZoomOut = () => {
    setTransform((prev) => ({ ...prev, zoom: Math.max(0.2, prev.zoom / 1.2) }));
  };

  // Search filter
  useEffect(() => {
    if (!searchQuery.trim()) {
      setHighlightedNodes(new Set());
      return;
    }
    const query = searchQuery.toLowerCase();
    const matches = nodes
      .filter((n) => n.text.toLowerCase().includes(query) || (n.notes && n.notes.toLowerCase().includes(query)))
      .map((n) => n.id);
    setHighlightedNodes(new Set(matches));
  }, [searchQuery, nodes]);

  // Generate organic Bezier connections
  const renderConnections = () => {
    const paths: React.ReactNode[] = [];

    Object.entries(layout).forEach(([childId, childPos]) => {
      const childNode = nodes.find((n) => n.id === childId);
      if (!childNode || !childNode.parentId) return;

      const parentPos = layout[childNode.parentId];
      if (!parentPos) return; // Parent might be collapsed

      const startX = parentPos.x;
      const startY = parentPos.y;
      const endX = childPos.x;
      const endY = childPos.y;

      // Beautiful cubic Bezier pathway curves
      const controlX1 = startX + (endX - startX) * 0.45;
      const controlX2 = startX + (endX - startX) * 0.55;

      const pathData = `M ${startX} ${startY} C ${controlX1} ${startY}, ${controlX2} ${endY}, ${endX} ${endY}`;

      // Line color based on branch or node levels
      const strokeColor = childNode.color || "#94a3b8";
      const strokeWidth = childPos.level === 1 ? 4 : childPos.level === 2 ? 2.5 : 1.5;

      paths.push(
        <path
          key={`link-${childId}`}
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeOpacity={selectedNodeId === childId || selectedNodeId === childNode.parentId ? 0.9 : 0.55}
          className="transition-all duration-300"
        />
      );
    });

    return paths;
  };

  const rootNode = nodes.find((n) => n.parentId === null) || nodes[0];

  return (
    <div
      ref={containerRef}
      id="mind-map-canvas-container"
      className="relative w-full h-full bg-slate-50 overflow-hidden flex flex-col rounded-2xl border border-slate-100 select-none"
    >
      {/* Search & Tool HUD */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-col md:flex-row gap-2 pointer-events-none">
        <div className="flex-1 max-w-sm pointer-events-auto bg-white/90 backdrop-blur-md shadow-lg rounded-xl border border-slate-200/50 flex items-center px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="搜索节点或备注..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm bg-transparent outline-none text-slate-700"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-slate-400 hover:text-slate-600 font-medium px-1.5 py-0.5 rounded-md hover:bg-slate-100"
            >
              清除
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 self-end md:self-auto pointer-events-auto">
          {/* Legend indicator */}
          <div className="hidden lg:flex items-center gap-4 bg-white/90 backdrop-blur-md px-3 py-2 shadow-lg rounded-xl border border-slate-200/50 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span>
              中心主题
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              一级分支
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span>
              叶子节点
            </span>
          </div>
        </div>
      </div>

      {/* Floating Canvas Action Bar */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2 pointer-events-auto bg-white/90 backdrop-blur-md shadow-xl rounded-xl p-1.5 border border-slate-200/80">
        <button
          onClick={handleZoomIn}
          title="放大"
          className="control-btn p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={handleZoomOut}
          title="缩小"
          className="control-btn p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          onClick={handleCenter}
          title="居中适应"
          className="control-btn p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors border-t border-slate-100"
        >
          <RefreshCw className="w-4 h-4 m-0.5" />
        </button>
        <div className="text-center text-[10px] text-slate-400 font-mono py-1 border-t border-slate-100 select-none">
          {Math.round(transform.zoom * 100)}%
        </div>
      </div>

      {/* Helper Guide tooltip */}
      <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 bg-slate-900/80 backdrop-blur text-white text-xs px-3 py-1.5 rounded-lg shadow-md pointer-events-none">
        <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
        <span>拖拽画布可以平移 • 滚轮/双指可以缩放 • 点击节点可编辑</span>
      </div>

      {/* Main SVG Container */}
      <svg
        ref={svgRef}
        id="mind-map-svg-viewport"
        className="w-full h-full cursor-grab active:cursor-grabbing outline-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.zoom})`}>
          {/* Draw connecting curves */}
          {renderConnections()}

          {/* Draw nodes */}
          {Object.entries(layout).map(([nodeId, pos]) => {
            const node = nodes.find((n) => n.id === nodeId);
            if (!node) return null;

            const isSelected = selectedNodeId === nodeId;
            const hasChildren = nodes.some((n) => n.parentId === nodeId);
            const isCollapsed = collapsedNodeIds.has(nodeId);
            const isHighlighted = highlightedNodes.size > 0 && highlightedNodes.has(nodeId);
            const isSearching = searchQuery.length > 0;

            // Compute styling classes
            const isRoot = pos.level === 0;
            const isL1 = pos.level === 1;

            let cardBg = "bg-white";
            let borderStyle = "border-slate-200";
            let textClass = "text-slate-800 font-medium";

            if (isRoot) {
              cardBg = "bg-gradient-to-r from-indigo-600 to-violet-600 text-white";
              borderStyle = "border-transparent ring-4 ring-indigo-100";
              textClass = "text-white font-semibold text-center";
            } else if (isL1) {
              cardBg = "bg-white";
              // Apply border color of branch
              borderStyle = `border-2`;
              textClass = "text-slate-900 font-semibold";
            } else {
              cardBg = "bg-white";
              borderStyle = "border border-slate-200 hover:border-slate-300";
              textClass = "text-slate-700 text-sm";
            }

            return (
              <g
                key={`node-${nodeId}`}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="node-element cursor-pointer group"
              >
                {/* Visual shadow effect */}
                <rect
                  x={-nodeWidth / 2}
                  y={-nodeHeight / 2}
                  width={nodeWidth}
                  height={nodeHeight}
                  rx={isRoot ? 16 : 12}
                  fill={isRoot ? "#4f46e5" : "#ffffff"}
                  fillOpacity={0.05}
                  filter="blur(4px)"
                  className="pointer-events-none"
                />

                {/* Main Interactive Node Card */}
                <foreignObject
                  x={-nodeWidth / 2}
                  y={-nodeHeight / 2}
                  width={nodeWidth}
                  height={nodeHeight}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(nodeId);
                  }}
                >
                  <div
                    style={{
                      borderColor: !isRoot && node.color ? node.color : undefined,
                    }}
                    className={`w-full h-full rounded-xl flex flex-col justify-between p-2.5 select-none transition-all duration-300 ${cardBg} ${borderStyle} ${
                      isSelected
                        ? "ring-2 ring-indigo-500 ring-offset-2 scale-105 shadow-md"
                        : "shadow-sm hover:shadow"
                    } ${
                      isSearching && !isHighlighted ? "opacity-30 scale-95" : "opacity-100"
                    } ${isHighlighted ? "ring-2 ring-amber-400 bg-amber-50/50 animate-pulse" : ""}`}
                  >
                    {/* Node Text & Header */}
                    <div className="flex items-start justify-between gap-1.5 flex-1 min-h-0">
                      <span className={`line-clamp-2 leading-snug w-full select-none ${textClass}`}>
                        {node.text}
                      </span>
                      {node.notes && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isRoot ? "bg-indigo-200" : "bg-indigo-400"
                          }`}
                          title="有详细备注信息"
                        />
                      )}
                    </div>

                    {/* Footer / Meta Data tag */}
                    {!isRoot && node.notes && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-0.5 truncate select-none">
                        <Edit3 className="w-2.5 h-2.5 shrink-0 text-slate-300" />
                        <span className="truncate">{node.notes}</span>
                      </div>
                    )}
                  </div>
                </foreignObject>

                {/* Branch Expand / Collapse Trigger Handle */}
                {hasChildren && !isRoot && (
                  <g
                    transform={`translate(${pos.side === "right" ? nodeWidth / 2 : -nodeWidth / 2}, 0)`}
                    className="control-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCollapse(nodeId);
                    }}
                  >
                    <circle
                      r="10"
                      fill="#ffffff"
                      stroke={node.color || "#64748b"}
                      strokeWidth="1.5"
                      className="shadow-sm hover:fill-slate-50 cursor-pointer"
                    />
                    {isCollapsed ? (
                      <path
                        d="M -5 0 L 5 0 M 0 -5 L 0 5"
                        stroke={node.color || "#475569"}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M -5 0 L 5 0"
                        stroke={node.color || "#475569"}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
