export type Role = "user" | "assistant" | "system";

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: "image" | "document" | "code" | "audio" | "other";
  mimeType: string;
  data: string; // base64 string without data URL prefix (or processed for Gemini API)
  previewUrl?: string; // base64 data URL for previewing in UI
}

export interface GroundingSource {
  title?: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  sources?: GroundingSource[];
  isError?: boolean;
  isStreaming?: boolean;
  tokensEstimate?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  messages: ChatMessage[];
  model: string;
  systemInstruction?: string;
  temperature?: number;
  enableGoogleSearch?: boolean;
}

export type ThemeMode = "dark" | "light" | "system";

export interface AppSettings {
  theme: ThemeMode;
  defaultModel: string;
  temperature: number;
  systemInstructionPreset: string;
  customSystemInstruction: string;
  enableGoogleSearch: boolean;
  speechVoiceUri: string;
  speechRate: number;
  speechPitch: number;
  autoSpeechResponse: boolean;
  sendOnEnter: boolean;
  fontSize: "compact" | "normal" | "spacious";
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  isDefault?: boolean;
}

export interface SystemPromptPreset {
  id: string;
  title: string;
  description: string;
  prompt: string;
  iconName: string;
}
