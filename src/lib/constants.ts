import { ModelOption, SystemPromptPreset, AppSettings } from "../types";

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    description: "Flagship fast & smart multimodal model with real-time reasoning",
    isDefault: true,
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    description: "Deep reasoning, advanced coding, complex mathematics & STEM",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    description: "Ultra-fast, lightweight for quick questions & snappy answers",
  },
];

export const SYSTEM_PROMPT_PRESETS: SystemPromptPreset[] = [
  {
    id: "default",
    title: "General AI Assistant",
    description: "Helpful, insightful, concise and friendly conversational AI",
    prompt: "You are an intelligent, helpful, and versatile AI assistant. Provide accurate, clear, and well-structured responses formatted with markdown.",
    iconName: "Sparkles",
  },
  {
    id: "coding",
    title: "Software Architect & Senior Dev",
    description: "Write clean, idiomatic code with thorough explanations and edge cases",
    prompt: "You are a world-class Senior Software Engineer and Architect. You write clean, performant, modern, and production-ready code with clear explanations, best practices, typing, and edge case considerations.",
    iconName: "Code2",
  },
  {
    id: "writer",
    title: "Creative & Professional Writer",
    description: "Polished copy, compelling storytelling, and nuanced editing",
    prompt: "You are an expert copywriter, creative writer, and editor. Write engaging, evocative, grammatically impeccable prose tailored to the requested tone.",
    iconName: "PenTool",
  },
  {
    id: "analyst",
    title: "Data Analyst & Researcher",
    description: "Deep analytical breakdown, structured insights, and step-by-step logic",
    prompt: "You are a rigorous data analyst and researcher. Break down complex questions methodically with structured reasoning, clear headings, data comparisons, and objective evaluation.",
    iconName: "BarChart3",
  },
  {
    id: "concise",
    title: "Ultra-Concise & Direct",
    description: "Straight to the point without filler or preamble",
    prompt: "You provide direct, highly concise, bulleted or direct answers without filler greetings, fluff, or unsolicited preambles.",
    iconName: "Zap",
  },
  {
    id: "custom",
    title: "Custom Persona",
    description: "Define your own tailored instructions and rules",
    prompt: "",
    iconName: "Sliders",
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  defaultModel: "gemini-3.7-flash",
  temperature: 0.7,
  systemInstructionPreset: "default",
  customSystemInstruction: "",
  enableGoogleSearch: false,
  speechVoiceUri: "",
  speechRate: 1.0,
  speechPitch: 1.0,
  autoSpeechResponse: false,
  sendOnEnter: true,
  fontSize: "normal",
};

export const QUICK_STARTER_PROMPTS = [
  {
    icon: "Code2",
    title: "Code Refactoring",
    prompt: "Show me how to optimize a React component for high render performance with best practices.",
    category: "Coding",
  },
  {
    icon: "Lightbulb",
    title: "Creative Brainstorming",
    prompt: "Brainstorm 5 innovative startup concepts combining real-time edge computing and local AI.",
    category: "Ideation",
  },
  {
    icon: "FileSearch",
    title: "Document & Image Analysis",
    prompt: "Attach an image or document above and ask me to summarize key data points, translate, or extract insights.",
    category: "Multimodal",
  },
  {
    icon: "Compass",
    title: "Explain Complex Concepts",
    prompt: "Explain how large language models handle context windows and attention mechanisms in simple terms.",
    category: "Learning",
  },
];
