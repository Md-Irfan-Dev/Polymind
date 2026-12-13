"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Loader2, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import type { ConversationSummary } from "@/lib/types";
import { useAppAuth } from "@/components/AuthProvider";
import { type SettingsTab, UserAccountNav } from "@/components/UserAccountNav";

interface SidebarProps {
  chats: ConversationSummary[];
  olderChats: ConversationSummary[];
  olderLoaded: boolean;
  hasMoreOlder: boolean;
  isLoadingOlder: boolean;
  activeChatId: string | null;
  configuredCount: number;
  isOpen?: boolean;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onRenameChat: (id: string, title: string) => Promise<void>;
  onDeleteChat: (id: string) => void;
  onLoadOlderChats: () => void;
  onLoadMoreOlderChats: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onClose?: () => void;
}

type RecentDateGroup = "Today" | "Yesterday" | "Previous 7 days";

const RECENT_GROUP_ORDER: RecentDateGroup[] = ["Today", "Yesterday", "Previous 7 days"];

function getRecentDateGroup(isoDate: string): RecentDateGroup {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Previous 7 days";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.floor((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return "Previous 7 days";
}

export function Sidebar({
  chats,
  olderChats,
  olderLoaded,
  hasMoreOlder,
  isLoadingOlder,
  activeChatId,
  configuredCount,
  isOpen = true,
  onSelectChat,
  onNewChat,
  onRenameChat,
  onDeleteChat,
  onLoadOlderChats,
  onLoadMoreOlderChats,
  onOpenSettings,
  onClose,
}: SidebarProps) {
  const { isLoaded, isSignedIn } = useAppAuth();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const groupedRecentChats = useMemo(() => {
    const groups: Record<RecentDateGroup, ConversationSummary[]> = {
      Today: [],
      Yesterday: [],
      "Previous 7 days": [],
    };
    for (const chat of chats) {
      const key = getRecentDateGroup(chat.updated_at || chat.created_at);
      groups[key].push(chat);
    }
    return RECENT_GROUP_ORDER.filter((label) => groups[label].length > 0).map((label) => ({
      label,
      items: groups[label],
    }));
  }, [chats]);

  const startRename = (chat: ConversationSummary) => {
    setEditingId(chat.id);
    setDraftTitle(chat.title);
  };

  const commitRename = async (id: string) => {
    const trimmed = draftTitle.trim();
    setEditingId(null);
    if (!trimmed) return;
    await onRenameChat(id, trimmed);
  };

  const handleSelectChat = (id: string) => {
    onSelectChat(id);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      onClose?.();
    }
  };

  const handleNewChat = () => {
    onNewChat();
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      onClose?.();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onNewChat();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onNewChat]);

  const handleOpenSettings = (tab?: SettingsTab) => {
    onOpenSettings(tab);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      onClose?.();
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-150 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full h-[100dvh] shrink-0 flex-col bg-[#121212] transition-all duration-150 ease-out md:static md:h-screen md:h-[100dvh] ${
          isOpen
            ? "w-72 max-w-[85vw] translate-x-0 border-r border-white/[0.08] opacity-100 shadow-2xl md:w-64 md:translate-x-0 md:shadow-none"
            : "w-0 -translate-x-full border-r-0 opacity-0 pointer-events-none overflow-hidden md:w-0 md:-translate-x-full"
        }`}
      >
        <div className="flex h-full w-72 md:w-64 shrink-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo-icon.png"
                alt="PolyMind Logo"
                width={22}
                height={22}
                className="h-[22px] w-[22px] shrink-0 object-contain"
                priority
              />
              <h1 className="text-[15px] font-semibold tracking-tight text-[#F4F4F5]">
                PolyMind
              </h1>
            </div>

            {/* Close button on mobile phones / tablets */}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150 md:hidden"
              title="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="px-3 pb-3">
            <button
              onClick={handleNewChat}
              disabled={!isLoaded}
              className="group flex w-full items-center justify-between rounded-xl border border-white/[0.1] bg-white/[0.04] px-2.5 py-2 text-[13px] font-medium text-[#F4F4F5] shadow-sm transition-all duration-150 hover:border-indigo-500/40 hover:bg-indigo-500/10 active:scale-[0.99] disabled:opacity-50"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#6366F1] text-white shadow-sm">
                  <Plus className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-90" />
                </span>
                <span>New chat</span>
              </span>
              <kbd className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A] transition-colors group-hover:text-[#A1A1AA]">
                Alt N
              </kbd>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 py-1">
            {!isLoaded ? (
              <div className="space-y-1.5 px-2 py-2">
                <div className="h-7 w-full animate-pulse rounded-lg bg-white/[0.04]" />
                <div className="h-7 w-4/5 animate-pulse rounded-lg bg-white/[0.04]" />
              </div>
            ) : isSignedIn ? (
              (() => {
                const renderChatRow = (chat: ConversationSummary) => {
                  const active = chat.id === activeChatId;
                  const isEditing = editingId === chat.id;
                  return (
                    <div
                      key={chat.id}
                      className={`group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] leading-5 transition duration-150 ${
                        active
                          ? "bg-white/[0.08] font-medium text-[#F4F4F5]"
                          : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-1 min-w-0">
                          <input
                            autoFocus
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") void commitRename(chat.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            onBlur={() => void commitRename(chat.id)}
                            className="flex-1 min-w-0 rounded border border-white/[0.16] bg-[#121212] px-1.5 py-0.5 text-[13px] text-[#F4F4F5] focus:outline-none"
                          />
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              void commitRename(chat.id);
                            }}
                            className="rounded p-1 text-emerald-400 hover:bg-emerald-500/10"
                            title="Save title"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleSelectChat(chat.id)}
                            className="flex-1 truncate text-left"
                            title={chat.title}
                          >
                            {chat.title}
                          </button>
                          <div className="ml-1 flex items-center gap-0.5 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-150">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startRename(chat);
                              }}
                              className="rounded p-1 text-[#71717A] hover:bg-white/[0.08] hover:text-[#F4F4F5] transition duration-150"
                              title="Rename chat"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChat(chat.id);
                              }}
                              className="rounded p-1 text-[#71717A] hover:bg-red-500/10 hover:text-red-400 transition duration-150"
                              title="Delete chat"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                };

                return (
                  <div className="space-y-3 pb-2">
                    {groupedRecentChats.length === 0 ? (
                      <div className="px-2.5 py-3">
                        <p className="text-xs text-[#71717A]">No recent conversations</p>
                      </div>
                    ) : (
                      groupedRecentChats.map((group) => (
                        <div key={group.label}>
                          <p className="px-2.5 pb-1 text-[11px] font-medium text-[#71717A]">
                            {group.label}
                          </p>
                          <div className="space-y-0.5">{group.items.map(renderChatRow)}</div>
                        </div>
                      ))
                    )}

                    {/* Separate Older Section (Lazy-loaded from DB) */}
                    <div>
                      <p className="px-2.5 pb-1 text-[11px] font-medium text-[#71717A]">
                        Older
                      </p>
                      {!olderLoaded ? (
                        <button
                          type="button"
                          onClick={onLoadOlderChats}
                          disabled={isLoadingOlder}
                          className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#71717A] transition duration-150 hover:bg-white/[0.04] hover:text-[#F4F4F5] disabled:opacity-50"
                        >
                          {isLoadingOlder ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Loading older chats...</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              <span>View older chats</span>
                            </>
                          )}
                        </button>
                      ) : olderChats.length === 0 ? (
                        <p className="px-2.5 py-1 text-xs text-[#71717A]">
                          No older conversations
                        </p>
                      ) : (
                        <div className="space-y-0.5">
                          {olderChats.map(renderChatRow)}
                          {hasMoreOlder && (
                            <button
                              type="button"
                              onClick={onLoadMoreOlderChats}
                              disabled={isLoadingOlder}
                              className="mt-1 flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#71717A] transition duration-150 hover:bg-white/[0.04] hover:text-[#F4F4F5] disabled:opacity-50"
                            >
                              {isLoadingOlder ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  <span>Loading...</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-3.5 w-3.5" />
                                  <span>Load more</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="mx-1 my-2 rounded-xl border border-white/[0.06] bg-[#151515] p-3.5 text-center">
                <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#181818] text-[#A1A1AA]">
                  <Lock className="h-3.5 w-3.5" />
                </div>
                <p className="text-xs font-medium text-[#F4F4F5]">History Locked</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#71717A]">
                  Sign in to save multi-model conversations and sync across devices.
                </p>
                <Link
                  href="/sign-in"
                  className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#181818] px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5] hover:bg-white/[0.08] transition duration-150"
                >
                  <span>Sign In</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-1.5 border-t border-white/[0.08] px-2.5 py-2.5">
            <UserAccountNav
              configuredCount={configuredCount}
              onOpenSettings={handleOpenSettings}
            />
            <p className="px-2 text-center text-[10px] text-[#52525B] tracking-tight">
              Developed &amp; Maintained by Mohammed Irfan
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
