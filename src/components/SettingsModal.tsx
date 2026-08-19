import React, { useState, useEffect } from "react";
import {
  X,
  Sliders,
  Sparkles,
  Volume2,
  Moon,
  Sun,
  Laptop,
  Download,
  Trash2,
  Globe,
  Play,
  Check
} from "lucide-react";
import { AppSettings, ChatSession, ThemeMode } from "../types";
import { AVAILABLE_MODELS, SYSTEM_PROMPT_PRESETS } from "../lib/constants";
import { textToSpeechManager } from "../lib/speech";
import { exportAllSessionsJSON, downloadFile } from "../lib/storage";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  sessions: ChatSession[];
  onClearAllSessions: () => void;
  isDark?: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  sessions,
  onClearAllSessions,
  isDark = true,
}) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [activeTab, setActiveTab] = useState<"model" | "speech" | "appearance" | "data">("model");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingTestAudio, setIsPlayingTestAudio] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setVoices(textToSpeechManager.getVoices());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePresetChange = (presetId: string) => {
    const preset = SYSTEM_PROMPT_PRESETS.find((p) => p.id === presetId);
    setLocalSettings((prev) => ({
      ...prev,
      systemInstructionPreset: presetId,
      customSystemInstruction: preset ? preset.prompt : prev.customSystemInstruction,
    }));
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  const handleTestSpeech = () => {
    if (isPlayingTestAudio) {
      textToSpeechManager.stop();
      setIsPlayingTestAudio(false);
      return;
    }

    setIsPlayingTestAudio(true);
    textToSpeechManager.speak(
      "Hello! This is a test of the speech synthesis audio output.",
      "test-speech",
      {
        voiceUri: localSettings.speechVoiceUri,
        rate: localSettings.speechRate,
        pitch: localSettings.speechPitch,
      },
      (speaking) => {
        setIsPlayingTestAudio(speaking);
      }
    );
  };

  const handleExportAll = () => {
    const json = exportAllSessionsJSON(sessions);
    downloadFile(json, `ai_chat_assistant_backup_${Date.now()}.json`, "application/json");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0d0d0d] border border-white/10 shadow-2xl overflow-hidden text-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Sliders className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-serif tracking-wide text-white">System Configuration</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-6 pt-2 border-b border-white/10 text-xs font-semibold gap-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("model")}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === "model"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Model & Parameters</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("speech")}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === "speech"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Voice & Narration</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("appearance")}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === "appearance"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Appearance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("data")}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === "data"
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Data Vault</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
          {/* TAB 1: MODEL & INTELLIGENCE */}
          {activeTab === "model" && (
            <div className="space-y-6">
              {/* Default Model */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  Primary Model Engine
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {AVAILABLE_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLocalSettings({ ...localSettings, defaultModel: m.id })}
                      className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        localSettings.defaultModel === m.id
                          ? "border-cyan-500 bg-cyan-500/10 text-white ring-1 ring-cyan-500/40"
                          : "border-white/10 bg-white/5 hover:border-white/20 text-gray-300"
                      }`}
                    >
                      <div>
                        <span className="font-semibold text-xs text-white">{m.name}</span>
                        <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                          {m.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Temperature Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                    Creativity & Temperature: {localSettings.temperature.toFixed(2)}
                  </label>
                  <span className="text-xs text-cyan-400 font-mono">
                    {localSettings.temperature <= 0.3
                      ? "Precise & Deterministic"
                      : localSettings.temperature <= 0.8
                      ? "Balanced Formulation"
                      : "Creative & Exploratory"}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={localSettings.temperature}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, temperature: parseFloat(e.target.value) })
                  }
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* System Prompt Persona Preset */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  Assistant Persona & System Instructions
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SYSTEM_PROMPT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetChange(preset.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        localSettings.systemInstructionPreset === preset.id
                          ? "border-cyan-500 bg-cyan-500/10 text-cyan-300 font-medium"
                          : "border-white/10 bg-white/5 text-gray-300 hover:border-white/20"
                      }`}
                    >
                      <p className="truncate font-medium">{preset.title}</p>
                      <p className="text-[10px] text-gray-400 font-normal truncate mt-0.5">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={localSettings.customSystemInstruction}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      customSystemInstruction: e.target.value,
                      systemInstructionPreset: "custom",
                    })
                  }
                  placeholder="Enter custom behavior instructions for the model..."
                  className="w-full mt-2 p-3 text-xs rounded-xl bg-white/5 border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-hidden focus:border-cyan-500/50"
                />
              </div>

              {/* Web Search Grounding Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <div>
                    <p className="text-xs font-semibold text-white">Google Search Grounding</p>
                    <p className="text-[11px] text-gray-400">
                      Enable real-time web knowledge with citations
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.enableGoogleSearch}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, enableGoogleSearch: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-400 accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 2: SPEECH & AUDIO */}
          {activeTab === "speech" && (
            <div className="space-y-6">
              {/* Auto Read Response Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div>
                  <p className="text-xs font-semibold text-white">Auto-Narrate AI Responses</p>
                  <p className="text-[11px] text-gray-400">
                    Automatically speak completed answers via speech synthesis
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={localSettings.autoSpeechResponse}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, autoSpeechResponse: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-400 accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Voice Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  Voice Synthesis Voice Profile
                </label>
                <select
                  value={localSettings.speechVoiceUri}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, speechVoiceUri: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200 focus:outline-hidden focus:border-cyan-500/50"
                >
                  <option value="" className="bg-zinc-900 text-gray-200">System Default Natural Voice</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI} className="bg-zinc-900 text-gray-200">
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              {/* Speech Speed Rate */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                    Speaking Rate: {localSettings.speechRate.toFixed(2)}x
                  </label>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.75"
                  step="0.05"
                  value={localSettings.speechRate}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, speechRate: parseFloat(e.target.value) })
                  }
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Speech Pitch */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                    Speaking Pitch: {localSettings.speechPitch.toFixed(2)}
                  </label>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.2"
                  step="0.05"
                  value={localSettings.speechPitch}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, speechPitch: parseFloat(e.target.value) })
                  }
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Test Voice Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleTestSpeech}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-cyan-400 border border-cyan-500/30 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isPlayingTestAudio ? "Stop Audio Sample" : "Test Voice Synthesis"}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: THEME & APPEARANCE */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  Visual Atmosphere
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setLocalSettings({ ...localSettings, theme: "dark" })}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      localSettings.theme === "dark"
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/40"
                        : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20"
                    }`}
                  >
                    <Moon className="w-5 h-5 text-cyan-400" />
                    <span className="text-xs font-semibold">Sophisticated Dark</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLocalSettings({ ...localSettings, theme: "light" })}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      localSettings.theme === "light"
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/40"
                        : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20"
                    }`}
                  >
                    <Sun className="w-5 h-5" />
                    <span className="text-xs font-semibold">Light Mode</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLocalSettings({ ...localSettings, theme: "system" })}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      localSettings.theme === "system"
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/40"
                        : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20"
                    }`}
                  >
                    <Laptop className="w-5 h-5" />
                    <span className="text-xs font-semibold">System Match</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DATA & BACKUP */}
          {activeTab === "data" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-white">
                    Export Chat History Archive
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Download a full JSON archive of all saved conversations ({sessions.length} chats).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-black hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON Archive</span>
                </button>
              </div>

              <div className="p-4 rounded-xl border border-rose-900/50 bg-rose-950/20 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-rose-400">
                    Purge All Data
                  </h3>
                  <p className="text-xs text-rose-300/70 mt-0.5">
                    Permanently delete all session trees and message records from local storage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Are you certain you want to erase all chat history?")) {
                      onClearAllSessions();
                      onClose();
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All Conversations</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            Dismiss
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-6 py-2 rounded-xl text-xs font-bold bg-white text-black hover:bg-cyan-400 transition-colors cursor-pointer shadow-md"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
