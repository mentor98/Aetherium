import React, { useState } from "react";
import {
  Plus,
  MessageSquare,
  Pin,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Laptop,
  Download,
  Bot,
  PanelLeftClose,
  PanelLeft
} from "lucide-react";
import { ChatSession, ThemeMode } from "../types";
import { exportSessionToMarkdown, downloadFile } from "../lib/storage";

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onTogglePinSession: (id: string) => void;
  onClearAllSessions: () => void;
  onOpenSettings: () => void;
  theme: ThemeMode;
  onToggleTheme: (theme: ThemeMode) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  isDark?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onRenameSession,
  onTogglePinSession,
  onClearAllSessions,
  onOpenSettings,
  theme,
  onToggleTheme,
  isOpen,
  onToggleOpen,
  isDark = true,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const handleStartRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveRename = (sessionId: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editTitle.trim()) {
      onRenameSession(sessionId, editTitle.trim());
    }
    setEditingSessionId(null);
  };

  const handleExportSession = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    const md = exportSessionToMarkdown(session);
    downloadFile(md, `${session.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.md`, "text/markdown");
  };

  // Filter sessions by search query
  const filteredSessions = sessions.filter((s) => {
    const q = searchQuery.toLowerCase();
    const titleMatch = s.title.toLowerCase().includes(q);
    const messageMatch = s.messages.some((m) => m.content.toLowerCase().includes(q));
    return titleMatch || messageMatch;
  });

  const pinnedSessions = filteredSessions.filter((s) => s.pinned);
  const unpinnedSessions = filteredSessions.filter((s) => !s.pinned);

  const getThemeIcon = () => {
    if (theme === "dark") return <Moon className="w-4 h-4" />;
    if (theme === "light") return <Sun className="w-4 h-4" />;
    return <Laptop className="w-4 h-4" />;
  };

  const cycleTheme = () => {
    if (theme === "dark") onToggleTheme("light");
    else if (theme === "light") onToggleTheme("system");
    else onToggleTheme("dark");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onToggleOpen}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col w-[280px] bg-[#121212] border-r border-white/5 text-gray-300 transition-transform duration-200 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 md:w-0 md:overflow-hidden md:border-r-0"
        }`}
      >
        {/* Top Brand Header */}
        <div className="p-6 pb-4 border-b border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.4)]">
                <span className="text-white font-bold text-xs tracking-wider">AI</span>
              </div>
              <div>
                <h1 className="text-lg font-serif italic text-white tracking-wide">Aetherium</h1>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleOpen}
              title="Close sidebar"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 md:hidden"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onNewSession}
            className="w-full py-3 px-4 rounded-xl border border-white/10 bg-white/5 text-sm font-medium hover:bg-white/10 text-white flex items-center gap-2 justify-center transition-all cursor-pointer active:scale-98 shadow-xs"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>New Dialogue</span>
          </button>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dialogues..."
              className="w-full pl-8 pr-7 py-2 text-xs bg-white/5 border border-white/10 rounded-xl text-gray-200 placeholder-gray-500 focus:outline-hidden focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 p-0.5 text-gray-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Dialogue History List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-xs">
          {/* Pinned Section */}
          {pinnedSessions.length > 0 && (
            <div className="space-y-1.5">
              <p className="px-2 text-[10px] uppercase tracking-widest text-gray-500 font-semibold flex items-center gap-1.5">
                <Pin className="w-3 h-3 text-cyan-400 fill-cyan-400/20" />
                <span>Pinned Dialogues</span>
              </p>
              {pinnedSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  isActive={session.id === activeSessionId}
                  isEditing={editingSessionId === session.id}
                  editTitle={editTitle}
                  setEditTitle={setEditTitle}
                  onSelect={() => onSelectSession(session.id)}
                  onStartRename={(e) => handleStartRename(session, e)}
                  onSaveRename={(e) => handleSaveRename(session.id, e)}
                  onCancelRename={() => setEditingSessionId(null)}
                  onDelete={() => onDeleteSession(session.id)}
                  onTogglePin={() => onTogglePinSession(session.id)}
                  onExport={(e) => handleExportSession(session, e)}
                />
              ))}
            </div>
          )}

          {/* All Chats Section */}
          <div className="space-y-1.5">
            <div className="px-2 flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
                Recent History
              </p>
              <span className="text-[10px] text-gray-600 font-mono">{unpinnedSessions.length}</span>
            </div>

            {unpinnedSessions.length === 0 && pinnedSessions.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-30 text-gray-400" />
                <p className="text-xs text-gray-400 font-medium">No dialogues recorded</p>
                <p className="text-[11px] text-gray-600 mt-1">Initiate a dialogue above</p>
              </div>
            ) : (
              unpinnedSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  isActive={session.id === activeSessionId}
                  isEditing={editingSessionId === session.id}
                  editTitle={editTitle}
                  setEditTitle={setEditTitle}
                  onSelect={() => onSelectSession(session.id)}
                  onStartRename={(e) => handleStartRename(session, e)}
                  onSaveRename={(e) => handleSaveRename(session.id, e)}
                  onCancelRename={() => setEditingSessionId(null)}
                  onDelete={() => onDeleteSession(session.id)}
                  onTogglePin={() => onTogglePinSession(session.id)}
                  onExport={(e) => handleExportSession(session, e)}
                />
              ))
            )}
          </div>
        </div>

        {/* Bottom Footer User Profile & Controls */}
        <div className="p-4 border-t border-white/5 bg-[#121212] space-y-2">
          {/* User profile banner matching theme */}
          <div className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-white/5 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-xs font-semibold text-gray-300">
              JV
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">Julian Vane</p>
              <p className="text-[10px] text-gray-500">Pro Plan Active</p>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              title="System Preferences"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-white/5">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Current theme: ${theme}. Click to switch.`}
              className="flex items-center gap-2 px-2 py-1 rounded-lg text-[11px] text-gray-400 hover:text-white transition-colors"
            >
              {getThemeIcon()}
              <span className="capitalize">{theme} Theme</span>
            </button>

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Are you sure you want to clear all dialogue history?")) {
                    onClearAllSessions();
                  }
                }}
                className="flex items-center gap-1 px-2 py-1 text-[11px] text-gray-500 hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  setEditTitle: (val: string) => void;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e?: React.FormEvent) => void;
  onCancelRename: () => void;
  onDelete: () => void;
  onTogglePin: () => void;
  onExport: (e: React.MouseEvent) => void;
}

const SessionItem: React.FC<SessionItemProps> = ({
  session,
  isActive,
  isEditing,
  editTitle,
  setEditTitle,
  onSelect,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onDelete,
  onTogglePin,
  onExport,
}) => {
  // Format relative timestamp
  const getRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
  };

  return (
    <div
      onClick={onSelect}
      className={`group relative p-3 rounded-lg cursor-pointer transition-all ${
        isActive
          ? "bg-white/5 border border-white/10 text-white shadow-xs"
          : "hover:bg-white/5 border border-transparent text-gray-400 hover:text-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <form onSubmit={onSaveRename} className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
                className="w-full px-2 py-1 text-xs bg-white/10 border border-white/20 rounded text-white focus:outline-hidden focus:border-cyan-400"
              />
              <button type="submit" className="p-0.5 text-cyan-400 hover:text-cyan-300">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={onCancelRename} className="p-0.5 text-gray-400 hover:text-gray-300">
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <>
              <p className={`truncate text-xs ${isActive ? "font-medium text-white" : "text-gray-300 group-hover:text-white"}`}>
                {session.title}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
                {getRelativeTime(session.updatedAt || session.createdAt)}
              </p>
            </>
          )}
        </div>

        {!isEditing && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin();
              }}
              title={session.pinned ? "Unpin dialogue" : "Pin dialogue"}
              className={`p-1 rounded hover:bg-white/10 ${
                session.pinned ? "text-cyan-400 opacity-100" : "text-gray-400 hover:text-white"
              }`}
            >
              <Pin className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onStartRename}
              title="Rename"
              className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
            >
              <Edit2 className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onExport}
              title="Export as Markdown"
              className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
            >
              <Download className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Delete dialogue"
              className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-rose-400"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
