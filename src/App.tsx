import React, { useState, useEffect, useRef } from "react";
import {
  ChatSession,
  ChatMessage,
  Attachment,
  AppSettings,
  ThemeMode
} from "./types";
import {
  loadStoredSessions,
  saveStoredSessions,
  loadActiveSessionId,
  saveActiveSessionId,
  loadStoredSettings,
  saveStoredSettings,
  createNewSession,
  generateId
} from "./lib/storage";
import { DEFAULT_SETTINGS } from "./lib/constants";
import { textToSpeechManager } from "./lib/speech";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { ChatMessageItem } from "./components/ChatMessageItem";
import { ChatInput } from "./components/ChatInput";
import { EmptyChatState } from "./components/EmptyChatState";
import { SettingsModal } from "./components/SettingsModal";

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize data on mount
  useEffect(() => {
    const loadedSettings = loadStoredSettings();
    setSettings(loadedSettings);

    const loadedSessions = loadStoredSessions();
    if (loadedSessions.length > 0) {
      setSessions(loadedSessions);
      const savedActiveId = loadActiveSessionId();
      const exists = loadedSessions.some((s) => s.id === savedActiveId);
      setActiveSessionId(exists && savedActiveId ? savedActiveId : loadedSessions[0].id);
    } else {
      const initial = createNewSession("New Chat", loadedSettings.defaultModel);
      setSessions([initial]);
      setActiveSessionId(initial.id);
      saveStoredSessions([initial]);
      saveActiveSessionId(initial.id);
    }

    // Auto close sidebar on small screens initially
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  // Save sessions to localStorage on update
  useEffect(() => {
    if (sessions.length > 0) {
      saveStoredSessions(sessions);
    }
  }, [sessions]);

  // Save active session id
  useEffect(() => {
    if (activeSessionId) {
      saveActiveSessionId(activeSessionId);
    }
  }, [activeSessionId]);

  // Save settings and apply theme class
  useEffect(() => {
    saveStoredSettings(settings);

    const root = document.documentElement;
    const isDark =
      settings.theme === "dark" ||
      (settings.theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings]);

  // Auto scroll to bottom when new messages arrive or stream updates
  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const messages = activeSession?.messages || [];

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages.length, isStreaming]);

  // Session Handlers
  const handleNewSession = () => {
    const newSess = createNewSession("New Chat", settings.defaultModel);
    setSessions((prev) => [newSess, ...prev]);
    setActiveSessionId(newSess.id);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectSession = (id: string) => {
    if (isStreaming) {
      handleStopGeneration();
    }
    textToSpeechManager.stop();
    setActiveSessionId(id);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createNewSession("New Chat", settings.defaultModel);
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle, updatedAt: Date.now() } : s))
    );
  };

  const handleTogglePinSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned, updatedAt: Date.now() } : s))
    );
  };

  const handleClearAllSessions = () => {
    textToSpeechManager.stop();
    const fresh = createNewSession("New Chat", settings.defaultModel);
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
  };

  const handleUpdateSessionModel = (modelId: string) => {
    if (!activeSessionId) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSessionId ? { ...s, model: modelId } : s))
    );
  };

  // Text-to-Speech toggle
  const handleSpeakToggle = (messageId: string, content: string) => {
    textToSpeechManager.speak(
      content,
      messageId,
      {
        voiceUri: settings.speechVoiceUri,
        rate: settings.speechRate,
        pitch: settings.speechPitch,
      },
      (speaking, spkId) => {
        setIsSpeaking(speaking);
        setSpeakingMessageId(spkId || null);
      }
    );
  };

  // Stop Generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    // Mark any remaining streaming message as finished
    if (activeSessionId) {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSessionId) return s;
          return {
            ...s,
            messages: s.messages.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
          };
        })
      );
    }
  };

  // Send Message Logic with Streaming SSE
  const handleSendMessage = async (content: string, attachments: Attachment[] = []) => {
    if (!activeSessionId) return;

    // Build user message
    const userMessageId = generateId();
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: "user",
      content,
      timestamp: Date.now(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    // Build placeholder assistant message for streaming
    const assistantMessageId = generateId();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      isStreaming: true,
    };

    const targetSession = sessions.find((s) => s.id === activeSessionId);
    const prevMessages = targetSession?.messages || [];
    const isFirstMessage = prevMessages.length === 0;

    // Auto-derive title if first message
    const newTitle =
      isFirstMessage && content
        ? content.slice(0, 36) + (content.length > 36 ? "..." : "")
        : targetSession?.title || "Conversation";

    const updatedMessages = [...prevMessages, userMessage, assistantMessage];

    // Optimistically update session with user message + assistant placeholder
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSessionId) return s;
        return {
          ...s,
          title: newTitle,
          updatedAt: Date.now(),
          messages: updatedMessages,
        };
      })
    );

    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    try {
      // Prepare payload for server
      const payloadMessages = [...prevMessages, userMessage].map((m) => {
        const parts: Array<Record<string, unknown>> = [];

        if (m.attachments && m.attachments.length > 0) {
          for (const att of m.attachments) {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: att.data,
              },
            });
          }
        }

        if (m.content) {
          parts.push({ text: m.content });
        }

        return {
          role: m.role,
          content: m.content,
          parts: parts.length > 0 ? parts : undefined,
        };
      });

      const activeModel = targetSession?.model || settings.defaultModel;
      const effectiveSystemInstruction =
        settings.customSystemInstruction || undefined;

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          model: activeModel,
          messages: payloadMessages,
          systemInstruction: effectiveSystemInstruction,
          temperature: targetSession?.temperature ?? settings.temperature,
          enableGoogleSearch: settings.enableGoogleSearch,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      let accumulatedContent = "";
      let groundingSources: Array<{ title?: string; uri: string }> = [];

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) {
              const dataStr = trimmed.slice(6);
              if (dataStr === "[DONE]") {
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }

                if (parsed.text) {
                  accumulatedContent += parsed.text;
                }

                if (parsed.sources) {
                  groundingSources = parsed.sources;
                }

                // Update assistant message with streaming chunk
                setSessions((prev) =>
                  prev.map((s) => {
                    if (s.id !== activeSessionId) return s;
                    return {
                      ...s,
                      messages: s.messages.map((m) =>
                        m.id === assistantMessageId
                          ? {
                              ...m,
                              content: accumulatedContent,
                              sources: groundingSources.length > 0 ? groundingSources : undefined,
                              isStreaming: true,
                            }
                          : m
                      ),
                    };
                  })
                );
              } catch (err: any) {
                if (err.message && !err.message.includes("JSON")) {
                  throw err;
                }
              }
            }
          }
        }
      }

      // Mark streaming completed
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSessionId) return s;
          return {
            ...s,
            messages: s.messages.map((m) =>
              m.id === assistantMessageId
                ? {
                    ...m,
                    content: accumulatedContent || "Response completed.",
                    sources: groundingSources.length > 0 ? groundingSources : undefined,
                    isStreaming: false,
                  }
                : m
            ),
          };
        })
      );

      // If auto-speech is turned on, speak response
      if (settings.autoSpeechResponse && accumulatedContent) {
        handleSpeakToggle(assistantMessageId, accumulatedContent);
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Stream aborted by user.");
      } else {
        console.error("Chat generation failed:", err);
        const errorMsg = err.message || "Failed to generate response. Please try again.";

        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== activeSessionId) return s;
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMessageId
                  ? {
                      ...m,
                      content: errorMsg,
                      isError: true,
                      isStreaming: false,
                    }
                  : m
              ),
            };
          })
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // Retry previous assistant message
  const handleRetry = (assistantMsgId: string) => {
    if (!activeSession) return;
    const msgIndex = activeSession.messages.findIndex((m) => m.id === assistantMsgId);
    if (msgIndex <= 0) return;

    const previousUserMsg = activeSession.messages[msgIndex - 1];
    if (previousUserMsg && previousUserMsg.role === "user") {
      // Remove the assistant message and re-send
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSessionId) return s;
          return {
            ...s,
            messages: s.messages.filter((m) => m.id !== assistantMsgId),
          };
        })
      );

      handleSendMessage(previousUserMsg.content, previousUserMsg.attachments || []);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
      {/* History Sidebar */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onTogglePinSession={handleTogglePinSession}
        onClearAllSessions={handleClearAllSessions}
        onOpenSettings={() => setIsSettingsOpen(true)}
        theme={settings.theme}
        onToggleTheme={(theme: ThemeMode) => setSettings({ ...settings, theme })}
        isOpen={isSidebarOpen}
        onToggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Header */}
        <Header
          session={activeSession}
          settings={settings}
          onUpdateSettings={(newVals) => setSettings({ ...settings, ...newVals })}
          onUpdateSessionModel={handleUpdateSessionModel}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          isSidebarOpen={isSidebarOpen}
        />

        {/* Message Feed / Empty State */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col scroll-smooth">
          {messages.length === 0 ? (
            <EmptyChatState
              onSelectPrompt={(prompt) => handleSendMessage(prompt, [])}
            />
          ) : (
            <div className="flex-1 pb-4">
              {messages.map((message) => (
                <ChatMessageItem
                  key={message.id}
                  message={message}
                  isSpeaking={isSpeaking && speakingMessageId === message.id}
                  onSpeakToggle={handleSpeakToggle}
                  onRetry={handleRetry}
                />
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Floating Input Area */}
        <div className="bg-gradient-to-t from-zinc-50 via-zinc-50/95 to-transparent dark:from-zinc-950 dark:via-zinc-950/95 dark:to-transparent pt-3">
          <ChatInput
            onSendMessage={handleSendMessage}
            onStopGeneration={handleStopGeneration}
            isStreaming={isStreaming}
          />
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => setSettings(newSettings)}
        sessions={sessions}
        onClearAllSessions={handleClearAllSessions}
      />
    </div>
  );
}
