import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload size limit for large base64 uploads (like PDFs)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API endpoint to generate mind map from text or uploaded document
app.post("/api/gemini/generate-mindmap", async (req: express.Request, res: express.Response) => {
  try {
    const { text, fileData, mimeType, promptExtension } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is not configured on the server." });
    }

    let contents;
    if (fileData && mimeType) {
      // If we have a file upload, send the base64 part and a prompt text part
      const filePart = {
        inlineData: {
          data: fileData,
          mimeType: mimeType,
        },
      };
      const textPart = {
        text: `Analyze this document and construct a detailed, structured, hierarchical mind map. ${promptExtension || ""}`,
      };
      contents = { parts: [filePart, textPart] };
    } else if (text) {
      contents = `Analyze the following text and construct a detailed, structured, hierarchical mind map from it.
      
Content to analyze:
\"\"\"
${text}
\"\"\"

${promptExtension || ""}`;
    } else {
      return res.status(400).json({ error: "No input text or file provided." });
    }

    const systemInstruction = `You are an expert information architect and mind map creator. Your task is to analyze the provided text or document and organize its contents into a highly structured, logical, and comprehensive mind map.

Please follow these strict guidelines when creating the mind map:
1. Identify the central theme or main subject of the content and make it the Root Node (level 0).
2. Group related information into main topics (Level 1 branches). A good mind map usually has 3-7 main branches.
3. Further decompose main topics into subtopics (Level 2) and detailed points (Level 3 or deeper) if needed.
4. Keep the node 'text' extremely concise (1-5 words) so it fits well inside mind map bubbles. Use the 'notes' field to store any additional descriptions, explanations, or lists of details associated with that node.
5. Generate unique, clean alphanumeric string IDs for each node (e.g., "root", "topic1", "subtopic1_1").
6. Assign consistent colors to different primary branches (Level 1 nodes and all of their descendants) to make the mind map visually structured and easy to read. Use distinct hex color codes (e.g., Blue: '#3b82f6', Green: '#10b981', Red: '#ef4444', Purple: '#8b5cf6', Yellow: '#f59e0b', Indigo: '#6366f1', Pink: '#ec4899').
7. Ensure every node has a 'parentId', except the absolute Root Node which must have 'parentId': null.
8. Make sure all nodes are connected and form a single, valid tree hierarchy.
9. Be comprehensive and don't miss important facts or core concepts from the text.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The overall title or topic of the mind map." },
        description: { type: Type.STRING, description: "A brief summary of what this mind map covers." },
        nodes: {
          type: Type.ARRAY,
          description: "A flat list of all nodes in the mind map. The first node must be the root (parentId: null).",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "A unique string ID for this node (e.g., 'root', 'n1', 'n2')." },
              parentId: { type: Type.STRING, description: "The ID of the parent node. Null ONLY for the central root node." },
              text: { type: Type.STRING, description: "The label or text of the node (concise, usually 1-5 words)." },
              notes: { type: Type.STRING, description: "Optional extra explanation, details, or bullet points for this node." },
              color: { type: Type.STRING, description: "Optional hex color for this branch (e.g., '#3b82f6'). Try to use distinct colors for different primary branches (children of the root)." },
            },
            required: ["id", "text"],
          },
        },
      },
      required: ["title", "nodes"],
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response received from Gemini.");
    }

    const mindmapData = JSON.parse(resultText);
    res.json(mindmapData);
  } catch (error: any) {
    console.error("Error generating mindmap:", error);
    res.status(500).json({ error: error.message || "Failed to generate mind map." });
  }
});

// Vite middleware for development, static serve for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
