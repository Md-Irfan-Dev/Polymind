"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppAuth } from "@/components/AuthProvider";
import { CitationDrawer } from "@/components/CitationDrawer";
import { CompareGrid } from "@/components/CompareGrid";
import { KnowledgeBaseModal } from "@/components/KnowledgeBaseModal";
import { ModelPickerBar } from "@/components/ModelPickerBar";
import { PromptComposer } from "@/components/PromptComposer";
import { SettingsModal } from "@/components/SettingsModal";
import { Sidebar } from "@/components/Sidebar";
import { api, streamChatTurn, streamRetryTurnMessage } from "@/lib/api";
import { FALLBACK_MODELS } from "@/lib/models";
import type {
  Citation,
  ConversationDetail,
  ConversationSummary,
  KnowledgeBaseDetail,
  LayoutMode,
  Message,
  ModelInfo,
  ProviderStatus,
  StreamFrame,
  Turn,
} from "@/lib/types";

function sanitizeSelectedModels(ids: string[], catalog: ModelInfo[]): string[] {
  if (catalog.length === 0) return ids;
  const valid = new Set(catalog.map((m) => m.id));
  const filtered = ids.filter((id) => valid.has(id));
  return filtered.length > 0 ? filtered : FALLBACK_MODELS;
}

const OLDER_CHATS_PAGE_SIZE = 10;

function getRecentChatsCutoffIso(): string {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  startOfToday.setDate(startOfToday.getDate() - 7);
  return startOfToday.toISOString();
}

function pickConfiguredDefaultModels(ids: string[], catalog: ModelInfo[]): string[] {
  if (catalog.length === 0) return ids;
  const configured = catalog.filter((m) => m.is_configured);
  if (configured.length === 0) return sanitizeSelectedModels(ids, catalog);

  const configuredIds = new Set(configured.map((m) => m.id));
  const matching = ids.filter((id) => configuredIds.has(id));
  if (matching.length > 0) return matching;

  const nonLocal = configured.filter((m) => m.provider !== "ollama");
  const pool = nonLocal.length > 0 ? nonLocal : configured;
  return pool.slice(0, 3).map((m) => m.id);
}

export default function HomePage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, userId } = useAppAuth();
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [chats, setChats] = useState<ConversationSummary[]>([]);
  const [olderChats, setOlderChats] = useState<ConversationSummary[]>([]);
  const [olderLoaded, setOlderLoaded] = useState(false);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [activeChat, setActiveChat] = useState<ConversationDetail | null>(null);
  const activeChatRef = useRef<ConversationDetail | null>(null);
  activeChatRef.current = activeChat;
  const chunkBufferRef = useRef<Record<string, { turnId: string; delta: string }>>({});
  const chunkFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushPendingChunks = useCallback(() => {
    if (chunkFlushTimerRef.current !== null) {
      clearTimeout(chunkFlushTimerRef.current);
      chunkFlushTimerRef.current = null;
    }
    const pending = chunkBufferRef.current;
    const keys = Object.keys(pending);
    if (keys.length === 0) return;
    chunkBufferRef.current = {};

    setActiveChat((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        turns: prev.turns.map((t) => {
          let turnChanged = false;
          const nextMessages = t.messages.map((m) => {
            const entry = pending[m.id];
            if (entry && entry.turnId === t.id) {
              turnChanged = true;
              return { ...m, content: m.content + entry.delta };
            }
            return m;
          });
          return turnChanged ? { ...t, messages: nextMessages } : t;
        }),
      };
    });
  }, []);

  const enqueueChunk = useCallback(
    (turnId: string, messageId: string, delta: string) => {
      const existing = chunkBufferRef.current[messageId];
      if (existing) {
        existing.delta += delta;
      } else {
        chunkBufferRef.current[messageId] = { turnId, delta };
      }
      if (chunkFlushTimerRef.current === null) {
        chunkFlushTimerRef.current = setTimeout(flushPendingChunks, 16);
      }
    },
    [flushPendingChunks],
  );

  useEffect(() => {
    return () => {
      if (chunkFlushTimerRef.current !== null) {
        clearTimeout(chunkFlushTimerRef.current);
      }
    };
  }, []);
  const [selectedModels, setSelectedModels] = useState<string[]>(FALLBACK_MODELS);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("columns");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [promptInput, setPromptInput] = useState("");
  const [preBoostPrompt, setPreBoostPrompt] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const chatCacheRef = useRef<Record<string, ConversationDetail>>({});
  const selectingChatIdRef = useRef<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"appearance" | "api_keys">("appearance");
  const [kbModalOpen, setKbModalOpen] = useState(false);
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBaseDetail[]>([]);
  const [activeKbIds, setActiveKbIds] = useState<string[]>([]);
  const [drawerCitations, setDrawerCitations] = useState<Citation[]>([]);
  const [activeCitationId, setActiveCitationId] = useState<number | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadBootstrap = useCallback(async () => {
    if (!isLoaded) return;
    try {
      const [modelList, providerList] = await Promise.all([
        api.listModels(),
        api.listProviders(),
      ]);
      setModels(modelList);
      setProviders(providerList);
      if (!activeChatRef.current) {
        setSelectedModels((prev) => pickConfiguredDefaultModels(prev, modelList));
      }

      if (isSignedIn) {
        const cutoff = getRecentChatsCutoffIso();
        const [chatList, kbList] = await Promise.all([
          api.listChats({ scope: "recent", cutoff }),
          api.listKnowledgeBases(),
        ]);
        setChats(chatList);
        setOlderChats([]);
        setOlderLoaded(false);
        setHasMoreOlder(false);
        setKnowledgeBases(kbList);
        if (chatList.length > 0 && !activeChatRef.current) {
          const detail = await api.getChat(chatList[0].id);
          chatCacheRef.current[detail.id] = detail;
          setActiveChat(detail);
          if (detail.active_models.length > 0) {
            setSelectedModels(sanitizeSelectedModels(detail.active_models, modelList));
          }
          setSystemPrompt(detail.system_prompt);
        }
        // Quietly prefetch next 4 recent chats into cache so switching is instant
        const prefetchIds = chatList
          .slice(0, 5)
          .map((c) => c.id)
          .filter((id) => !chatCacheRef.current[id]);
        if (prefetchIds.length > 0) {
          void Promise.allSettled(
            prefetchIds.map(async (id) => {
              const detail = await api.getChat(id);
              chatCacheRef.current[id] = detail;
            }),
          );
        }
      } else {
        setChats([]);
        setOlderChats([]);
        setOlderLoaded(false);
        setHasMoreOlder(false);
        setKnowledgeBases([]);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to connect to backend API");
    }
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    void loadBootstrap();
    if (typeof window !== "undefined") {
      const saved = (localStorage.getItem("polymind_layout_mode") ||
        localStorage.getItem("ai_fiesta_layout_mode")) as LayoutMode;
      if (saved === "columns" || saved === "grid" || saved === "tabs") {
        setLayoutMode(saved);
      }
      const savedSidebar = localStorage.getItem("polymind_sidebar_open");
      if (savedSidebar !== null) {
        setSidebarOpen(savedSidebar === "true");
      } else if (isSignedIn && window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    }
  }, [loadBootstrap, isSignedIn, userId]);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("polymind_sidebar_open", String(next));
      }
      return next;
    });
  };

  const handleSelectLayoutMode = (mode: LayoutMode) => {
    setLayoutMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("polymind_layout_mode", mode);
    }
  };

  const refreshChats = async () => {
    if (!isSignedIn) return;
    setChats(await api.listChats({ scope: "recent", cutoff: getRecentChatsCutoffIso() }));
  };

  const fetchOlderBatch = async (offset: number, append: boolean) => {
    if (!isSignedIn || isLoadingOlder) return;
    setIsLoadingOlder(true);
    try {
      const batch = await api.listChats({
        scope: "older",
        cutoff: getRecentChatsCutoffIso(),
        offset,
        limit: OLDER_CHATS_PAGE_SIZE + 1,
      });
      const hasMore = batch.length > OLDER_CHATS_PAGE_SIZE;
      const items = batch.slice(0, OLDER_CHATS_PAGE_SIZE);
      setHasMoreOlder(hasMore);
      setOlderLoaded(true);
      setOlderChats((prev) => {
        if (!append) return items;
        const seen = new Set(prev.map((c) => c.id));
        return [...prev, ...items.filter((c) => !seen.has(c.id))];
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to load older conversations");
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const refreshKbs = async () => {
    if (!isSignedIn) return;
    setKnowledgeBases(await api.listKnowledgeBases());
  };

  const handleSelectChat = async (id: string) => {
    selectingChatIdRef.current = id;
    const cached = chatCacheRef.current[id];

    if (cached) {
      setActiveChat(cached);
      setSystemPrompt(cached.system_prompt);
      if (cached.active_models.length > 0) {
        setSelectedModels(sanitizeSelectedModels(cached.active_models, models));
      }
      setIsLoadingChat(false);
    } else {
      const summary = chats.find((c) => c.id === id) || olderChats.find((c) => c.id === id);
      setIsLoadingChat(true);
      setActiveChat({
        id,
        title: summary?.title ?? "Loading...",
        project_id: summary?.project_id ?? null,
        active_models: summary?.active_models ?? selectedModels,
        system_prompt: "",
        created_at: summary?.created_at ?? new Date().toISOString(),
        updated_at: summary?.updated_at ?? new Date().toISOString(),
        turns: [],
      });
      if (summary?.active_models && summary.active_models.length > 0) {
        setSelectedModels(sanitizeSelectedModels(summary.active_models, models));
      }
    }

    try {
      const detail = await api.getChat(id);
      chatCacheRef.current[id] = detail;
      if (selectingChatIdRef.current !== id) return;
      setActiveChat(detail);
      setSystemPrompt(detail.system_prompt);
      if (detail.active_models.length > 0) {
        setSelectedModels(sanitizeSelectedModels(detail.active_models, models));
      }
    } catch (err) {
      if (selectingChatIdRef.current === id) {
        setErrorBanner(err instanceof Error ? err.message : "Failed to load conversation");
      }
    } finally {
      if (selectingChatIdRef.current === id) {
        setIsLoadingChat(false);
      }
    }
  };

  const handleNewChat = async () => {
    if (!isSignedIn) {
      setActiveChat(null);
      setErrorBanner(null);
      return;
    }
    const created = await api.createChat({ active_models: selectedModels, system_prompt: systemPrompt });
    chatCacheRef.current[created.id] = created;
    setActiveChat(created);
    await refreshChats();
  };

  const handleDeleteChat = async (id: string) => {
    await api.deleteChat(id);
    delete chatCacheRef.current[id];
    setOlderChats((prev) => prev.filter((c) => c.id !== id));
    if (activeChat?.id === id) {
      setActiveChat(null);
    }
    await refreshChats();
  };

  const handleRenameChat = async (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const updated = await api.updateChat(id, { title: trimmed });
    setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title: updated.title } : c)));
    setOlderChats((prev) => prev.map((c) => (c.id === id ? { ...c, title: updated.title } : c)));
    if (chatCacheRef.current[id]) {
      chatCacheRef.current[id] = { ...chatCacheRef.current[id], title: updated.title };
    }
    if (activeChat?.id === id) {
      setActiveChat((prev) => (prev ? { ...prev, title: updated.title } : prev));
    }
  };

  const handleToggleModel = (modelId: string) => {
    setSelectedModels((prev) => {
      if (prev.includes(modelId)) {
        return prev.length > 1 ? prev.filter((id) => id !== modelId) : prev;
      }
      if (prev.length >= 6) return prev;
      return [...prev, modelId];
    });
  };

  const handleAddCustomModel = (modelId: string) => {
    setSelectedModels((prev) => {
      if (prev.includes(modelId) || prev.length >= 6) return prev;
      return [...prev, modelId];
    });
  };

  const handleSaveProviderKey = async (provider: string, apiKey: string, baseUrl?: string) => {
    const updatedProviders = await api.saveProviderKey(provider, apiKey, baseUrl);
    setProviders(updatedProviders);
    setModels(await api.listModels());
  };

  const handleToggleKb = (kbId: string) => {
    setActiveKbIds((prev) =>
      prev.includes(kbId) ? prev.filter((id) => id !== kbId) : [...prev, kbId]
    );
  };

  const handleCreateKb = async (name: string, description: string) => {
    const created = await api.createKnowledgeBase(name, description);
    await refreshKbs();
    setActiveKbIds((prev) => [...prev, created.id]);
  };

  const handleDeleteKb = async (kbId: string) => {
    await api.deleteKnowledgeBase(kbId);
    setActiveKbIds((prev) => prev.filter((id) => id !== kbId));
    await refreshKbs();
  };

  const handleUploadFile = async (kbId: string, file: File) => {
    await api.uploadDocument(file, kbId);
    await refreshKbs();
  };

  const handleDeleteDoc = async (docId: string) => {
    await api.deleteDocument(docId);
    await refreshKbs();
  };

  const handleOpenCitations = (citations: Citation[], activeId?: number) => {
    setDrawerCitations(citations);
    setActiveCitationId(activeId ?? (citations[0]?.citation_id || null));
  };

  const handleSelectWinner = async (turnId: string, messageId: string) => {
    if (!activeChat) return;
    const updatedTurn = await api.selectTurnWinner(activeChat.id, turnId, messageId);
    setActiveChat((prev) =>
      prev
        ? {
            ...prev,
            turns: prev.turns.map((t) => (t.id === turnId ? { ...t, selected_response_id: updatedTurn.selected_response_id } : t)),
          }
        : prev,
    );
  };

  const handleBoostPrompt = async () => {
    if (!promptInput.trim()) return;
    const original = promptInput;
    setIsBoosting(true);
    setErrorBanner(null);
    try {
      const res = await api.boostPrompt(original, selectedModels[0]);
      setPreBoostPrompt(original);
      setPromptInput(res.enhanced);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Prompt boost failed");
    } finally {
      setIsBoosting(false);
    }
  };

  const handleUndoBoost = () => {
    if (preBoostPrompt !== null) {
      setPromptInput(preBoostPrompt);
      setPreBoostPrompt(null);
    }
  };

  const applyStreamFrame = (
    frame: StreamFrame,
    promptText: string,
    modelsSnapshot: string[],
    optimisticTurnId?: string,
  ) => {
    if (frame.event === "chunk") {
      enqueueChunk(frame.data.turn_id, frame.data.message_id, frame.data.delta);
      return;
    }

    if (
      frame.event === "model_done" ||
      frame.event === "model_error" ||
      frame.event === "stream_complete"
    ) {
      flushPendingChunks();
    }

    setActiveChat((prev) => {
      if (!prev) return prev;

      if (frame.event === "turn_created") {
        const now = new Date().toISOString();
        const citations = frame.data.citations || [];
        const userMsg: Message = {
          id: frame.data.user_message_id,
          turn_id: frame.data.turn_id,
          role: "user",
          model_id: null,
          content: promptText,
          status: "completed",
          error_message: null,
          citations,
          input_tokens: 0,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: now,
        };
        const assistantStubs: Message[] = modelsSnapshot.map((mid) => ({
          id: frame.data.assistant_message_ids[mid],
          turn_id: frame.data.turn_id,
          role: "assistant",
          model_id: mid,
          content: "",
          status: "streaming",
          error_message: null,
          citations,
          input_tokens: 0,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: now,
        }));
        const newTurn: Turn = {
          id: frame.data.turn_id,
          turn_index: frame.data.turn_index,
          selected_response_id: null,
          created_at: now,
          messages: [userMsg, ...assistantStubs],
        };
        const hasOptimistic =
          optimisticTurnId && prev.turns.some((t) => t.id === optimisticTurnId);
        return {
          ...prev,
          turns: hasOptimistic
            ? prev.turns.map((t) => (t.id === optimisticTurnId ? newTurn : t))
            : [...prev.turns, newTurn],
        };
      }

      if (frame.event === "model_failover") {
        return {
          ...prev,
          turns: prev.turns.map((t) =>
            t.id !== frame.data.turn_id
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === frame.data.message_id
                      ? {
                          ...m,
                          model_id: frame.data.fallback_model_id,
                          failover: {
                            original_model_id: frame.data.original_model_id,
                            reason: frame.data.reason,
                          },
                        }
                      : m,
                  ),
                },
          ),
        };
      }

      if (frame.event === "model_done") {
        return {
          ...prev,
          turns: prev.turns.map((t) =>
            t.id !== frame.data.turn_id
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === frame.data.message_id
                      ? {
                          ...m,
                          status: "completed",
                          input_tokens: frame.data.input_tokens,
                          output_tokens: frame.data.output_tokens,
                          cost_usd: frame.data.cost_usd,
                          ttft_ms: frame.data.ttft_ms,
                          total_ms: frame.data.total_ms,
                        }
                      : m,
                  ),
                },
          ),
        };
      }

      if (frame.event === "model_error") {
        return {
          ...prev,
          turns: prev.turns.map((t) =>
            t.id !== frame.data.turn_id
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === frame.data.message_id
                      ? { ...m, status: "error", error_message: frame.data.error }
                      : m,
                  ),
                },
          ),
        };
      }

      if (frame.event === "stream_complete") {
        return {
          ...prev,
          turns: prev.turns.map((t) =>
            t.id !== frame.data.turn_id
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.status === "streaming"
                      ? m.content
                        ? { ...m, status: "completed" }
                        : { ...m, status: "error", error_message: "Stream completed without response from provider." }
                      : m
                  ),
                },
          ),
        };
      }

      return prev;
    });
  };

  const handleSend = async () => {
    const promptText = promptInput.trim();
    if (!promptText || selectedModels.length === 0) return;

    setErrorBanner(null);
    setPromptInput("");
    setPreBoostPrompt(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const modelsSnapshot = [...selectedModels];
    const now = new Date().toISOString();
    const optimisticTurnId = `optimistic-turn-${Date.now()}`;
    const optimisticTurn: Turn = {
      id: optimisticTurnId,
      turn_index: activeChat?.turns.length ?? 0,
      selected_response_id: null,
      created_at: now,
      messages: [
        {
          id: `optimistic-user-${Date.now()}`,
          turn_id: optimisticTurnId,
          role: "user",
          model_id: null,
          content: promptText,
          status: "completed",
          error_message: null,
          citations: [],
          input_tokens: 0,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: now,
        },
        ...modelsSnapshot.map((mid, idx) => ({
          id: `optimistic-asst-${Date.now()}-${idx}`,
          turn_id: optimisticTurnId,
          role: "assistant" as const,
          model_id: mid,
          content: "",
          status: "streaming" as const,
          error_message: null,
          citations: [],
          input_tokens: 0,
          output_tokens: 0,
          cost_usd: 0,
          ttft_ms: null,
          total_ms: null,
          created_at: now,
        })),
      ],
    };

    // Show user prompt & streaming model cards immediately without waiting for network/RAG
    setActiveChat((prev) => {
      if (prev) {
        return { ...prev, turns: [...prev.turns, optimisticTurn] };
      }
      return {
        id: `optimistic-chat-${Date.now()}`,
        title: promptText.slice(0, 60),
        project_id: null,
        active_models: modelsSnapshot,
        system_prompt: systemPrompt,
        created_at: now,
        updated_at: now,
        turns: [optimisticTurn],
      };
    });

    try {
      let chat = activeChat;
      if (!chat) {
        const created = await api.createChat({ active_models: modelsSnapshot, system_prompt: systemPrompt });
        chat = created;
        setActiveChat((prev) => ({
          ...created,
          turns: prev?.turns ?? [],
        }));
      }

      await streamChatTurn(
        chat.id,
        {
          prompt: promptText,
          models: modelsSnapshot,
          system_prompt: systemPrompt,
          knowledge_base_ids: activeKbIds,
        },
        (frame) => applyStreamFrame(frame, promptText, modelsSnapshot, optimisticTurnId),
        controller.signal,
      );
      // Synchronize with database to ensure tokens, latency and content are 100% up to date
      const freshChat = await api.getChat(chat.id);
      chatCacheRef.current[freshChat.id] = freshChat;
      setActiveChat(freshChat);
      await refreshChats();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const errMsg = err instanceof Error ? err.message : "Streaming error";
        setErrorBanner(errMsg);
        setActiveChat((prev) =>
          prev
            ? {
                ...prev,
                turns: prev.turns.map((t) =>
                  t.id === optimisticTurnId
                    ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.role === "assistant" && m.status === "streaming"
                            ? { ...m, status: "error", error_message: errMsg }
                            : m,
                        ),
                      }
                    : t,
                ),
              }
            : prev,
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleRetryModel = async (turnId: string, messageId: string, modelId: string) => {
    if (!activeChat) return;

    // Set target card to streaming state immediately
    setActiveChat((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        turns: prev.turns.map((t) =>
          t.id !== turnId
            ? t
            : {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === messageId
                    ? { ...m, status: "streaming", content: "", error_message: null }
                    : m
                ),
              }
        ),
      };
    });

    try {
      await streamRetryTurnMessage(
        activeChat.id,
        turnId,
        { message_id: messageId, model_id: modelId },
        (frame) => {
          if (frame.event === "chunk") {
            enqueueChunk(frame.data.turn_id, frame.data.message_id, frame.data.delta);
          } else if (frame.event === "model_done") {
            flushPendingChunks();
            setActiveChat((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                turns: prev.turns.map((t) =>
                  t.id !== frame.data.turn_id
                    ? t
                    : {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === frame.data.message_id
                            ? {
                                ...m,
                                status: "completed",
                                input_tokens: frame.data.input_tokens,
                                output_tokens: frame.data.output_tokens,
                                cost_usd: frame.data.cost_usd,
                                ttft_ms: frame.data.ttft_ms,
                                total_ms: frame.data.total_ms,
                              }
                            : m
                        ),
                      }
                ),
              };
            });
          } else if (frame.event === "model_error") {
            flushPendingChunks();
            setActiveChat((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                turns: prev.turns.map((t) =>
                  t.id !== frame.data.turn_id
                    ? t
                    : {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === frame.data.message_id
                            ? { ...m, status: "error", error_message: frame.data.error }
                            : m
                        ),
                      }
                ),
              };
            });
          }
        }
      );

      const freshChat = await api.getChat(activeChat.id);
      setActiveChat(freshChat);
    } catch (err) {
      setActiveChat((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          turns: prev.turns.map((t) =>
            t.id !== turnId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === messageId
                      ? { ...m, status: "error", error_message: err instanceof Error ? err.message : "Retry failed" }
                      : m
                  ),
                }
          ),
        };
      });
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleExportChat = (format: "markdown" | "json") => {
    if (!activeChat || activeChat.turns.length === 0) return;

    const safeTitle = (activeChat.title || "conversation").replace(/[^a-zA-Z0-9_-]/g, "_");

    if (format === "json") {
      const dataStr = JSON.stringify(activeChat, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeTitle}.json`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    let md = `# ${activeChat.title || "PolyMind Chat"}\n\n`;
    if (activeChat.system_prompt) {
      md += `> **System Prompt:** ${activeChat.system_prompt}\n\n---\n\n`;
    }

    activeChat.turns.forEach((turn, idx) => {
      const userMsg = turn.messages.find((m) => m.role === "user");
      const assistantMsgs = turn.messages.filter((m) => m.role === "assistant");

      md += `## Turn ${idx + 1}\n\n`;
      if (userMsg) {
        md += `### 👤 User Prompt\n${userMsg.content}\n\n`;
      }

      md += `### 🤖 Model Responses\n\n`;
      assistantMsgs.forEach((msg) => {
        const isWinner = turn.selected_response_id === msg.id;
        md += `#### ${msg.model_id} ${isWinner ? "🏆 (Chosen Winner)" : ""}\n\n`;
        md += `${msg.content}\n\n`;
        const totalTokens = (msg.input_tokens || 0) + (msg.output_tokens || 0);
        if (totalTokens || msg.total_ms) {
          md += `*Stats: ${totalTokens} tokens | ${msg.total_ms || 0}ms*\n\n`;
        }
      });
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeTitle}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const configuredCount = providers.filter((p) => p.is_configured).length;

  return (
    <div className="flex h-screen h-[100dvh] overflow-hidden bg-canvas text-[#F4F4F5]">
      <Sidebar
        chats={chats}
        olderChats={olderChats}
        olderLoaded={olderLoaded}
        hasMoreOlder={hasMoreOlder}
        isLoadingOlder={isLoadingOlder}
        activeChatId={activeChat?.id ?? null}
        configuredCount={configuredCount}
        isOpen={sidebarOpen}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        onLoadOlderChats={() => void fetchOlderBatch(0, false)}
        onLoadMoreOlderChats={() => void fetchOlderBatch(olderChats.length, true)}
        onOpenSettings={(tab) => {
          setSettingsTab(tab ?? "appearance");
          setSettingsOpen(true);
        }}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">
        <ModelPickerBar
          layoutMode={layoutMode}
          sidebarOpen={sidebarOpen}
          hasTurns={(activeChat?.turns?.length ?? 0) > 0}
          onToggleSidebar={handleToggleSidebar}
          onSelectLayoutMode={handleSelectLayoutMode}
          onExportChat={handleExportChat}
        />

        {errorBanner && (
          <div className="flex items-center justify-between border-b border-red-500/20 bg-red-950/20 px-4 py-2 text-xs text-red-300">
            <span>{errorBanner}</span>
            <button onClick={() => setErrorBanner(null)} className="text-red-400 hover:text-red-200 transition">
              Dismiss
            </button>
          </div>
        )}

        <CompareGrid
          turns={activeChat?.turns ?? []}
          models={models}
          layoutMode={layoutMode}
          isLoading={isLoadingChat}
          onSelectWinner={handleSelectWinner}
          onOpenCitations={(citations) => handleOpenCitations(citations)}
          onRetry={handleRetryModel}
        />

        <PromptComposer
          value={promptInput}
          isStreaming={isStreaming}
          isBoosting={isBoosting}
          canUndoBoost={preBoostPrompt !== null}
          models={models}
          selectedModels={selectedModels}
          activeKbCount={activeKbIds.length}
          systemPrompt={systemPrompt}
          onChange={(val) => {
            setPromptInput(val);
            if (!val.trim()) setPreBoostPrompt(null);
          }}
          onSend={handleSend}
          onStop={handleStop}
          onBoost={handleBoostPrompt}
          onUndoBoost={handleUndoBoost}
          onToggleModel={handleToggleModel}
          onAddCustomModel={handleAddCustomModel}
          onOpenKnowledgeModal={() => setKbModalOpen(true)}
          onUpdateSystemPrompt={setSystemPrompt}
          onNewChat={handleNewChat}
        />

        <CitationDrawer
          open={drawerCitations.length > 0}
          citations={drawerCitations}
          activeCitationId={activeCitationId}
          onClose={() => setDrawerCitations([])}
          onSelectCitation={(id) => setActiveCitationId(id)}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        providers={providers}
        onClose={() => setSettingsOpen(false)}
        onSaveKey={handleSaveProviderKey}
      />

      <KnowledgeBaseModal
        open={kbModalOpen}
        knowledgeBases={knowledgeBases}
        activeKbIds={activeKbIds}
        onClose={() => setKbModalOpen(false)}
        onToggleKb={handleToggleKb}
        onCreateKb={handleCreateKb}
        onDeleteKb={handleDeleteKb}
        onUploadFile={handleUploadFile}
        onDeleteDoc={handleDeleteDoc}
      />
    </div>
  );
}
