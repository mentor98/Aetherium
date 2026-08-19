import React, { useState } from "react";
import {
  PanelLeft,
  ChevronDown,
  Download,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Share2,
  Sparkles,
  Bot,
  Globe
} from "lucide-react";
import { ChatSession, ModelOption, AppSettings } from "../types";
import { AVAILABLE_MODELS } from "../lib/constants";
import { exportSessionToMarkdown, downloadFile } from "../lib/storage";

interface HeaderProps {
  session?: ChatSession;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onUpdateSessionModel: (modelId: string) => void;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  isSidebarOpen: boolean;
  isDark?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  session,
  settings,
  onUpdateSettings,
  onUpdateSessionModel,
  onToggleSidebar,
  onOpenSettings,
  isSidebarOpen,
  isDark = true,
}) => {
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  const currentModelId = session?.model || settings.defaultModel;
  const currentModel = AVAILABLE_MODELS.find((m) => m.id === currentModelId) || AVAILABLE_MODELS[0];

  const handleExportMarkdown = () => {
    if (!session) return;
    const md = exportSessionToMarkdown(session);
    downloadFile(
      md,
      `${(session.title || "chat_history").replace(/[^a-z0-9]/gi, "_").toLowerCase()}.md`,
      "text/markdown"
    );
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-8 border-b border-white/5 bg-[#0a0a0a]/90 backdrop-blur-md transition-colors">
      {/* Left side: Sidebar Toggle & Model Selector */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          title="Toggle dialogue history"
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Model Selector Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-full border border-white/10 hover:border-white/20 transition-all cursor-pointer shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse"></span>
            <span className="text-xs font-medium uppercase tracking-widest text-gray-300">
              {currentModel.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>

          {modelDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setModelDropdownOpen(false)}
              />
              <div className="absolute left-0 mt-2 w-72 p-2 rounded-2xl bg-[#121212] border border-white/10 shadow-2xl z-50 animate-fadeIn">
                <div className="px-3 py-2 border-b border-white/5 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                  Active Intelligence Engine
                </div>
                <div className="p-1 space-y-1 mt-1">
                  {AVAILABLE_MODELS.map((model) => (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => {
                        onUpdateSessionModel(model.id);
                        onUpdateSettings({ defaultModel: model.id });
                        setModelDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition-colors flex flex-col gap-0.5 ${
                        model.id === currentModelId
                          ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-medium"
                          : "text-gray-300 hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white">{model.name}</span>
                        {model.isDefault && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-gray-400 font-mono tracking-wider uppercase">
                            Default
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-gray-400 line-clamp-1">
                        {model.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Center: Session Title */}
      <div className="hidden md:flex items-center justify-center flex-1 max-w-md px-4">
        <h1 className="text-xs font-medium text-gray-400 tracking-wide truncate">
          {session?.title || "New Dialogue"}
        </h1>
      </div>

      {/* Right side: Quick Action Toggles */}
      <div className="flex items-center gap-2">
        {/* Auto Speech Output Toggle */}
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({
              autoSpeechResponse: !settings.autoSpeechResponse,
            })
          }
          title={
            settings.autoSpeechResponse
              ? "Auto Speech Narration is ON"
              : "Auto Speech Narration is OFF"
          }
          className={`p-2 rounded-lg transition-colors ${
            settings.autoSpeechResponse
              ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
              : "text-gray-400 hover:text-white hover:bg-white/5"
          }`}
        >
          {settings.autoSpeechResponse ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4 opacity-50" />
          )}
        </button>

        {/* Export chat button */}
        {session && session.messages.length > 0 && (
          <button
            type="button"
            onClick={handleExportMarkdown}
            title="Export dialogue to Markdown"
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
        )}

        {/* Settings button */}
        <button
          type="button"
          onClick={onOpenSettings}
          title="System Preferences"
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
