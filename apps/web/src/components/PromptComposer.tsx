"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  AudioLines,
  Check,
  ChevronDown,
  Database,
  Lock,
  LogIn,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react";
import { useAppAuth } from "@/components/AuthProvider";
import { ModelIcon } from "@/components/ModelIcon";
import { getModelDisplayName } from "@/lib/models";
import type { ModelInfo } from "@/lib/types";

interface PromptComposerProps {
  value: string;
  isStreaming: boolean;
  isBoosting: boolean;
  canUndoBoost?: boolean;
  models: ModelInfo[];
  selectedModels: string[];
  activeKbCount: number;
  systemPrompt: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  onBoost: () => void;
  onUndoBoost?: () => void;
  onToggleModel: (modelId: string) => void;
  onAddCustomModel: (modelId: string) => void;
  onOpenKnowledgeModal: () => void;
  onUpdateSystemPrompt: (value: string) => void;
  onNewChat?: () => void;
}

export function PromptComposer({
  value,
  isStreaming,
  isBoosting,
  canUndoBoost = false,
  models,
  selectedModels,
  activeKbCount,
  systemPrompt,
  onChange,
  onSend,
  onStop,
  onBoost,
  onUndoBoost,
  onToggleModel,
  onAddCustomModel,
  onOpenKnowledgeModal,
  onUpdateSystemPrompt,
  onNewChat,
}: PromptComposerProps) {
  const { isLoaded, isSignedIn } = useAppAuth();
  const [isListening, setIsListening] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [sysEditorOpen, setSysEditorOpen] = useState(false);
  const [customId, setCustomId] = useState("");
  const [slashOpen, setSlashOpen] = useState(false);
  const recognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Global Ctrl+/ shortcut to toggle Model Selector (matches "Select Model Ctrl+/")
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        setModelMenuOpen((prev) => !prev);
        setModeMenuOpen(false);
        setSlashOpen(false);
      } else if (e.key === "Escape") {
        setModelMenuOpen(false);
        setModeMenuOpen(false);
        setSlashOpen(false);
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setModelMenuOpen(false);
        setModeMenuOpen(false);
        setSlashOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-resize textarea height cleanly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || "en-US";

      recognition.onresult = (event: any) => {
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript;
          }
        }
        if (finalChunk.trim()) {
          const textToAdd = finalChunk.trim();
          onChange(value ? `${value} ${textToAdd}` : textToAdd);
        }
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handleTextChange = (nextVal: string) => {
    onChange(nextVal);
    setSlashOpen(nextVal.startsWith("/") && !nextVal.includes(" "));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && value.trim()) {
        if (isListening && recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            // ignore
          }
          setIsListening(false);
        }
        setSlashOpen(false);
        onSend();
      }
    }
  };

  const handleAddCustom = () => {
    const trimmed = customId.trim();
    if (!trimmed) return;
    onAddCustomModel(trimmed);
    setCustomId("");
  };

  const primaryModelId = selectedModels[0];
  const primaryModelName = primaryModelId
    ? getModelDisplayName(primaryModelId, models)
    : "Select Model";
  const extraCount = selectedModels.length > 1 ? selectedModels.length - 1 : 0;

  if (isLoaded && !isSignedIn) {
    return (
      <div className="shrink-0 z-20 bg-[#0A0A0A] px-3 py-3 sm:px-6 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-4xl rounded-[22px] border border-white/[0.1] bg-[#141416] p-3.5 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]">
                <Lock className="h-4 w-4" />
              </div>
              <div className="text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs font-medium text-[#F4F4F5]">Guest Preview Mode</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
                    Sample prompts active
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-0.5">
                  Sign in to broadcast custom prompts simultaneously across Gemini, Groq, and OpenRouter.
                </p>
              </div>
            </div>

            <Link
              href="/sign-in"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 z-20 bg-[#0A0A0A] px-2.5 py-2.5 sm:px-6 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div ref={containerRef} className="relative mx-auto max-w-4xl">
        {/* Optional Inline System Prompt Drawer */}
        {sysEditorOpen && (
          <div className="mb-2 rounded-2xl border border-white/[0.1] bg-[#141416] p-3 shadow-2xl">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#A1A1AA] flex items-center gap-1.5">
                <SlidersHorizontal className="h-3 w-3 text-[#6366F1]" />
                System Instructions
              </span>
              <button
                type="button"
                onClick={() => setSysEditorOpen(false)}
                className="text-[11px] text-[#71717A] hover:text-[#F4F4F5]"
              >
                Done
              </button>
            </div>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => onUpdateSystemPrompt(e.target.value)}
              placeholder="Optional persona / instructions applied to all models..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#181818] px-3 py-2 text-xs text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.18] focus:outline-none"
            />
          </div>
        )}

        {/* Slash Actions Menu ("/ for actions") */}
        {slashOpen && (
          <div className="absolute bottom-full left-0 mb-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-white/[0.1] bg-[#141416] p-1.5 shadow-2xl z-40">
            <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
              Quick Actions
            </div>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setSlashOpen(false);
                setModelMenuOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#818CF8]" />
                Select AI Models
              </span>
              <span className="text-[10px] text-[#71717A]">Ctrl+/</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setSlashOpen(false);
                onOpenKnowledgeModal();
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-emerald-400" />
                Attach Knowledge Base
              </span>
              <span className="text-[10px] text-[#71717A]">RAG</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setSlashOpen(false);
                setSysEditorOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#A1A1AA]" />
                System Instructions
              </span>
              <span className="text-[10px] text-[#71717A]">Persona</span>
            </button>
            {onNewChat && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setSlashOpen(false);
                  onNewChat();
                }}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
              >
                <span className="flex items-center gap-2">
                  <Plus className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  New Chat Thread
                </span>
                <span className="text-[10px] text-[#71717A]">Clear</span>
              </button>
            )}
          </div>
        )}

        {/* Model Selector Popover */}
        {modelMenuOpen && (
          <div className="absolute bottom-full left-0 mb-2 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-white/[0.1] bg-[#141416] shadow-2xl z-40 overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101012] px-3.5 py-2.5">
              <span className="text-xs font-medium text-[#F4F4F5]">
                Select Models ({selectedModels.length}/6)
              </span>
              <button
                type="button"
                onClick={() => setModelMenuOpen(false)}
                className="rounded-md px-1.5 py-0.5 text-[11px] text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5]"
              >
                Done
              </button>
            </div>

            <div className="max-h-72 space-y-1 overflow-y-auto p-2">
              {models.map((m) => {
                const selected = selectedModels.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onToggleModel(m.id)}
                    className={`flex w-full items-start justify-between rounded-xl border p-2 text-left text-xs transition ${
                      selected
                        ? "border-white/[0.14] bg-white/[0.06] text-[#F4F4F5]"
                        : "border-transparent text-[#A1A1AA] hover:bg-white/[0.03] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <div className="pr-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-medium">
                        <ModelIcon modelId={m.id} className="h-3.5 w-3.5 shrink-0 rounded-sm" />
                        <span className="truncate">{m.name}</span>
                        {m.has_free_tier && (
                          <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] text-emerald-400">
                            Free
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#71717A] line-clamp-1 pl-5">
                        {m.description}
                      </p>
                    </div>
                    <div
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                        selected
                          ? "border-white bg-white text-black"
                          : "border-white/[0.16] bg-[#181818]"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-1.5 border-t border-white/[0.08] bg-[#101012] p-2">
              <input
                value={customId}
                onChange={(e) => setCustomId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCustom()}
                placeholder="Custom model ID (e.g. openrouter/...)"
                className="flex-1 rounded-lg border border-white/[0.08] bg-[#181818] px-2.5 py-1.5 text-[11px] text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.2] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustom}
                className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0A0A0A] hover:bg-[#E4E4E7]"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Main Reference-Style Rounded Composer Box */}
        <div className="rounded-[22px] border border-white/[0.1] bg-[#141416] px-3 pt-3 pb-2 sm:px-4 sm:pt-3.5 sm:pb-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-colors duration-150 focus-within:border-white/[0.18]">
          {/* Top Input Row */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => handleTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything, / for actions"
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#F4F4F5] placeholder-[#8E8E93] focus:outline-none min-h-[28px] max-h-[160px]"
          />

          {/* Bottom Toolbar Row */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            {/* Left Controls: + Attach & Model Selector */}
            <div className="flex flex-1 min-w-0 items-center gap-1 sm:gap-2 overflow-hidden">
              {/* + Button (Attach Docs / Knowledge Base) */}
              <button
                type="button"
                onClick={onOpenKnowledgeModal}
                className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                title={
                  activeKbCount > 0
                    ? `${activeKbCount} Knowledge Base active — click to manage`
                    : "Attach documents / Knowledge Base"
                }
              >
                <Plus className="h-4 w-4" />
                {activeKbCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#141416]" />
                )}
              </button>

              {/* Model Selector Trigger with Hover Tooltip ("Select Model Ctrl+/") */}
              <div className="relative group flex-1 min-w-0">
                <div className="pointer-events-none absolute -top-9 left-0 hidden md:group-hover:flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.12] bg-[#1C1C1F] px-2.5 py-1 text-[11px] font-medium text-[#E4E4E7] shadow-lg">
                  <span>Select Model</span>
                  <span className="text-[#71717A] font-mono text-[10px]">Ctrl+/</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModelMenuOpen((v) => !v);
                    setModeMenuOpen(false);
                  }}
                  className="flex max-w-full items-center gap-1 rounded-lg px-1.5 sm:px-2 py-1 text-xs font-medium transition hover:bg-white/[0.06] min-w-0"
                >
                  <span className="truncate text-[#818CF8]">
                    {primaryModelName}
                  </span>
                  {extraCount > 0 && (
                    <span className="text-[#71717A] shrink-0">+{extraCount}</span>
                  )}
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-[#71717A] transition-transform duration-150 ${
                      modelMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Right Controls: Undo Boost (when active), Auto/Mode Dropdown, Mic, Circular White Action Button */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {canUndoBoost && onUndoBoost && !isStreaming && (
                <button
                  type="button"
                  onClick={onUndoBoost}
                  className="flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2 py-1 text-[11px] font-medium text-indigo-300 transition hover:bg-indigo-500/20"
                  title="Restore original prompt before Prompt Boost"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Undo Boost</span>
                </button>
              )}
              {/* Auto / Mode Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setModeMenuOpen((v) => !v);
                    setModelMenuOpen(false);
                  }}
                  className="flex items-center gap-1 sm:gap-1.5 rounded-lg px-1.5 sm:px-2.5 py-1 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                  title="Broadcast & Prompt options"
                >
                  <Shield className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  <span className="hidden sm:inline">{isBoosting ? "Boosting..." : "Auto"}</span>
                  <ChevronDown className="h-3 w-3 text-[#71717A]" />
                </button>

                {modeMenuOpen && (
                  <div className="absolute bottom-full right-0 mb-2 w-52 rounded-2xl border border-white/[0.1] bg-[#141416] p-1.5 shadow-2xl z-40">
                    <button
                      type="button"
                      disabled={isBoosting || isStreaming || !value.trim()}
                      onClick={() => {
                        setModeMenuOpen(false);
                        onBoost();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-[#818CF8]" />
                      <span>Prompt Boost</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModeMenuOpen(false);
                        setSysEditorOpen((v) => !v);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#A1A1AA]" />
                      <span>System Instructions</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModeMenuOpen(false);
                        onOpenKnowledgeModal();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-white/[0.06]"
                    >
                      <Database className="h-3.5 w-3.5 text-emerald-400" />
                      <span>RAG Knowledge ({activeKbCount})</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Microphone Button */}
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={isStreaming}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                  isListening
                    ? "bg-red-500/15 text-red-400"
                    : "text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                } disabled:opacity-40`}
                title={isListening ? "Listening... Click to stop" : "Voice input"}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              {/* Circular White Send / Wave / Stop Button */}
              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStop}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600 shadow-sm"
                  title="Stop generating"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : value.trim() ? (
                <button
                  type="button"
                  onClick={onSend}
                  disabled={selectedModels.length === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0A0A0A] transition hover:bg-[#E4E4E7] disabled:opacity-30 shadow-sm"
                  title="Send prompt"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0A0A0A] transition hover:bg-[#E4E4E7] shadow-sm"
                  title="Voice / Live prompt"
                >
                  <AudioLines className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
