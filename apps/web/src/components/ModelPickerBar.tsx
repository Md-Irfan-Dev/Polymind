"use client";

import {
  ChevronDown,
  Columns,
  Download,
  LayoutGrid,
  Layers,
  LogIn,
  PanelLeft,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAppAuth } from "@/components/AuthProvider";
import type { LayoutMode } from "@/lib/types";

interface ModelPickerBarProps {
  layoutMode: LayoutMode;
  sidebarOpen?: boolean;
  hasTurns?: boolean;
  onToggleSidebar?: () => void;
  onSelectLayoutMode: (mode: LayoutMode) => void;
  onExportChat?: (format: "markdown" | "json") => void;
}

export function ModelPickerBar({
  layoutMode,
  sidebarOpen,
  hasTurns,
  onToggleSidebar,
  onSelectLayoutMode,
  onExportChat,
}: ModelPickerBarProps) {
  const { isLoaded, isSignedIn } = useAppAuth();
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="shrink-0 border-b border-white/[0.08] bg-[#0A0A0A] px-4 py-2 z-20">
      <div className="flex items-center justify-between gap-2.5">
        {/* Left side: Sidebar toggle */}
        <div className="flex items-center gap-2">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className={`rounded-lg border p-1.5 transition duration-150 ${
                !sidebarOpen
                  ? "bg-white/[0.08] border-white/[0.16] text-[#F4F4F5]"
                  : "bg-[#141416] border-white/[0.08] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5]"
              }`}
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Right side: Layout switcher (+ Export / Sign In when applicable) */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#141416] p-0.5 text-xs text-[#71717A]">
            <button
              type="button"
              onClick={() => onSelectLayoutMode("columns")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition duration-150 ${
                layoutMode === "columns"
                  ? "bg-white/[0.1] text-[#F4F4F5]"
                  : "hover:text-[#A1A1AA]"
              }`}
              title="Side-by-Side Columns: all models stay in 1 horizontal line"
            >
              <Columns className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Columns</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLayoutMode("grid")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition duration-150 ${
                layoutMode === "grid"
                  ? "bg-white/[0.1] text-[#F4F4F5]"
                  : "hover:text-[#A1A1AA]"
              }`}
              title="Grid View: multi-row with compact equal-height cards"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLayoutMode("tabs")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition duration-150 ${
                layoutMode === "tabs"
                  ? "bg-white/[0.1] text-[#F4F4F5]"
                  : "hover:text-[#A1A1AA]"
              }`}
              title="Tabbed Focus View: inspect one model at full width"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tabs</span>
            </button>
          </div>

          {hasTurns && onExportChat && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#141416] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition duration-150 hover:border-white/[0.16] hover:text-[#F4F4F5]"
                title="Export Conversation"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Export</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
              {exportOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-white/[0.08] bg-[#121212] p-1.5 shadow-2xl z-50">
                  <button
                    type="button"
                    onClick={() => {
                      onExportChat("markdown");
                      setExportOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150"
                  >
                    <span>📄</span>
                    <span>Export Markdown (.md)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExportChat("json");
                      setExportOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150"
                  >
                    <span>📦</span>
                    <span>Export JSON (.json)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {isLoaded && !isSignedIn && (
            <Link
              href="/sign-in"
              className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
              title="Sign in to unlock model broadcasting"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
