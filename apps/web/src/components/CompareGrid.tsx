"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Cpu,
  Crown,
  FastForward,
  Layers,
  Loader2,
  Lock,
  LogIn,
  Maximize2,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAppAuth } from "@/components/AuthProvider";
import { ModelIcon } from "@/components/ModelIcon";
import { GUEST_DEMO_PROMPTS, SHOWCASE_MODELS, getModelDisplayName } from "@/lib/models";
import type { Citation, LayoutMode, Message, ModelInfo, Turn } from "@/lib/types";

interface CompareGridProps {
  turns: Turn[];
  models: ModelInfo[];
  layoutMode?: LayoutMode;
  isLoading?: boolean;
  onSelectWinner: (turnId: string, messageId: string) => void;
  onOpenCitations: (citations: Citation[], activeId?: number) => void;
  onRetry?: (turnId: string, messageId: string, modelId: string) => void;
}

export function CompareGrid({
  turns,
  models,
  layoutMode = "columns",
  isLoading = false,
  onSelectWinner,
  onOpenCitations,
  onRetry,
}: CompareGridProps) {
  const { isLoaded, isSignedIn } = useAppAuth();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTabs, setActiveTabs] = useState<Record<string, string>>({});

  // Interactive Guest Demo State
  const [demoActive, setDemoActive] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string>(GUEST_DEMO_PROMPTS[0].id);
  const [simulatedTurn, setSimulatedTurn] = useState<Turn | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const simulationTimers = useRef<NodeJS.Timeout[]>([]);

  // Auto-scroll refs for conversation container
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const isUserNearBottomRef = useRef(true);
  const prevTurnsCountRef = useRef(turns.length);
  const [showJumpToBottom, setShowJumpToBottom] = useState(false);
  const [expandedCard, setExpandedCard] = useState<{ msg: Message; turnId: string } | null>(null);

  const handleContainerScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isUserNearBottomRef.current = distanceFromBottom < 140;
    setShowJumpToBottom(distanceFromBottom > 240);
  }, []);

  const handleJumpToBottom = useCallback(() => {
    isUserNearBottomRef.current = true;
    setShowJumpToBottom(false);
    bottomSentinelRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  useEffect(() => {
    const isNewTurn = turns.length > prevTurnsCountRef.current;
    prevTurnsCountRef.current = turns.length;

    if (turns.length === 0) return;

    if (isNewTurn) {
      isUserNearBottomRef.current = true;
      bottomSentinelRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      return;
    }

    if (isUserNearBottomRef.current) {
      const el = scrollContainerRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [turns]);

  const handleCopy = useCallback(async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }, []);

  const clearSimulationTimers = useCallback(() => {
    simulationTimers.current.forEach((t) => clearTimeout(t));
    simulationTimers.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearSimulationTimers();
    };
  }, [clearSimulationTimers]);

  // Start or switch simulated streaming demo
  const handleStartDemo = useCallback(
    (promptId: string, skipAnimation = false) => {
      clearSimulationTimers();
      const demo = GUEST_DEMO_PROMPTS.find((p) => p.id === promptId) || GUEST_DEMO_PROMPTS[0];
      setActiveDemoId(demo.id);
      setDemoActive(true);

      if (skipAnimation) {
        setSimulatedTurn(demo.turn);
        setIsSimulating(false);
        return;
      }

      setIsSimulating(true);

      // Create initial streaming stubs for each assistant message
      const userMsg = demo.turn.messages.find((m) => m.role === "user")!;
      const fullAssistantMsgs = demo.turn.messages.filter((m) => m.role === "assistant");

      const initialStubs: Message[] = fullAssistantMsgs.map((m) => ({
        ...m,
        content: "",
        status: "streaming",
      }));

      const streamingTurn: Turn = {
        ...demo.turn,
        selected_response_id: null,
        messages: [userMsg, ...initialStubs],
      };
      setSimulatedTurn(streamingTurn);

      // Stream each model independently with provider-tuned cadence
      fullAssistantMsgs.forEach((fullMsg) => {
        const words = fullMsg.content.split(" ");
        const isGroq = fullMsg.model_id?.includes("groq");
        const isGemini = fullMsg.model_id?.includes("gemini");

        // Stagger first token to illustrate real TTFT
        const ttftDelay = isGroq ? 120 : isGemini ? 250 : 380;
        // Words per tick and interval to illustrate TPS
        const chunkSize = isGroq ? 4 : isGemini ? 3 : 2;
        const tickInterval = isGroq ? 30 : isGemini ? 45 : 60;

        let currentIndex = 0;

        const scheduleChunk = () => {
          currentIndex += chunkSize;
          const currentWords = words.slice(0, currentIndex).join(" ");
          const isDone = currentIndex >= words.length;

          setSimulatedTurn((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              messages: prev.messages.map((m) => {
                if (m.id === fullMsg.id) {
                  return {
                    ...m,
                    content: isDone ? fullMsg.content : currentWords,
                    status: isDone ? "completed" : "streaming",
                  };
                }
                return m;
              }),
            };
          });

          if (!isDone) {
            const timer = setTimeout(scheduleChunk, tickInterval);
            simulationTimers.current.push(timer);
          } else {
            // Check if all finished
            setTimeout(() => {
              setSimulatedTurn((curr) => {
                const stillStreaming = curr?.messages.some((m) => m.status === "streaming");
                if (!stillStreaming) {
                  setIsSimulating(false);
                }
                return curr;
              });
            }, 50);
          }
        };

        const initialTimer = setTimeout(scheduleChunk, ttftDelay);
        simulationTimers.current.push(initialTimer);
      });
    },
    [clearSimulationTimers]
  );

  const handleSimulatedSelectWinner = (turnId: string, messageId: string) => {
    setSimulatedTurn((prev) =>
      prev ? { ...prev, selected_response_id: messageId } : prev
    );
  };

  const handleSimulatedRetry = (turnId: string, messageId: string, modelId: string) => {
    // Re-stream just this single message in the demo
    const demo = GUEST_DEMO_PROMPTS.find((p) => p.id === activeDemoId) || GUEST_DEMO_PROMPTS[0];
    const fullMsg = demo.turn.messages.find((m) => m.id === messageId);
    if (!fullMsg) return;

    setSimulatedTurn((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId ? { ...m, content: "", status: "streaming" } : m
        ),
      };
    });

    const words = fullMsg.content.split(" ");
    let idx = 0;
    const interval = setInterval(() => {
      idx += 3;
      const isDone = idx >= words.length;
      setSimulatedTurn((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          messages: prev.messages.map((m) => {
            if (m.id === messageId) {
              return {
                ...m,
                content: isDone ? fullMsg.content : words.slice(0, idx).join(" "),
                status: isDone ? "completed" : "streaming",
              };
            }
            return m;
          }),
        };
      });
      if (isDone) clearInterval(interval);
    }, 35);
  };

  // If there are turns in active chat, render the chat turns
  if (turns.length > 0) {
    return (
      <div className="relative flex flex-1 flex-col min-h-0 overflow-hidden">
        <div
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          className="flex-1 overflow-y-auto px-3 py-4 sm:px-8 sm:py-7"
        >
          <div className="mx-auto w-full max-w-[1440px] space-y-8 sm:space-y-10">
            {turns.map((turn) => {
              const userMsg = turn.messages.find((m) => m.role === "user");
              const assistantMsgs = turn.messages.filter((m) => m.role === "assistant");
              const fastestMsg = assistantMsgs
                .filter((m) => m.status === "completed" && m.total_ms !== null && m.total_ms > 0)
                .sort((a, b) => (a.total_ms ?? Infinity) - (b.total_ms ?? Infinity))[0];
              const gridCols =
                assistantMsgs.length === 1
                  ? "grid-cols-1 max-w-4xl mx-auto w-full"
                  : assistantMsgs.length === 2
                    ? "grid-cols-1 lg:grid-cols-2"
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";

              return (
                <section key={turn.id} className="space-y-4">
                  {userMsg && (
                    <div
                      className={`flex flex-col items-end gap-1.5 w-full ${
                        assistantMsgs.length === 1 ? "max-w-4xl mx-auto" : ""
                      }`}
                    >
                      <div className="max-w-2xl rounded-2xl border border-white/[0.1] bg-[#181818] px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#F4F4F5] shadow-sm break-words">
                        <p className="whitespace-pre-wrap">{userMsg.content}</p>
                      </div>
                      {userMsg.citations && userMsg.citations.length > 0 && (
                        <button
                          onClick={() => onOpenCitations(userMsg.citations)}
                          className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121212] px-3 py-1 text-[11px] font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5] transition duration-150"
                        >
                          <BookOpen className="h-3 w-3 text-[#71717A]" />
                          <span>{userMsg.citations.length} Sources attached</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Layout Mode: Columns */}
                  {layoutMode === "columns" && (
                    <div
                      className={`flex flex-row items-stretch gap-3 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth ${
                        assistantMsgs.length === 1 ? "justify-center" : ""
                      }`}
                    >
                      {assistantMsgs.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col shrink-0 min-w-0 snap-start ${
                            assistantMsgs.length === 1
                              ? "w-full max-w-4xl"
                              : assistantMsgs.length === 2
                                ? "w-[calc(100vw-1.75rem)] sm:w-auto sm:flex-1 sm:min-w-[340px]"
                                : "w-[calc(100vw-1.75rem)] sm:w-auto sm:flex-1 sm:min-w-[340px] sm:max-w-[560px]"
                          }`}
                        >
                          <ModelResponseCard
                            msg={msg}
                            info={models.find((m) => m.id === msg.model_id)}
                            turnId={turn.id}
                            isWinner={turn.selected_response_id === msg.id}
                            isFastest={fastestMsg?.id === msg.id}
                            assistantMsgsCount={assistantMsgs.length}
                            isCopied={copiedId === msg.id}
                            onCopy={handleCopy}
                            onSelectWinner={onSelectWinner}
                            onOpenCitations={onOpenCitations}
                            onRetry={onRetry}
                            onExpand={(m, tId) => setExpandedCard({ msg: m, turnId: tId })}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Layout Mode: Grid */}
                  {layoutMode === "grid" && (
                    <div className={`grid items-stretch gap-4 ${gridCols}`}>
                      {assistantMsgs.map((msg) => (
                        <div key={msg.id} className="flex flex-col min-w-0 h-full">
                          <ModelResponseCard
                            msg={msg}
                            info={models.find((m) => m.id === msg.model_id)}
                            turnId={turn.id}
                            isWinner={turn.selected_response_id === msg.id}
                            isFastest={fastestMsg?.id === msg.id}
                            assistantMsgsCount={assistantMsgs.length}
                            isCopied={copiedId === msg.id}
                            onCopy={handleCopy}
                            onSelectWinner={onSelectWinner}
                            onOpenCitations={onOpenCitations}
                            onRetry={onRetry}
                            onExpand={(m, tId) => setExpandedCard({ msg: m, turnId: tId })}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Layout Mode: Tabs */}
                  {layoutMode === "tabs" && (
                    <div className="space-y-3 min-w-0 max-w-4xl mx-auto w-full">
                      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.08] pb-2">
                        {assistantMsgs.map((m) => {
                          const info = models.find((mod) => mod.id === m.model_id);
                          const isActive = (activeTabs[turn.id] ?? assistantMsgs[0]?.id) === m.id;
                          const isStreaming = m.status === "streaming";
                          const isWinner = turn.selected_response_id === m.id;

                          return (
                            <button
                              key={m.id}
                              onClick={() => setActiveTabs((prev) => ({ ...prev, [turn.id]: m.id }))}
                              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition duration-150 ${
                                isActive
                                  ? "bg-white/[0.1] text-[#F4F4F5] border border-white/[0.16]"
                                  : "bg-[#181818] text-[#71717A] border border-transparent hover:text-[#A1A1AA]"
                              }`}
                            >
                              <ModelIcon modelId={m.model_id} className="h-3.5 w-3.5 shrink-0 rounded-sm" />
                              <span className="truncate max-w-[180px]">
                                {info?.name ?? getModelDisplayName(m.model_id || "", models)}
                              </span>
                              {isWinner && <Crown className="h-3 w-3 text-amber-400" />}
                              {isStreaming && <Loader2 className="h-3 w-3 animate-spin text-[#71717A]" />}
                            </button>
                          );
                        })}
                      </div>

                      {(() => {
                        const activeMsgId = activeTabs[turn.id] ?? assistantMsgs[0]?.id;
                        const activeMsg = assistantMsgs.find((m) => m.id === activeMsgId) ?? assistantMsgs[0];
                        if (!activeMsg) return null;
                        return (
                          <div className="w-full max-w-4xl min-w-0">
                            <ModelResponseCard
                              msg={activeMsg}
                              info={models.find((m) => m.id === activeMsg.model_id)}
                              turnId={turn.id}
                              isWinner={turn.selected_response_id === activeMsg.id}
                              isFastest={fastestMsg?.id === activeMsg.id}
                              assistantMsgsCount={assistantMsgs.length}
                              isCopied={copiedId === activeMsg.id}
                              onCopy={handleCopy}
                              onSelectWinner={onSelectWinner}
                              onOpenCitations={onOpenCitations}
                              onRetry={onRetry}
                              onExpand={(m, tId) => setExpandedCard({ msg: m, turnId: tId })}
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </section>
              );
            })}
            <div ref={bottomSentinelRef} className="h-px w-full" aria-hidden="true" />
          </div>
        </div>

        {/* Floating Jump to Bottom button */}
        {showJumpToBottom && (
          <button
            type="button"
            onClick={handleJumpToBottom}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#181818]/95 px-3.5 py-1.5 text-xs font-medium text-[#F4F4F5] shadow-lg backdrop-blur-md hover:bg-[#222222] transition duration-150"
          >
            <ArrowDown className="h-3.5 w-3.5 text-emerald-400" />
            <span>Jump to latest</span>
          </button>
        )}

        {/* Expanded Card Read Modal */}
        {expandedCard && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setExpandedCard(null)}
          >
            <div
              className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#121212] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#181818] px-5 py-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ModelIcon modelId={expandedCard.msg.model_id} className="h-5 w-5 shrink-0 rounded-sm" />
                  <span className="truncate text-sm font-semibold text-[#F4F4F5]">
                    {models.find((m) => m.id === expandedCard.msg.model_id)?.name ??
                      getModelDisplayName(expandedCard.msg.model_id || "")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(expandedCard.msg.id, expandedCard.msg.content)}
                    className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] transition"
                  >
                    {copiedId === expandedCard.msg.id ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedId === expandedCard.msg.id ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedCard(null)}
                    className="rounded-lg p-1.5 text-[#71717A] hover:bg-white/[0.08] hover:text-[#F4F4F5] transition"
                    title="Close expanded view"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-[#F4F4F5]">
                <MarkdownContent
                  content={splitThinkingContent(expandedCard.msg.content).answer || expandedCard.msg.content}
                  citations={expandedCard.msg.citations}
                  onOpenCitations={onOpenCitations}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if ((!isLoaded || isLoading) && turns.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="flex items-center gap-2 text-xs text-[#71717A]">
          <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]" />
          <span>{isLoading ? "Loading conversation..." : "Loading workspace..."}</span>
        </div>
      </div>
    );
  }

  // Guest view when user is NOT signed in
  if (isLoaded && !isSignedIn) {
    if (demoActive && simulatedTurn) {
      const userMsg = simulatedTurn.messages.find((m) => m.role === "user");
      const assistantMsgs = simulatedTurn.messages.filter((m) => m.role === "assistant");

      return (
        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
          {/* Demo Control Header */}
          <div className="mx-auto w-full max-w-5xl mb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121212] p-3 sm:p-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181818] text-[#A1A1AA]">
                  <PlayCircle className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#F4F4F5]">Interactive Guest Demo</span>
                    {isSimulating ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Live Stream
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-[#A1A1AA]">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        Benchmark Complete
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#71717A]">
                    Test side-by-side consensus and response latency across models.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isSimulating && (
                  <button
                    type="button"
                    onClick={() => handleStartDemo(activeDemoId, true)}
                    className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#181818] px-2.5 py-1 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.16] transition duration-150"
                    title="Skip typing animation"
                  >
                    <FastForward className="h-3 w-3" />
                    <span>Fast Forward</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDemoActive(false)}
                  className="rounded-md border border-white/[0.08] bg-[#181818] px-2.5 py-1 text-xs text-[#71717A] hover:text-[#F4F4F5] hover:border-white/[0.16] transition duration-150"
                >
                  Exit Demo
                </button>
              </div>
            </div>

            {/* Prompt Selector Pills */}
            <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] shrink-0 pl-1">
                Sample Prompts:
              </span>
              {GUEST_DEMO_PROMPTS.map((dp) => {
                const isSelected = dp.id === activeDemoId;
                return (
                  <button
                    key={dp.id}
                    type="button"
                    onClick={() => handleStartDemo(dp.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition duration-150 ${
                      isSelected
                        ? "border border-white/[0.18] bg-white/[0.12] text-[#F4F4F5]"
                        : "border border-white/[0.08] bg-[#181818] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <span>{dp.title}</span>
                    <span
                      className={`text-[10px] rounded px-1.5 py-0.2 ${
                        isSelected ? "bg-white/[0.1] text-white" : "bg-white/[0.04] text-[#71717A]"
                      }`}
                    >
                      {dp.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Demo Turn Responses */}
          <div className="space-y-4">
            {userMsg && (
              <div className="flex flex-col items-end gap-1.5 max-w-full">
                <div className="max-w-2xl rounded-2xl border border-white/[0.08] bg-[#181818] px-4 py-3 text-xs sm:text-sm text-[#F4F4F5] break-words">
                  <p className="whitespace-pre-wrap">{userMsg.content}</p>
                </div>
                {userMsg.citations && userMsg.citations.length > 0 && (
                  <button
                    onClick={() => onOpenCitations(userMsg.citations)}
                    className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121212] px-3 py-1 text-[11px] font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5] transition duration-150"
                  >
                    <BookOpen className="h-3 w-3 text-[#71717A]" />
                    <span>{userMsg.citations.length} Sources attached</span>
                  </button>
                )}
              </div>
            )}

            {/* Response Cards Grid */}
            <div className="flex flex-row items-stretch gap-3 sm:gap-4 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scroll-smooth">
              {assistantMsgs.map((msg) => (
                <div
                  key={msg.id}
                  className="flex flex-col shrink-0 min-w-0 snap-center w-[88vw] sm:w-auto sm:flex-1 sm:min-w-[340px] sm:max-w-[560px]"
                >
                  <ModelResponseCard
                    msg={msg}
                    info={models.find((m) => m.id === msg.model_id)}
                    turnId={simulatedTurn.id}
                    isWinner={simulatedTurn.selected_response_id === msg.id}
                    assistantMsgsCount={assistantMsgs.length}
                    isCopied={copiedId === msg.id}
                    onCopy={handleCopy}
                    onSelectWinner={handleSimulatedSelectWinner}
                    onOpenCitations={onOpenCitations}
                    onRetry={handleSimulatedRetry}
                  />
                </div>
              ))}
            </div>

            {/* Post-Demo Conversion CTA Card */}
            <div className="mx-auto w-full max-w-4xl rounded-xl border border-white/[0.08] bg-[#121212] p-4 sm:p-5 shadow-sm mt-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-sm font-semibold text-[#F4F4F5]">
                    Run your own custom prompts side-by-side
                  </span>
                  <p className="text-xs text-[#A1A1AA] max-w-xl">
                    Sign in to PolyMind to benchmark live models with your own prompts, upload RAG documents, and compare outputs with zero vendor lock-in.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/sign-in"
                    className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#E4E4E7] transition duration-150"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/sign-up"
                    className="rounded-lg border border-white/[0.08] bg-[#181818] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.16] transition duration-150"
                  >
                    Register
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default Landing View for Unauthenticated Users
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl flex flex-col items-center text-center">
          {/* Top pill badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-[#A1A1AA] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Multi-Model AI Comparison Workspace</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#F4F4F5] max-w-2xl leading-[1.15] mb-4">
            Benchmark frontier AI models side-by-side in real-time.
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-[#A1A1AA] max-w-xl mb-8 leading-relaxed">
            Query Google Gemini, Groq, and OpenRouter in parallel. Inspect token latency, compare
            answer consensus, and cite grounded knowledge bases.
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            <Link
              href="/sign-in"
              className="flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => handleStartDemo(GUEST_DEMO_PROMPTS[0].id)}
              className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#181818] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F4F4F5] transition duration-150 hover:border-white/[0.16] hover:bg-white/[0.06]"
            >
              <Play className="h-3.5 w-3.5 fill-current text-[#A1A1AA]" />
              <span>Interactive Demo</span>
            </button>

            <Link
              href="/sign-up"
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition duration-150"
            >
              Create Account &rarr;
            </Link>
          </div>

          {/* Simplified promo with 2-3 minimal starter cards using monochrome outlines */}
          <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {SHOWCASE_MODELS.map((model) => (
              <div
                key={model.id}
                className="rounded-xl border border-white/[0.08] bg-[#121212] p-4 flex flex-col justify-between transition duration-150 hover:border-white/[0.16]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[#F4F4F5] mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <ModelIcon modelId={model.id} className="h-4 w-4 shrink-0 rounded-sm" />
                      <span className="truncate">{model.shortName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#71717A] bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/[0.06] shrink-0">
                      {model.metricLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#71717A] line-clamp-2 mt-1">
                    {model.description}
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-white/[0.04] flex items-center justify-between text-[10px] text-[#A1A1AA]">
                  <span className="font-mono">{model.badge}</span>
                  <span className="text-[#71717A]">{model.featureNote}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick interactive test prompt row */}
          <div className="mt-4 w-full max-w-2xl rounded-xl border border-white/[0.08] bg-[#121212] p-3 text-left">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[#A1A1AA] flex items-center gap-1.5">
                <PlayCircle className="h-3.5 w-3.5 text-[#71717A]" />
                <span>Test instant sample prompt:</span>
              </span>
              <span className="text-[10px] text-[#71717A] font-mono">1-click demo</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {GUEST_DEMO_PROMPTS.map((dp) => (
                <button
                  key={dp.id}
                  type="button"
                  onClick={() => handleStartDemo(dp.id)}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#181818] px-3 py-2 text-left text-xs text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5] transition duration-150 group"
                >
                  <span className="truncate pr-1 text-xs font-medium">{dp.title}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F4F4F5]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated empty state
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
      <div className="flex max-w-md flex-col items-center rounded-2xl border border-white/[0.08] bg-[#121212] p-8 shadow-sm">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-[#181818] p-2">
          <Image
            src="/logo-icon.png"
            alt="PolyMind Logo"
            width={32}
            height={32}
            className="h-full w-full object-contain"
            priority
          />
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-[#F4F4F5]">
          PolyMind Workspace
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
          Select models below and enter a prompt to benchmark outputs side by side in real-time.
        </p>
      </div>
    </div>
  );
}

function splitThinkingContent(raw: string): {
  thinking: string;
  answer: string;
  isThinkingInProgress: boolean;
} {
  if (!raw) return { thinking: "", answer: "", isThinkingInProgress: false };

  const thoughtBlocks: string[] = [];
  let isThinkingInProgress = false;

  // Extract complete <thought>...</thought> or <think>...</think> blocks
  let remaining = raw.replace(/<(thought|think)>([\s\S]*?)<\/\1>/gi, (_m, _tag, inner: string) => {
    const trimmed = inner.trim();
    if (trimmed) thoughtBlocks.push(trimmed);
    return "";
  });

  // Handle unclosed <thought> or <think> while streaming
  const openMatch = remaining.match(/<(thought|think)>([\s\S]*)$/i);
  if (openMatch) {
    isThinkingInProgress = true;
    const trimmed = openMatch[2].trim();
    if (trimmed) thoughtBlocks.push(trimmed);
    remaining = remaining.slice(0, openMatch.index);
  }

  return {
    thinking: thoughtBlocks.join("\n\n"),
    answer: remaining.trim(),
    isThinkingInProgress,
  };
}

function CodeBlock({ language, codeText }: { language: string; codeText: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-white/[0.1] bg-[#101010]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#181818] px-3 py-1.5 text-[11px] text-[#A1A1AA]">
        <span className="font-mono uppercase tracking-wider text-[10px] text-[#71717A]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#A1A1AA] hover:bg-white/[0.08] hover:text-[#F4F4F5] transition"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="!m-0 !border-0 !rounded-none !bg-transparent overflow-x-auto p-3 text-xs leading-relaxed text-[#E4E4E7]">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

const MarkdownContent = memo(function MarkdownContent({
  content,
  citations,
  onOpenCitations,
}: {
  content: string;
  citations?: Citation[];
  onOpenCitations?: (citations: Citation[], activeId?: number) => void;
}) {
  const processedContent = useMemo(() => {
    if (!citations || citations.length === 0) return content;
    return content.replace(/\[(\d+)\](?!\()/g, "[[$1]](#cite-$1)");
  }, [content, citations]);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre({ children }) {
          const child = React.Children.toArray(children)[0] as React.ReactElement<{
            className?: string;
            children?: React.ReactNode;
          }> | null;
          if (child && typeof child === "object" && "props" in child) {
            const className = child.props?.className || "";
            const match = /language-([^\s]+)/.exec(className);
            const rawCode = String(child.props?.children ?? "").replace(/\n$/, "");
            return <CodeBlock language={match?.[1] || ""} codeText={rawCode} />;
          }
          return <pre>{children}</pre>;
        },
        a({ href, children }) {
          if (href && href.startsWith("#cite-") && citations && onOpenCitations) {
            const citeNum = Number.parseInt(href.replace("#cite-", ""), 10);
            return (
              <button
                type="button"
                onClick={() => onOpenCitations(citations, Number.isNaN(citeNum) ? undefined : citeNum)}
                className="mx-0.5 inline-flex items-center rounded bg-indigo-500/20 px-1.5 py-0.5 text-[11px] font-mono font-medium text-indigo-300 hover:bg-indigo-500/35 hover:text-indigo-200 transition"
                title={`View source [${citeNum}]`}
              >
                {children}
              </button>
            );
          }
          return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline hover:text-indigo-300">
              {children}
            </a>
          );
        },
        table({ children }) {
          return (
            <div className="markdown-table-wrap">
              <table>{children}</table>
            </div>
          );
        },
      }}
    >
      {processedContent}
    </ReactMarkdown>
  );
});

interface ModelResponseCardProps {
  msg: Message;
  info?: ModelInfo;
  turnId: string;
  isWinner: boolean;
  isFastest?: boolean;
  assistantMsgsCount: number;
  isCopied: boolean;
  onCopy: (id: string, text: string) => void;
  onSelectWinner: (turnId: string, messageId: string) => void;
  onOpenCitations: (citations: Citation[], activeId?: number) => void;
  onRetry?: (turnId: string, messageId: string, modelId: string) => void;
  onExpand?: (msg: Message, turnId: string) => void;
}

const ModelResponseCard = memo(function ModelResponseCard({
  msg,
  info,
  turnId,
  isWinner,
  isFastest = false,
  assistantMsgsCount,
  isCopied,
  onCopy,
  onSelectWinner,
  onOpenCitations,
  onRetry,
  onExpand,
}: ModelResponseCardProps) {
  const isStreaming = msg.status === "streaming";
  const isError = msg.status === "error";
  const [showThinking, setShowThinking] = useState(false);
  const cardScrollRef = useRef<HTMLDivElement | null>(null);
  const isCardNearBottomRef = useRef(true);

  const handleCardScroll = useCallback(() => {
    const el = cardScrollRef.current;
    if (!el) return;
    isCardNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  }, []);

  useEffect(() => {
    if (isStreaming && isCardNearBottomRef.current && cardScrollRef.current) {
      cardScrollRef.current.scrollTop = cardScrollRef.current.scrollHeight;
    }
  }, [msg.content, isStreaming]);

  const displayName = info?.name ?? getModelDisplayName(msg.model_id || "");
  const { thinking, answer, isThinkingInProgress } = splitThinkingContent(msg.content);

  return (
    <article
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border bg-[#121212] transition duration-150 ${
        isWinner
          ? "border-emerald-500/50 ring-1 ring-emerald-500/20"
          : isError
            ? "border-red-500/30"
            : "border-white/[0.08] hover:border-white/[0.16]"
      }`}
    >
      <header className="sticky top-0 z-10 flex min-w-0 items-center justify-between border-b border-white/[0.08] bg-[#121212] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2 overflow-hidden">
          <ModelIcon modelId={msg.model_id} className="h-4 w-4 shrink-0 rounded-sm" />
          <span className="truncate text-xs font-medium text-[#F4F4F5]">
            {displayName}
          </span>
          {isStreaming && (
            <span className="flex shrink-0 items-center gap-1 text-[10px] text-[#A1A1AA] font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>streaming</span>
            </span>
          )}
          {msg.failover && (
            <span
              className="flex shrink-0 items-center gap-1 rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.2 text-[10px] text-amber-300"
              title={`Auto-swapped from ${msg.failover.original_model_id}: ${msg.failover.reason}`}
            >
              <span>swapped</span>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {msg.citations && msg.citations.length > 0 && (
            <button
              onClick={() => onOpenCitations(msg.citations)}
              className="flex items-center gap-1 rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5 text-[10px] font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5] transition duration-150"
              title="Inspect grounded source excerpts"
            >
              <BookOpen className="h-3 w-3 text-[#71717A]" />
              <span>{msg.citations.length}</span>
            </button>
          )}

          {/* Action buttons (Copy, Expand, Select Winner) - visible on mobile, hover-reveal on desktop */}
          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
            {msg.status === "completed" && (
              <>
                {onExpand && (
                  <button
                    type="button"
                    onClick={() => onExpand(msg, turnId)}
                    className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150"
                    title="Expand response"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={() => onCopy(msg.id, answer || msg.content)}
                  className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150"
                  title="Copy response"
                >
                  {isCopied ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                {assistantMsgsCount > 1 && (
                  <button
                    onClick={() => onSelectWinner(turnId, msg.id)}
                    className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition duration-150 ${
                      isWinner
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                    }`}
                    title="Use this response as conversation context for follow-ups"
                  >
                    <Crown className="h-3 w-3" />
                    <span>{isWinner ? "Selected" : "Select"}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <div
        ref={cardScrollRef}
        onScroll={handleCardScroll}
        className="flex-1 min-w-0 min-h-[140px] max-h-[62vh] sm:max-h-[65vh] overflow-y-auto overflow-x-hidden px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed text-[#F4F4F5]"
      >
        {isError ? (
          <div className="flex flex-col gap-2 rounded-lg bg-red-950/20 p-3 text-xs text-red-300 border border-red-500/20">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-red-200">
                  {msg.error_message?.toLowerCase().includes("429") ||
                  msg.error_message?.toLowerCase().includes("rate limit")
                    ? "Rate Limit Exceeded (429)"
                    : msg.error_message?.toLowerCase().includes("timeout")
                      ? "Provider Request Timed Out"
                      : "Model Stream Interrupted"}
                </p>
                <p className="mt-1 text-[11px] text-red-300/80 break-words leading-relaxed">
                  {msg.error_message ||
                    "This provider failed to respond. Other active models continued streaming independently without interruption."}
                </p>
              </div>
            </div>
            {onRetry && (
              <div className="mt-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onRetry(turnId, msg.id, msg.model_id || "")}
                  className="inline-flex items-center gap-1.5 rounded border border-red-500/30 bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-100 hover:bg-red-500/30 transition duration-150"
                  title="Retry this model request"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retry</span>
                </button>
              </div>
            )}
          </div>
        ) : isStreaming && !msg.content ? (
          /* Stable skeleton loading design to prevent wild layout shifts */
          <div className="space-y-3 py-2 min-h-[120px] flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-mono text-[#71717A]">
              <span className="h-1.5 w-1.5 rounded-full bg-white/40 animate-pulse" />
              <span>Generating response...</span>
            </div>
            <div className="space-y-2.5">
              <div className="h-2 w-full rounded bg-white/[0.05] animate-pulse" />
              <div className="h-2 w-4/5 rounded bg-white/[0.05] animate-pulse" />
              <div className="h-2 w-3/5 rounded bg-white/[0.05] animate-pulse" />
            </div>
          </div>
        ) : msg.content ? (
          <div className="min-w-0 space-y-2.5">
            {thinking && (
              <div className="rounded-lg border border-white/[0.08] bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => setShowThinking((prev) => !prev)}
                  className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition duration-150"
                >
                  <ChevronRight
                    className={`h-3 w-3 shrink-0 transition-transform duration-150 ${showThinking ? "rotate-90" : ""}`}
                  />
                  <span>{isStreaming && isThinkingInProgress ? "Thinking..." : "Thought process"}</span>
                </button>
                {showThinking && (
                  <div className="border-t border-white/[0.06] px-2.5 py-2 text-[11px] leading-relaxed text-[#A1A1AA] whitespace-pre-wrap break-words">
                    {thinking}
                  </div>
                )}
              </div>
            )}
            {answer ? (
              <div className="markdown-body min-w-0 break-words [word-break:break-word]">
                <MarkdownContent
                  content={answer}
                  citations={msg.citations}
                  onOpenCitations={onOpenCitations}
                />
                {isStreaming && (
                  <span className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-white/70 animate-pulse ml-0.5 rounded-sm" />
                )}
              </div>
            ) : (
              isStreaming && (
                <div className="flex items-center gap-2 text-xs font-mono text-[#71717A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/40 animate-pulse" />
                  <span>Reasoning...</span>
                </div>
              )
            )}
          </div>
        ) : (
          <p className="text-xs italic text-[#71717A]">Waiting for response...</p>
        )}
      </div>

      {msg.status === "completed" && (
        <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#101010] px-3.5 py-2 text-[10px] text-[#71717A]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono">
            {isFastest && assistantMsgsCount > 1 && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-300">
                <Zap className="h-2.5 w-2.5" />
                Fastest
              </span>
            )}
            <span>{displayName.split(" ")[0]}</span>
            {msg.total_ms !== null && <span>&bull; {(msg.total_ms / 1000).toFixed(2)}s</span>}
            {msg.ttft_ms !== null && <span>&bull; {msg.ttft_ms}ms TTFT</span>}
            {msg.output_tokens > 0 && msg.total_ms !== null && msg.total_ms > 0 && (
              <span>&bull; {Math.round(msg.output_tokens / (msg.total_ms / 1000))} tok/s</span>
            )}
            {(msg.input_tokens > 0 || msg.output_tokens > 0) && (
              <span>&bull; {msg.input_tokens + msg.output_tokens} toks</span>
            )}
          </div>

          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(turnId, msg.id, msg.model_id || "")}
              className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1 rounded p-1 text-[#71717A] hover:text-[#F4F4F5] transition-all duration-150"
              title="Retry this model"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="text-[10px]">Retry</span>
            </button>
          )}
        </footer>
      )}
    </article>
  );
});
