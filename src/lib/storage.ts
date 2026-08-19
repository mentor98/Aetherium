import { ChatSession, AppSettings } from "../types";
import { DEFAULT_SETTINGS } from "./constants";

const SESSIONS_KEY = "ai_chat_assistant_sessions_v1";
const ACTIVE_SESSION_KEY = "ai_chat_assistant_active_session_id_v1";
const SETTINGS_KEY = "ai_chat_assistant_settings_v1";

export function generateId(): string {
  return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 9);
}

export function createNewSession(title = "New Chat", model?: string): ChatSession {
  return {
    id: generateId(),
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    pinned: false,
    messages: [],
    model: model || DEFAULT_SETTINGS.defaultModel,
    temperature: DEFAULT_SETTINGS.temperature,
    enableGoogleSearch: DEFAULT_SETTINGS.enableGoogleSearch,
  };
}

export function loadStoredSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load stored chat sessions:", err);
  }
  return [];
}

export function saveStoredSessions(sessions: ChatSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.error("Failed to save chat sessions to localStorage:", err);
  }
}

export function loadActiveSessionId(): string | null {
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function saveActiveSessionId(id: string): void {
  localStorage.setItem(ACTIVE_SESSION_KEY, id);
}

export function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch (err) {
    console.error("Failed to load stored settings:", err);
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error("Failed to save settings to localStorage:", err);
  }
}

export function exportSessionToMarkdown(session: ChatSession): string {
  let md = `# ${session.title}\n\n`;
  md += `*Exported on ${new Date().toLocaleString()}* | **Model:** ${session.model}\n\n---\n\n`;

  for (const msg of session.messages) {
    const roleName = msg.role === "user" ? "User" : "AI Assistant";
    const timeStr = new Date(msg.timestamp).toLocaleTimeString();
    md += `### 👤 ${roleName} (${timeStr})\n\n`;

    if (msg.attachments && msg.attachments.length > 0) {
      md += `*Attachments:* ${msg.attachments.map((a) => a.name).join(", ")}\n\n`;
    }

    md += `${msg.content}\n\n`;

    if (msg.sources && msg.sources.length > 0) {
      md += `**Sources:**\n`;
      msg.sources.forEach((s) => {
        md += `- [${s.title || s.uri}](${s.uri})\n`;
      });
      md += `\n`;
    }
    md += `---\n\n`;
  }
  return md;
}

export function exportAllSessionsJSON(sessions: ChatSession[]): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      version: 1,
      sessions,
    },
    null,
    2
  );
}

export function downloadFile(content: string, filename: string, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
