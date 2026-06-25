import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Upload,
  Brain,
  Download,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileDown,
  Sparkles,
  RefreshCw,
  HelpCircle,
  FolderOpen,
  PlusCircle,
  Copy,
  Check,
  AlertCircle,
  BookOpen,
  Languages,
  RotateCcw,
  Maximize2,
  Edit2,
  FileCode,
  Info
} from "lucide-react";
import { MindMap, MindMapNode } from "./types";
import MindMapCanvas from "./components/MindMapCanvas";

export default function App() {
  // Mindmap data state
  const [mindMaps, setMindMaps] = useState<MindMap[]>([]);
  const [activeMapId, setActiveMapId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [collapsedNodeIds, setCollapsedNodeIds] = useState<Set<string>>(new Set());

  // Input states
  const [inputText, setInputText] = useState<string>("");
  const [promptExtension, setPromptExtension] = useState<string>("");
  const [targetBranches, setTargetBranches] = useState<number>(5);
  const [mindmapLanguage, setMindmapLanguage] = useState<string>("中文");
  const [mindmapTone, setMindmapTone] = useState<string>("structured");

  // File upload states
  const [fileData, setFileData] = useState<{ base64: string; mimeType: string; name: string } | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // App UI states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Node editing temporary inputs
  const [editNodeText, setEditNodeText] = useState<string>("");
  const [editNodeNotes, setEditNodeNotes] = useState<string>("");
  const [editNodeColor, setEditNodeColor] = useState<string>("#3b82f6");

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preset prompts
  const presets = [
    {
      title: "可持续能源转型",
      desc: "关于可再生能源部署、智能电网、储能和电气化政策的宏观概述。",
      text: `可持续能源转型是全球应对气候变化的核心路径。为了在2050年实现净零排放目标，我们必须经历从依赖化石燃料向多元化可再生能源的结构性转变。
主要支柱和突破方向包括：
1. 太阳能和风能的大规模部署：光伏发电与陆上/海上风电已成为成本最低的新增电力来源。
2. 电网现代化与新型储能：引入智能电网调度、高压直流输电，以及锂电池、液流电池、抽水蓄能等多元储能，以解决风光电力的波动性。
3. 政策法规与碳定价机制：通过碳排放交易体系（ETS）、清洁能源补贴、绿色金融等引导资金流向。
4. 终端消费侧的全面电气化：推动电动汽车（EV）普及、建筑热泵供暖、以及氢能在重工业中的深度替代。
目前主要瓶颈在于关键稀土矿物（如锂、钴、镍）的供应链安全、地缘政治不稳定导致的能源波动，以及老旧输电网络的改造速度。`
    },
    {
      title: "量子力学入门指引",
      desc: "量子力学三大核心原理：波粒二象性、不确定性原理、量子纠缠与叠加态。",
      text: `量子力学是描述微观粒子（如电子、光子、原子）运动规律的物理学分支。其核心理论完全颠覆了经典力学常识，主要包括以下四大基石：
一、波粒二象性（Wave-Particle Duality）
微观粒子既具有粒子的离散特征，又具有波动性的干涉、衍射特征。德布罗意物质波理论表明，任何运动的物体都伴随着一种波。
二、不确定性原理（Heisenberg Uncertainty Principle）
海森堡指出，无法同时精确测定一个微观粒子的位置和动量。位置测量得越精确，动量的不确定性就越大，反之亦然。这并非仪器精度限制，而是自然界基本属性。
三、量子叠加态（Quantum Superposition）
在被测量之前，量子系统可以同时处于多种可能状态的线性叠加中。最著名的思想实验是“薛定谔的猫”，猫在箱子打开前处于既死又活的叠加状态。
四、量子纠缠（Quantum Entanglement）
当两个或多个粒子相互作用后，它们会处于一种纠缠关联状态。即使它们相隔银河系，对其中一个粒子的测量也会瞬间决定另一个粒子的状态，爱因斯坦曾称其为“幽灵般的超距作用”。
现代应用：量子计算（超强并行计算）、量子密钥分发（绝对安全的通信安全）。`
    },
    {
      title: "如何高效进行时间管理",
      desc: "精选经典工具：艾森豪威尔矩阵、番茄工作法和GTD原则。",
      text: `高效的时间管理不仅能极大提升工作与学习效率，还能平衡生活、减少精神焦虑。这里有三大黄金法则：
1. 艾森豪威尔矩阵（重要-紧急象限法）
将所有待办事项划分为四个象限：
- 紧急且重要：立刻去做（如突发危机、有截止日期的项目）。
- 重要但不紧急：制定计划去做（如自我提升、锻炼、长远职业规划）。这是个人成长的核心。
- 紧急但不重要：委派他人去做（如不重要的会议、无关的电话）。
- 既不紧急也不重要：尽量避免（如刷无意义的社交媒体）。

2. 番茄工作法（Pomodoro Technique）
专注25分钟，然后彻底休息5分钟。一个番茄时间不容许任何打扰。连续4个番茄时间后，进行一次15-30分钟的长休息。适合战胜拖延症。

3. 搞定（Getting Things Done - GTD）
通过“收集、整理、组织、回顾、执行”五步法，将大脑中所有繁杂的念头移出到外部系统，减轻大脑记忆负荷，让人专注于当下正在执行的具体任务。`
    }
  ];

  // Colors preset palette for node styling
  const colorPresets = [
    { hex: "#4f46e5", name: "Indigo" },
    { hex: "#10b981", name: "Emerald" },
    { hex: "#3b82f6", name: "Blue" },
    { hex: "#ef4444", name: "Red" },
    { hex: "#f59e0b", name: "Amber" },
    { hex: "#8b5cf6", name: "Purple" },
    { hex: "#ec4899", name: "Pink" },
    { hex: "#64748b", name: "Slate" },
  ];

  // Load saved mindmaps from LocalStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ai_mindmaps_store");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMindMaps(parsed);
          setActiveMapId(parsed[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load saved mind maps", e);
    }
  }, []);

  // Save mindmaps to LocalStorage whenever they change
  const saveToLocalStorage = (updatedMaps: MindMap[]) => {
    try {
      localStorage.setItem("ai_mindmaps_store", JSON.stringify(updatedMaps));
    } catch (e) {
      console.error("Failed to save mind maps to localStorage", e);
    }
  };

  const getActiveMap = (): MindMap | null => {
    return mindMaps.find((m) => m.id === activeMapId) || null;
  };

  const activeMap = getActiveMap();

  // Populate selected node edit states
  useEffect(() => {
    if (!activeMap || !selectedNodeId) {
      setEditNodeText("");
      setEditNodeNotes("");
      setEditNodeColor("#3b82f6");
      return;
    }
    const node = activeMap.nodes.find((n) => n.id === selectedNodeId);
    if (node) {
      setEditNodeText(node.text);
      setEditNodeNotes(node.notes || "");
      setEditNodeColor(node.color || "#3b82f6");
    }
  }, [selectedNodeId, activeMapId, mindMaps]);

  // Handle Drag & Drop Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Convert uploaded document to Base64 to send to server side Gemini
  const processUploadedFile = (file: File) => {
    const allowedTypes = ["text/plain", "application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    
    // Accept text files easily. For pdf, word etc, we pass mime types to Gemini 1.5/2.0 which supports multi-modal
    const reader = new FileReader();
    
    if (file.type === "text/plain") {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setInputText(text);
        showToast(`成功导入文本文件: ${file.name}`);
      };
      reader.readAsText(file);
    } else {
      // Base64 file format for PDFs/DOCs
      reader.onload = () => {
        const base64String = (reader.result as string).split(",")[1];
        setFileData({
          base64: base64String,
          mimeType: file.type || "application/octet-stream",
          name: file.name
        });
        showToast(`成功上传文档: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3500);
  };

  const handleApplyPreset = (preset: typeof presets[0]) => {
    setInputText(preset.text);
    setFileData(null);
    showToast(`已加载预设：「${preset.title}」`);
  };

  // Call API route to generate mind map via Gemini
  const handleGenerate = async () => {
    if (!inputText.trim() && !fileData) {
      setErrorMessage("请输入分析文本，或者拖拽上传一个文档文件。");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    // Build smart guidance prompt for Gemini based on custom settings
    const promptExtensionText = `
[重要约束条件]:
1. 请确保生成的思维导图结构分支总共大约有 ${targetBranches} 个主要分支。
2. 请完全使用「${mindmapLanguage}」语言进行输出。
3. 整体导图的语气风格应当是「${mindmapTone}」。
4. ${promptExtension ? `附加自定义规则要求: ${promptExtension}` : ""}
    `.trim();

    try {
      const response = await fetch("/api/gemini/generate-mindmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputText,
          fileData: fileData?.base64,
          mimeType: fileData?.mimeType,
          promptExtension: promptExtensionText,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "生成思维导图请求失败，请检查服务器配置。");
      }

      const mindmapResult = await response.json();

      // Formulate unique mindmap item
      const newMap: MindMap = {
        id: `map-${Date.now()}`,
        title: mindmapResult.title || fileData?.name || "未命名思维导图",
        description: mindmapResult.description || "由人工智能一键分析生成的思维导图模型",
        nodes: mindmapResult.nodes.map((node: any) => ({
          ...node,
          isCollapsed: false,
        })),
        createdAt: new Date().toLocaleString(),
      };

      const updatedList = [newMap, ...mindMaps];
      setMindMaps(updatedList);
      setActiveMapId(newMap.id);
      setSelectedNodeId(newMap.nodes[0]?.id || null);
      setCollapsedNodeIds(new Set());
      showToast("思维导图生成成功！已为您自动排版。");
      setShowGuide(false);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "连接服务器生成思维导图时发生错误。");
    } finally {
      setIsLoading(false);
    }
  };

  // Delete a mindmap from local storage
  const handleDeleteMap = (mapId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = mindMaps.filter((m) => m.id !== mapId);
    setMindMaps(filtered);
    saveToLocalStorage(filtered);
    if (activeMapId === mapId) {
      if (filtered.length > 0) {
        setActiveMapId(filtered[0].id);
        setSelectedNodeId(filtered[0].nodes[0]?.id || null);
      } else {
        setActiveMapId(null);
        setSelectedNodeId(null);
      }
    }
    showToast("思维导图已删除");
  };

  // Node collapse / expand handlers
  const handleToggleCollapse = (nodeId: string) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  // Update current node properties (client-side interactive modification)
  const handleUpdateNode = () => {
    if (!activeMap || !selectedNodeId) return;

    const updatedNodes = activeMap.nodes.map((node) => {
      if (node.id === selectedNodeId) {
        return {
          ...node,
          text: editNodeText,
          notes: editNodeNotes || undefined,
          color: editNodeColor,
        };
      }
      return node;
    });

    const updatedMaps = mindMaps.map((m) => {
      if (m.id === activeMap.id) {
        return { ...m, nodes: updatedNodes };
      }
      return m;
    });

    setMindMaps(updatedMaps);
    saveToLocalStorage(updatedMaps);
    showToast("节点修改已保存");
  };

  // Add child node manually to expand mind map
  const handleAddChildNode = () => {
    if (!activeMap || !selectedNodeId) return;

    const newId = `node-${Date.now()}`;
    const selectedNode = activeMap.nodes.find((n) => n.id === selectedNodeId);
    
    const newNode: MindMapNode = {
      id: newId,
      parentId: selectedNodeId,
      text: "新增分支节点",
      color: selectedNode?.color || "#3b82f6",
      notes: "点击此处以编辑该节点的详细说明或大纲要点"
    };

    const updatedNodes = [...activeMap.nodes, newNode];
    const updatedMaps = mindMaps.map((m) => {
      if (m.id === activeMap.id) {
        return { ...m, nodes: updatedNodes };
      }
      return m;
    });

    setMindMaps(updatedMaps);
    saveToLocalStorage(updatedMaps);
    setSelectedNodeId(newId);
    showToast("成功添加子节点分支");
  };

  // Add sibling node manually
  const handleAddSiblingNode = () => {
    if (!activeMap || !selectedNodeId) return;

    const selectedNode = activeMap.nodes.find((n) => n.id === selectedNodeId);
    if (!selectedNode || !selectedNode.parentId) {
      showToast("根节点不能创建同级分支！");
      return;
    }

    const newId = `node-${Date.now()}`;
    const newNode: MindMapNode = {
      id: newId,
      parentId: selectedNode.parentId,
      text: "新同级分支",
      color: selectedNode.color || "#3b82f6",
      notes: "点击此处编辑详细信息"
    };

    const updatedNodes = [...activeMap.nodes, newNode];
    const updatedMaps = mindMaps.map((m) => {
      if (m.id === activeMap.id) {
        return { ...m, nodes: updatedNodes };
      }
      return m;
    });

    setMindMaps(updatedMaps);
    saveToLocalStorage(updatedMaps);
    setSelectedNodeId(newId);
    showToast("成功添加同级分支");
  };

  // Recursively delete a node and all of its descendants
  const handleDeleteNode = () => {
    if (!activeMap || !selectedNodeId) return;

    const selectedNode = activeMap.nodes.find((n) => n.id === selectedNodeId);
    if (!selectedNode) return;

    if (selectedNode.parentId === null) {
      showToast("警告：不能删除根节点！");
      return;
    }

    // Identify all children recursively
    const idsToDelete = new Set<string>([selectedNodeId]);
    let sizeBefore: number;
    do {
      sizeBefore = idsToDelete.size;
      activeMap.nodes.forEach((n) => {
        if (n.parentId && idsToDelete.has(n.parentId)) {
          idsToDelete.add(n.id);
        }
      });
    } while (idsToDelete.size !== sizeBefore);

    const remainingNodes = activeMap.nodes.filter((n) => !idsToDelete.has(n.id));
    const updatedMaps = mindMaps.map((m) => {
      if (m.id === activeMap.id) {
        return { ...m, nodes: remainingNodes };
      }
      return m;
    });

    setMindMaps(updatedMaps);
    saveToLocalStorage(updatedMaps);
    setSelectedNodeId(activeMap.nodes[0]?.id || null);
    showToast(`已成功删除该分支及子级 (${idsToDelete.size} 个节点)`);
  };

  // Clear current document / text input state
  const handleClearInput = () => {
    setInputText("");
    setFileData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Export mindmap helper tools
  const handleExportJSON = () => {
    if (!activeMap) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeMap, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${activeMap.title.replace(/\s+/g, "_")}_mindmap.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("思维导图 JSON 配置导出成功！");
  };

  // Convert mindmap to nested markdown lists
  const handleExportMarkdown = () => {
    if (!activeMap) return;

    const rootNode = activeMap.nodes.find((n) => n.parentId === null) || activeMap.nodes[0];
    const nodeMap = new Map<string, MindMapNode>();
    const childrenMap = new Map<string, MindMapNode[]>();

    activeMap.nodes.forEach((n) => {
      nodeMap.set(n.id, n);
      if (n.parentId) {
        const arr = childrenMap.get(n.parentId) || [];
        arr.push(n);
        childrenMap.set(n.parentId, arr);
      }
    });

    let markdown = `# ${activeMap.title}\n> ${activeMap.description}\n\n`;

    function renderNodeToMarkdown(nodeId: string, depth: number) {
      const node = nodeMap.get(nodeId)!;
      const prefix = "  ".repeat(depth) + "- ";
      markdown += `${prefix}**${node.text}**${node.notes ? ` : *${node.notes}*` : ""}\n`;

      const children = childrenMap.get(nodeId) || [];
      children.forEach((c) => renderNodeToMarkdown(c.id, depth + 1));
    }

    renderNodeToMarkdown(rootNode.id, 0);

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(markdown);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${activeMap.title.replace(/\s+/g, "_")}_outline.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("思维导图 Markdown 大纲导出成功！");
  };

  // Copy Markdown to Clipboard
  const handleCopyMarkdown = () => {
    if (!activeMap) return;

    const rootNode = activeMap.nodes.find((n) => n.parentId === null) || activeMap.nodes[0];
    const nodeMap = new Map<string, MindMapNode>();
    const childrenMap = new Map<string, MindMapNode[]>();

    activeMap.nodes.forEach((n) => {
      nodeMap.set(n.id, n);
      if (n.parentId) {
        const arr = childrenMap.get(n.parentId) || [];
        arr.push(n);
        childrenMap.set(n.parentId, arr);
      }
    });

    let markdown = `# ${activeMap.title}\n${activeMap.description}\n\n`;

    function renderNodeToMarkdown(nodeId: string, depth: number) {
      const node = nodeMap.get(nodeId)!;
      const prefix = "  ".repeat(depth) + "- ";
      markdown += `${prefix}${node.text}${node.notes ? ` (${node.notes})` : ""}\n`;

      const children = childrenMap.get(nodeId) || [];
      children.forEach((c) => renderNodeToMarkdown(c.id, depth + 1));
    }

    renderNodeToMarkdown(rootNode.id, 0);

    navigator.clipboard.writeText(markdown).then(() => {
      setCopiedId("md");
      showToast("已成功复制 Markdown 大纲到剪切板！");
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Export as static HTML Mind Map code view
  const handleExportSVG = () => {
    // Locate SVG element inside canvas
    const svgElement = document.getElementById("mind-map-svg-viewport");
    if (!svgElement) {
      showToast("未找到思维导图画布！");
      return;
    }

    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const downloadAnchor = document.createElement("a");
    downloadAnchor.href = svgUrl;
    downloadAnchor.download = `${activeMap?.title.replace(/\s+/g, "_") || "mindmap"}.svg`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(svgUrl);
    showToast("已下载 SVG 矢量矢量格式图！");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased">
      {/* Toast Notifications */}
      {successToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white border border-slate-800 text-sm font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Main Container conforming with Bento Grid Design instructions */}
      <div className="w-full max-w-7xl mx-auto flex flex-col p-4 md:p-6 gap-4 flex-1">
        
        {/* Header section (Bento Card style) */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white px-6 py-4 rounded-3xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">AI 智能思维导图生成器</h1>
              <p className="text-xs text-slate-400 hidden sm:block">把一段文字或文档一键转换为层级清晰、设计优美的思维导图</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-100 rounded-full transition-all"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showGuide ? "隐藏引导" : "查看使用指南"}</span>
            </button>
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            <div className="flex -space-x-1.5">
              <div className="w-7 h-7 rounded-full border-2 border-white bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">AI</div>
              <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 text-slate-500 flex items-center justify-center text-[10px] font-bold">APP</div>
            </div>
          </div>
        </header>

        {/* Info Helper Banner if active */}
        {showGuide && (
          <div className="bg-gradient-to-r from-indigo-50/80 to-violet-50/80 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-950 flex gap-3 shadow-sm relative">
            <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-sm text-indigo-900">💡 欢迎使用智能思维导图工坊！</p>
              <p className="leading-relaxed text-indigo-800">
                1. <b>直接粘贴内容：</b> 将学术论文、会议纪要、书籍摘要或学习笔记复制并粘贴到下方文本框中。 <br />
                2. <b>拖拽上传文件：</b> 支持直接拖放 <code className="bg-indigo-100/60 px-1 py-0.5 rounded font-mono font-semibold">.txt</code>、<code className="bg-indigo-100/60 px-1 py-0.5 rounded font-mono font-semibold">.pdf</code> 文档，系统将全自动提取。<br />
                3. <b>AI生成导图：</b> 设定预期的一级分支数量，选择多国语言和风格，一键生成带有各级子分支、颜色划分及详细备注的可视化导图。<br />
                4. <b>自由交互：</b> 支持对节点进行重命名、修改备注、调整颜色，自由添加子节点与同级节点，一键导出为矢量图或大纲！
              </p>
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-3 right-3 text-indigo-400 hover:text-indigo-600 font-semibold text-sm px-2 py-0.5 hover:bg-indigo-100/50 rounded-lg"
            >
              ✕
            </button>
          </div>
        )}

        {/* Bento Grid layout */}
        <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* LEFT COLUMN: Input Control & Parameters (col-span-4) */}
          <div className="md:col-span-4 flex flex-col gap-4">
            
            {/* INPUT PANEL CARD */}
            <section className="bg-white rounded-[2rem] border border-slate-200/80 p-5 flex flex-col shadow-sm gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  源文本或文档分析
                </span>
                {inputText.length > 0 && (
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono">
                    已输入 {inputText.length} 字
                  </span>
                )}
              </div>

              {/* Drag-and-drop / Input Container */}
              <div
                className={`relative flex-1 flex flex-col min-h-[220px] rounded-2xl transition-all border ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-50/50 scale-[0.99]"
                    : "border-slate-200 bg-slate-50 hover:bg-slate-50/80"
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                <textarea
                  className="w-full flex-1 p-3.5 text-xs text-slate-700 leading-relaxed font-sans bg-transparent outline-none border-none resize-none placeholder:text-slate-400"
                  placeholder="在此处直接粘贴大段文字、大纲，或者直接把 TXT / PDF 文件拖拽到此处上传进行AI拆解..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />

                {/* Upload attachment HUD */}
                <div className="p-2 border-t border-slate-200/60 flex items-center justify-between gap-2 bg-slate-100/40 rounded-b-2xl">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-[11px] font-semibold text-slate-600 hover:text-slate-800 transition-colors"
                    >
                      <Upload className="w-3 h-3 text-indigo-500" />
                      <span>{fileData ? "更换文档" : "添加文档文件"}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  {fileData ? (
                    <div className="flex items-center gap-1 bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-1 rounded text-[10px] font-medium max-w-[180px] truncate">
                      <FileCode className="w-3 h-3 text-indigo-600 shrink-0" />
                      <span className="truncate">{fileData.name}</span>
                      <button
                        onClick={handleClearInput}
                        className="ml-1 text-indigo-400 hover:text-indigo-800 text-xs font-bold"
                        title="清除文件"
                      >
                        ✕
                      </button>
                    </div>
                  ) : inputText ? (
                    <button
                      onClick={handleClearInput}
                      className="text-[10px] text-slate-400 hover:text-slate-600 px-2 py-1"
                    >
                      清空文本
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-400 pr-1 select-none">
                      支持拖拽 PDF、TXT
                    </span>
                  )}
                </div>
              </div>

              {/* Generator Preferences Form */}
              <div className="space-y-3 bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-indigo-500" />
                    期望主分支数:
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      min="3"
                      max="8"
                      value={targetBranches}
                      onChange={(e) => setTargetBranches(parseInt(e.target.value))}
                      className="w-20 accent-indigo-600 h-1 rounded-lg bg-slate-200"
                    />
                    <span className="text-xs font-semibold text-slate-700 w-4 text-center">{targetBranches}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/40">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400">输出目标语言</label>
                    <select
                      value={mindmapLanguage}
                      onChange={(e) => setMindmapLanguage(e.target.value)}
                      className="text-[11px] font-medium bg-white border border-slate-200 rounded-lg p-1 text-slate-700 focus:border-indigo-500"
                    >
                      <option value="中文">简体中文</option>
                      <option value="English">English</option>
                      <option value="日本語">日本語</option>
                      <option value="Español">Español</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400">组织大纲风格</label>
                    <select
                      value={mindmapTone}
                      onChange={(e) => setMindmapTone(e.target.value)}
                      className="text-[11px] font-medium bg-white border border-slate-200 rounded-lg p-1 text-slate-700 focus:border-indigo-500"
                    >
                      <option value="structured">严谨学术结构</option>
                      <option value="creative">创意联想发散</option>
                      <option value="scientific">科学分析定义</option>
                      <option value="casual">通俗易懂科普</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1 pt-1.5 border-t border-slate-200/40">
                  <label className="text-[10px] font-bold text-slate-400">自定义AI指令 (可选)</label>
                  <input
                    type="text"
                    value={promptExtension}
                    onChange={(e) => setPromptExtension(e.target.value)}
                    placeholder="例如：「重点提炼技术架构」「过滤历史废话」..."
                    className="text-[11px] p-1.5 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-slate-700"
                  />
                </div>
              </div>

              {/* Error HUD */}
              {errorMessage && (
                <div className="p-3 bg-rose-50 text-rose-800 rounded-xl border border-rose-100 flex items-start gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* GENERATE SUBMIT BUTTON */}
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className={`w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all ${
                  isLoading ? "cursor-wait" : ""
                }`}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI 深度拆解大纲中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>智能一键转换导图</span>
                  </>
                )}
              </button>
            </section>

            {/* PRESETS CONTAINER */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-col gap-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-500" />
                智能文本预设模板
              </h3>
              <p className="text-[11px] text-slate-400">没有现成文档？点击预设快速体验：</p>
              <div className="space-y-2">
                {presets.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => handleApplyPreset(preset)}
                    className="w-full text-left p-2.5 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/60 rounded-xl hover:border-indigo-200 transition-all group flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-900">
                        {preset.title}
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <span className="text-[10px] text-slate-400 line-clamp-1">{preset.desc}</span>
                  </button>
                ))}
              </div>
            </section>

          </div>

          {/* RIGHT COLUMN: Mind Map Interactive Canvas & Node editor (col-span-8) */}
          <div className="md:col-span-8 flex flex-col gap-4">
            
            {/* CANVAS WRAPPER CARD */}
            <section className="bg-white rounded-[2rem] border border-slate-200/80 p-4 flex flex-col shadow-sm relative h-[500px] md:h-[620px] overflow-hidden">
              
              {/* Header meta details inside Canvas */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                  <div className="truncate max-w-[260px] md:max-w-md">
                    <h2 className="text-sm font-bold text-slate-800 truncate">
                      {activeMap ? activeMap.title : "暂无生成中的思维导图"}
                    </h2>
                    <p className="text-[10px] text-slate-400 truncate">
                      {activeMap ? activeMap.description : "请在左侧粘贴文档或点击模板进行智能转换"}
                    </p>
                  </div>
                </div>

                {activeMap && (
                  <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                    {/* SVG Downloader */}
                    <button
                      onClick={handleExportSVG}
                      title="导出矢量 SVG 格式"
                      className="p-1.5 text-xs text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 border border-slate-100"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden lg:inline">SVG</span>
                    </button>

                    {/* Markdown downloader */}
                    <button
                      onClick={handleExportMarkdown}
                      title="下载 Markdown 大纲"
                      className="p-1.5 text-xs text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 border border-slate-100"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span className="hidden lg:inline">Markdown</span>
                    </button>

                    {/* Copy Markdown text representation */}
                    <button
                      onClick={handleCopyMarkdown}
                      title="复制 Markdown 内容"
                      className="p-1.5 text-xs text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 border border-slate-100"
                    >
                      {copiedId === "md" ? (
                        <Check className="w-3.5 h-3.5 text-green-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden lg:inline">复制</span>
                    </button>

                    {/* JSON format config backup */}
                    <button
                      onClick={handleExportJSON}
                      title="备份导图 JSON 配置"
                      className="p-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <FileCode className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>
                )}
              </div>

              {/* RENDER CANVAS CONTAINER */}
              <div className="flex-1 relative min-h-0">
                {activeMap ? (
                  <MindMapCanvas
                    nodes={activeMap.nodes}
                    onSelectNode={setSelectedNodeId}
                    selectedNodeId={selectedNodeId}
                    collapsedNodeIds={collapsedNodeIds}
                    onToggleCollapse={handleToggleCollapse}
                  />
                ) : (
                  <div className="w-full h-full bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center gap-4">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center shadow-inner">
                      <Brain className="w-8 h-8 animate-bounce" />
                    </div>
                    <div className="max-w-xs space-y-1">
                      <h4 className="text-sm font-bold text-slate-700">尚未生成可视化思维导图</h4>
                      <p className="text-xs text-slate-400">
                        请在左侧编辑器中粘贴会议大纲、电子书章节或论文，设置主分支个数后点击生成导图，或者点击预设模板快速生成！
                      </p>
                    </div>
                  </div>
                )}
              </div>

            </section>

            {/* LOWER CONTAINER: Split into Node editor (col-span-8) and Saved Maps (col-span-4) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* NODE DETAILS EDITOR (col-span-8) */}
              <div className="md:col-span-8 bg-white rounded-[2rem] border border-slate-200/80 p-5 shadow-sm flex flex-col gap-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Edit2 className="w-3.5 h-3.5 text-indigo-500" />
                    交互式节点修改与自定义
                  </span>
                  {selectedNodeId && (
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 font-mono px-2 py-0.5 rounded">
                      节点: {selectedNodeId}
                    </span>
                  )}
                </h3>

                {activeMap && selectedNodeId ? (
                  <div className="space-y-4">
                    {/* Grid inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-8 flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400">节点显示文字 (保持精简)</label>
                        <input
                          type="text"
                          value={editNodeText}
                          onChange={(e) => setEditNodeText(e.target.value)}
                          className="text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800"
                        />
                      </div>
                      
                      <div className="sm:col-span-4 flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400">选择分支主颜色</label>
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {colorPresets.map((p, index) => (
                            <button
                              key={index}
                              onClick={() => setEditNodeColor(p.hex)}
                              title={p.name}
                              style={{ backgroundColor: p.hex }}
                              className={`w-5 h-5 rounded-full transition-all border ${
                                editNodeColor === p.hex
                                  ? "ring-2 ring-slate-800 ring-offset-1 scale-110"
                                  : "border-transparent opacity-80 hover:opacity-100"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Node long details (notes) */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400">分支详细释义 / 节点备注信息</label>
                      <textarea
                        value={editNodeNotes}
                        onChange={(e) => setEditNodeNotes(e.target.value)}
                        placeholder="在此处填写此分枝下级蕴含的更细节要点、说明、或数值列表..."
                        rows={2}
                        className="text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-600 resize-none placeholder:text-slate-300"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleUpdateNode}
                          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          保存修改
                        </button>
                        <button
                          onClick={handleAddChildNode}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <PlusCircle className="w-3.5 h-3.5 text-indigo-500" />
                          <span>增加子节点</span>
                        </button>
                        <button
                          onClick={handleAddSiblingNode}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5 text-slate-500" />
                          <span>增加同级节点</span>
                        </button>
                      </div>

                      <button
                        onClick={handleDeleteNode}
                        className="px-3 py-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>删除此分支</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-xl border border-slate-100 min-h-[140px]">
                    <Info className="w-6 h-6 text-slate-300 mb-1" />
                    <p className="text-xs text-slate-400">
                      请先在上方画布中点击任意节点，即可在此处对其显示文字、子节点分支、或者连线颜色进行快捷编辑和扩展。
                    </p>
                  </div>
                )}
              </div>

              {/* RECENT / HISTORIC PROJECTS (col-span-4) */}
              <div className="md:col-span-4 bg-slate-900 rounded-[2rem] p-5 text-white flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold tracking-tight uppercase text-slate-400">本地历史记录</h3>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                    {mindMaps.length} 份
                  </span>
                </div>

                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {mindMaps.length > 0 ? (
                    mindMaps.map((m) => {
                      const isActive = m.id === activeMapId;
                      return (
                        <div
                          key={m.id}
                          onClick={() => {
                            setActiveMapId(m.id);
                            setSelectedNodeId(m.nodes[0]?.id || null);
                            setCollapsedNodeIds(new Set());
                          }}
                          className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all ${
                            isActive
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-800/80 hover:bg-slate-800 text-slate-200"
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                              isActive ? "bg-white/20 text-white" : "bg-indigo-500/10 text-indigo-400"
                            }`}
                          >
                            M
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold truncate leading-snug">{m.title}</p>
                            <p className="text-[9px] text-slate-400 truncate">{m.createdAt}</p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteMap(m.id, e)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                            title="删除此思维导图"
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-slate-500 space-y-1">
                      <p className="text-xs font-semibold">无本地暂存记录</p>
                      <p className="text-[10px]">成功转换后会自动归档于此</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
