import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Allow large payloads for image and document uploads (up to 30mb)
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ extended: true, limit: "30mb" }));

// Lazy initializer for Google GenAI client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("Warning: GEMINI_API_KEY is not defined in the environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Available models endpoint
app.get("/api/models", (_req, res) => {
  res.json({
    models: [
      {
        id: "gemini-3.7-flash",
        name: "Gemini 3.7 Flash",
        description: "Latest fast & intelligent multimodal model with reasoning capabilities",
        isDefault: true,
      },
      {
        id: "gemini-3.1-pro-preview",
        name: "Gemini 3.1 Pro",
        description: "Advanced reasoning, complex coding, mathematics, and STEM",
      },
      {
        id: "gemini-3.1-flash-lite",
        name: "Gemini 3.1 Flash Lite",
        description: "Ultra-fast and cost-efficient lightweight model",
      },
    ],
  });
});

interface IncomingPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string; // base64 string
  };
}

interface IncomingMessage {
  role: "user" | "model" | "assistant" | "system";
  content: string;
  parts?: IncomingPart[];
}

interface ChatRequestBody {
  model?: string;
  messages: IncomingMessage[];
  systemInstruction?: string;
  temperature?: number;
  enableGoogleSearch?: boolean;
}

// Streaming chat endpoint using Server-Sent Events (SSE)
app.post("/api/chat/stream", async (req, res) => {
  const {
    model = "gemini-3.7-flash",
    messages = [],
    systemInstruction,
    temperature = 0.7,
    enableGoogleSearch = false,
  } = req.body as ChatRequestBody;

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  if (!process.env.GEMINI_API_KEY) {
    res.write(
      `data: ${JSON.stringify({
        error: "GEMINI_API_KEY is not configured on the server. Please verify your environment settings.",
      })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
    return;
  }

  try {
    const ai = getGenAI();

    // Prepare contents array formatted for Gemini API
    const formattedContents = messages
      .filter((msg) => msg.role === "user" || msg.role === "model" || msg.role === "assistant")
      .map((msg) => {
        const role = msg.role === "assistant" ? "model" : msg.role;
        const parts: Array<Record<string, unknown>> = [];

        if (msg.parts && msg.parts.length > 0) {
          for (const p of msg.parts) {
            if (p.inlineData?.data && p.inlineData?.mimeType) {
              parts.push({
                inlineData: {
                  mimeType: p.inlineData.mimeType,
                  data: p.inlineData.data,
                },
              });
            }
            if (p.text) {
              parts.push({ text: p.text });
            }
          }
        } else if (msg.content) {
          parts.push({ text: msg.content });
        }

        return {
          role,
          parts: parts.length > 0 ? parts : [{ text: msg.content || "" }],
        };
      });

    if (formattedContents.length === 0) {
      res.write(`data: ${JSON.stringify({ error: "No messages provided." })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }

    // Prepare model configuration
    const config: Record<string, unknown> = {
      temperature: typeof temperature === "number" ? Math.max(0, Math.min(2, temperature)) : 0.7,
    };

    if (systemInstruction && systemInstruction.trim()) {
      config.systemInstruction = systemInstruction.trim();
    }

    if (enableGoogleSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const responseStream = await ai.models.generateContentStream({
      model: model || "gemini-3.7-flash",
      contents: formattedContents as any,
      config: config as any,
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        res.write(`data: ${JSON.stringify({ text, fullText })}\n\n`);
      }

      // Check if there is grounding metadata from Google Search
      const searchChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (searchChunks && searchChunks.length > 0) {
        const webSources = searchChunks
          .map((sc: any) => sc.web)
          .filter((w: any) => Boolean(w?.uri));
        if (webSources.length > 0) {
          res.write(`data: ${JSON.stringify({ sources: webSources })}\n\n`);
        }
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Gemini API stream error:", error);
    const errorMessage = error?.message || "An error occurred while generating the response.";
    res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
    res.write("data: [DONE]\n\n");
    res.end();
  }
});

// Non-streaming chat endpoint fallback
app.post("/api/chat", async (req, res) => {
  const {
    model = "gemini-3.7-flash",
    messages = [],
    systemInstruction,
    temperature = 0.7,
  } = req.body as ChatRequestBody;

  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({
      error: "GEMINI_API_KEY is not configured.",
    });
    return;
  }

  try {
    const ai = getGenAI();

    const formattedContents = messages
      .filter((msg) => msg.role === "user" || msg.role === "model" || msg.role === "assistant")
      .map((msg) => ({
        role: msg.role === "assistant" ? "model" : msg.role,
        parts: msg.parts && msg.parts.length > 0
          ? msg.parts.map((p) => {
              if (p.inlineData) {
                return { inlineData: p.inlineData };
              }
              return { text: p.text || "" };
            })
          : [{ text: msg.content || "" }],
      }));

    const config: Record<string, unknown> = {
      temperature,
    };
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    const response = await ai.models.generateContent({
      model,
      contents: formattedContents as any,
      config: config as any,
    });

    res.json({
      text: response.text || "",
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: error?.message || "Failed to generate response",
    });
  }
});

// Setup Vite middleware for development or static serving for production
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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Chat Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
