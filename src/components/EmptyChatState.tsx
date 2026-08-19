import React from "react";
import {
  Sparkles,
  Code2,
  Lightbulb,
  FileSearch,
  Compass,
  Mic,
  Volume2,
  FileUp,
  Moon
} from "lucide-react";
import { QUICK_STARTER_PROMPTS } from "../lib/constants";

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
  isDark?: boolean;
}

export const EmptyChatState: React.FC<EmptyChatStateProps> = ({ onSelectPrompt, isDark = true }) => {
  const getPromptIcon = (iconName: string) => {
    switch (iconName) {
      case "Code2":
        return <Code2 className="w-5 h-5 text-blue-500" />;
      case "Lightbulb":
        return <Lightbulb className="w-5 h-5 text-amber-500" />;
      case "FileSearch":
        return <FileSearch className="w-5 h-5 text-emerald-500" />;
      default:
        return <Compass className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 max-w-3xl mx-auto w-full text-center">
      {/* Hero Title with Sophisticated Dark typography */}
      <div className="space-y-4 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Gemini Intelligence Matrix</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif text-white tracking-tight leading-tight">
          What shall we examine with <span className="italic text-cyan-400">Aetherium</span>?
        </h1>
        <p className="text-sm sm:text-base text-gray-400 max-w-lg mx-auto leading-relaxed">
          Synthesize deep research, script complex algorithms, parse uploaded documents, or conduct dialogues via live speech streams.
        </p>
      </div>

      {/* Feature Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs bg-white/5 text-gray-300 border border-white/10">
          <FileUp className="w-3.5 h-3.5 text-cyan-400" />
          <span>Multimodal File Parsing</span>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs bg-white/5 text-gray-300 border border-white/10">
          <Mic className="w-3.5 h-3.5 text-cyan-400" />
          <span>Voice Speech Input</span>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs bg-white/5 text-gray-300 border border-white/10">
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Neural Speech Narration</span>
        </div>
      </div>

      {/* Quick Starter Prompts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full text-left">
        {QUICK_STARTER_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectPrompt(item.prompt)}
            className="group p-4 rounded-2xl border transition-all duration-200 bg-white/5 border-white/10 hover:border-cyan-500/50 hover:bg-white/[0.08] text-left flex flex-col justify-between cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                {item.category}
              </span>
              <div className="p-1.5 rounded-lg bg-white/5 group-hover:bg-cyan-500/20 text-gray-400 group-hover:text-cyan-400 transition-colors">
                {getPromptIcon(item.icon)}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-white group-hover:text-cyan-300 transition-colors">
                {item.title}
              </p>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                {item.prompt}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
