import React, { useState } from "react";
import {
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  User,
  ExternalLink,
  FileText,
  FileCode,
  Image as ImageIcon,
  AlertCircle,
  File
} from "lucide-react";
import { ChatMessage, Attachment } from "../types";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatMessageItemProps {
  message: ChatMessage;
  isSpeaking: boolean;
  onSpeakToggle: (messageId: string, content: string) => void;
  onRetry?: (messageId: string) => void;
  onEditUserMessage?: (content: string, attachments?: Attachment[]) => void;
  isDark?: boolean;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  isSpeaking,
  onSpeakToggle,
  onRetry,
  onEditUserMessage,
  isDark = true,
}) => {
  const [copied, setCopied] = useState(false);
  const [selectedImageModal, setSelectedImageModal] = useState<string | null>(null);

  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const getAttachmentIcon = (type: Attachment["type"]) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-4 h-4 text-sky-500" />;
      case "code":
        return <FileCode className="w-4 h-4 text-emerald-500" />;
      case "document":
        return <FileText className="w-4 h-4 text-amber-500" />;
      default:
        return <File className="w-4 h-4 text-purple-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div
      className={`group w-full py-6 px-4 sm:px-8 transition-colors ${
        isUser
          ? "bg-transparent"
          : "bg-white/[0.02] border-y border-white/5"
      }`}
    >
      <div className="max-w-3xl mx-auto flex items-start gap-4">
        {/* Avatar */}
        {isUser ? (
          <div className="shrink-0 w-8 h-8 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-gray-400">
            <User className="w-4 h-4" />
          </div>
        ) : (
          <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.4)]">
            <span className="text-white font-bold text-xs">A</span>
          </div>
        )}

        {/* Content Container */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header subhead & actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <p
                className={`text-xs font-semibold uppercase tracking-tighter ${
                  isUser ? "text-gray-500" : "text-cyan-500"
                }`}
              >
                {isUser ? "User" : "Aetherium Assistant"}
              </p>
              <span className="text-[10px] text-gray-600 font-mono">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            {/* Quick Actions (visible on hover / focus) */}
            <div className="flex items-center gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleCopy}
                title="Copy response"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => onSpeakToggle(message.id, message.content)}
                title={isSpeaking ? "Mute speech" : "Read aloud"}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isSpeaking
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                    : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-cyan-400 border-white/5"
                }`}
              >
                {isSpeaking ? (
                  <VolumeX className="w-3.5 h-3.5 animate-pulse" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              {!isUser && onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message.id)}
                  title="Regenerate"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Attachments preview */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 pb-1">
              {message.attachments.map((file) => {
                const isImg = file.type === "image";
                return (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 p-1.5 px-2.5 rounded-xl border border-white/10 bg-white/5 text-xs text-gray-200 max-w-xs transition-colors"
                  >
                    {isImg && file.previewUrl ? (
                      <button
                        type="button"
                        onClick={() => setSelectedImageModal(file.previewUrl || null)}
                        className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/10 hover:opacity-80"
                      >
                        <img
                          src={file.previewUrl}
                          alt={file.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ) : (
                      <div className="p-1 rounded bg-cyan-500/10 text-cyan-400 shrink-0">
                        {getAttachmentIcon(file.type)}
                      </div>
                    )}
                    <div className="min-w-0 pr-1">
                      <p className="font-medium truncate text-xs">{file.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Message Body */}
          {message.isError ? (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-950/30 border border-rose-900/50 text-rose-300 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium">Generation Interrupted</p>
                <p className="text-xs leading-relaxed opacity-90">{message.content}</p>
              </div>
            </div>
          ) : isUser ? (
            <div className="text-lg leading-relaxed text-gray-200 whitespace-pre-wrap">
              {message.content}
            </div>
          ) : (
            <div className="relative text-gray-300 leading-relaxed text-[16px] sm:text-[17px]">
              <MarkdownRenderer content={message.content} isDark={true} />
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 ml-1.5 align-middle bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse rounded-xs" />
              )}
            </div>
          )}

          {/* Grounding Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
              <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                <span>Verified Data Sources</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white/5 hover:bg-white/10 text-cyan-400 hover:text-cyan-300 transition-colors border border-white/10 hover:border-cyan-500/30 max-w-xs truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0 text-cyan-500" />
                    <span className="truncate">{source.title || new URL(source.uri).hostname}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Zoom Modal */}
      {selectedImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedImageModal(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-transparent">
            <img
              src={selectedImageModal}
              alt="Enlarged preview"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border border-zinc-700"
            />
          </div>
        </div>
      )}
    </div>
  );
};
