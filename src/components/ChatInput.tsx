import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Square,
  Paperclip,
  Mic,
  MicOff,
  X,
  Image as ImageIcon,
  FileCode,
  FileText,
  File,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { Attachment } from "../types";
import { generateId } from "../lib/storage";
import { voiceInputManager } from "../lib/speech";

interface ChatInputProps {
  onSendMessage: (content: string, attachments: Attachment[]) => void;
  onStopGeneration: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  isDark?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onStopGeneration,
  isStreaming,
  disabled = false,
  isDark = true,
}) => {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [interimVoiceText, setInterimVoiceText] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea as user types
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = () => {
    if (isStreaming) {
      onStopGeneration();
      return;
    }

    const trimmed = input.trim();
    if (!trimmed && attachments.length === 0) return;

    onSendMessage(trimmed, attachments);
    setInput("");
    setAttachments([]);
    setInterimVoiceText("");

    if (isRecording) {
      voiceInputManager.stop();
      setIsRecording(false);
    }

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Process selected or dropped files
  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newAttachments: Attachment[] = [];

    for (const file of fileArray) {
      // Max file size 20MB
      if (file.size > 20 * 1024 * 1024) {
        alert(`File ${file.name} is larger than 20MB limit.`);
        continue;
      }

      let type: Attachment["type"] = "other";
      if (file.type.startsWith("image/")) {
        type = "image";
      } else if (
        file.type.includes("pdf") ||
        file.name.endsWith(".pdf") ||
        file.name.endsWith(".txt") ||
        file.name.endsWith(".md") ||
        file.name.endsWith(".csv")
      ) {
        type = "document";
      } else if (
        file.type.includes("javascript") ||
        file.type.includes("json") ||
        file.type.includes("html") ||
        file.name.match(/\.(ts|tsx|js|jsx|py|java|cpp|c|go|rs|css|scss|json|yaml|sql)$/i)
      ) {
        type = "code";
      }

      try {
        const base64DataUrl = await readFileAsDataURL(file);
        // Extract raw base64 data for Gemini API
        const base64Raw = base64DataUrl.split(",")[1];

        newAttachments.push({
          id: generateId(),
          name: file.name,
          size: file.size,
          type,
          mimeType: file.type || "application/octet-stream",
          data: base64Raw,
          previewUrl: type === "image" ? base64DataUrl : undefined,
        });
      } catch (err) {
        console.error("Failed to read file", file.name, err);
      }
    }

    if (newAttachments.length > 0) {
      setAttachments((prev) => [...prev, ...newAttachments]);
    }
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Voice recording toggle
  const toggleVoiceRecording = () => {
    setVoiceError(null);
    if (isRecording) {
      voiceInputManager.stop();
      setIsRecording(false);
      setInterimVoiceText("");
    } else {
      const started = voiceInputManager.start(
        (transcript, isFinal) => {
          if (isFinal) {
            setInput((prev) => (prev ? prev + " " + transcript : transcript));
            setInterimVoiceText("");
          } else {
            setInterimVoiceText(transcript);
          }
        },
        (listening) => {
          setIsRecording(listening);
          if (!listening) setInterimVoiceText("");
        },
        (error) => {
          setVoiceError(`Microphone notice: ${error}`);
          setIsRecording(false);
        }
      );

      if (!started) {
        setVoiceError("Microphone not available or permission denied in iframe. You can open in new tab.");
      }
    }
  };

  const getAttachmentIcon = (type: Attachment["type"]) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-3.5 h-3.5 text-sky-500" />;
      case "code":
        return <FileCode className="w-3.5 h-3.5 text-emerald-500" />;
      case "document":
        return <FileText className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <File className="w-3.5 h-3.5 text-purple-500" />;
    }
  };

  const canSubmit = input.trim().length > 0 || attachments.length > 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-8 pb-6 pt-0">
      {/* Voice feedback / Error indicator */}
      {voiceError && (
        <div className="mb-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span>{voiceError}</span>
          </div>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            className="p-0.5 hover:opacity-75"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Real-time Voice Transcript Live Indicator */}
      {isRecording && (
        <div className="mb-2 p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 flex items-center justify-between animate-fadeIn shadow-lg">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.9)] animate-ping" />
              <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                Listening...
              </span>
            </div>
            <p className="text-xs text-gray-300 truncate italic">
              {interimVoiceText || "Speak clearly into your microphone..."}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleVoiceRecording}
            className="text-xs font-medium px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      )}

      {/* Main Input Container with Drag-and-Drop */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files);
          }
        }}
        className={`relative bg-white/5 border rounded-2xl p-2.5 transition-all shadow-xl ${
          isDraggingOver
            ? "border-cyan-400 ring-2 ring-cyan-500/30 bg-cyan-950/20"
            : "border-white/10 focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-500/30"
        }`}
      >
        {/* Attachment preview pills */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 px-3 py-2 border-b border-white/5 mb-2">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded text-[11px] font-medium tracking-wide max-w-xs"
              >
                {file.previewUrl ? (
                  <img
                    src={file.previewUrl}
                    alt={file.name}
                    className="w-4 h-4 rounded object-cover border border-cyan-500/40"
                  />
                ) : (
                  getAttachmentIcon(file.type)
                )}
                <span className="truncate max-w-[140px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(file.id)}
                  className="p-0.5 rounded-full hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Text Input area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={
            isRecording
              ? "Capturing voice stream..."
              : attachments.length > 0
              ? "Specify guidance for uploaded file..."
              : "Ask Aetherium anything..."
          }
          rows={2}
          className="w-full bg-transparent border-none focus:ring-0 focus:outline-hidden text-sm sm:text-[15px] p-3 text-gray-200 placeholder-gray-600 resize-none font-sans leading-relaxed"
        />

        {/* Bottom controls bar */}
        <div className="flex items-center justify-between p-2 pt-0">
          <div className="flex items-center gap-1">
            {/* File upload hidden input & button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files) processFiles(e.target.files);
                e.target.value = "";
              }}
              multiple
              accept="image/*,.pdf,.txt,.md,.csv,.json,.js,.ts,.tsx,.py,.html,.css"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach document or asset"
              className="p-2 text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Voice Input Button */}
            <button
              type="button"
              onClick={toggleVoiceRecording}
              title={isRecording ? "Terminate voice stream" : "Initiate voice input"}
              className={`p-2 transition-colors cursor-pointer ${
                isRecording
                  ? "text-cyan-400 animate-pulse"
                  : "text-gray-500 hover:text-white"
              }`}
            >
              {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>

          {/* Send / Stop Generation Action Button */}
          {isStreaming ? (
            <button
              type="button"
              onClick={onStopGeneration}
              title="Halt intelligence generation"
              className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-md cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Halt</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              disabled={!canSubmit || disabled}
              title="Invoke Gemini intelligence"
              className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                canSubmit && !disabled
                  ? "bg-white text-black hover:bg-cyan-400 hover:text-black shadow-md cursor-pointer active:scale-98"
                  : "bg-white/10 text-gray-500 cursor-not-allowed opacity-60"
              }`}
            >
              <span>Invoke</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Futuristic footer tagline */}
      <p className="text-center text-[10px] text-gray-600 mt-4 uppercase tracking-[0.2em]">
        Secured by End-to-End Quantum Encryption
      </p>
    </div>
  );
};
