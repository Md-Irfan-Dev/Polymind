"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, KeyRound, Lock, LogIn, MessageSquarePlus, Trash2, X } from "lucide-react";
import type { ConversationSummary } from "@/lib/types";
import { useAppAuth } from "@/components/AuthProvider";
import { UserAccountNav } from "@/components/UserAccountNav";

interface SidebarProps {
  chats: ConversationSummary[];
  activeChatId: string | null;
  configuredCount: number;
  isOpen?: boolean;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
  onClose?: () => void;
}

export function Sidebar({
  chats,
  activeChatId,
  configuredCount,
  isOpen = true,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onOpenSettings,
  onClose,
}: SidebarProps) {
  const { isSignedIn } = useAppAuth();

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

  const handleOpenSettings = () => {
    onOpenSettings();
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
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181818] p-1">
                <Image
                  src="/logo-icon.png"
                  alt="PolyMind Logo"
                  width={22}
                  height={22}
                  className="h-full w-full object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-[#F4F4F5]">
                  PolyMind
                </h1>
                <p className="text-[11px] text-[#A1A1AA]">Multi-LLM Workspace</p>
              </div>
            </div>

            {/* Close button on mobile phones / tablets */}
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150 md:hidden"
              title="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3">
            {isSignedIn ? (
              <button
                onClick={handleNewChat}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>New Chat</span>
              </button>
            ) : (
              <Link
                href="/sign-in"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In to Save Chats</span>
              </Link>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-1">
            <p className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Conversations
            </p>
            {isSignedIn ? (
              <div className="space-y-0.5">
                {chats.length === 0 ? (
                  <div className="px-2.5 py-6 text-center">
                    <p className="text-xs text-[#71717A]">No conversations yet</p>
                  </div>
                ) : (
                  chats.map((chat) => {
                    const active = chat.id === activeChatId;
                    return (
                      <div
                        key={chat.id}
                        className={`group flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition duration-150 ${
                          active
                            ? "bg-white/[0.08] text-[#F4F4F5] font-medium"
                            : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]"
                        }`}
                      >
                        <button
                          onClick={() => handleSelectChat(chat.id)}
                          className="flex-1 truncate text-left"
                          title={chat.title}
                        >
                          {chat.title}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteChat(chat.id);
                          }}
                          className="ml-2 hidden rounded p-1 text-[#71717A] hover:bg-red-500/10 hover:text-red-400 group-hover:block transition duration-150"
                          title="Delete chat"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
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

          <div className="space-y-2 border-t border-white/[0.08] p-3">
            <UserAccountNav />
            <button
              onClick={handleOpenSettings}
              className="flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition duration-150 hover:border-white/[0.16] hover:text-[#F4F4F5]"
            >
              <span className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 text-[#71717A]" />
                API Keys &amp; Providers
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-mono border ${
                  configuredCount > 0
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    : "border-white/[0.08] bg-white/[0.04] text-[#71717A]"
                }`}
              >
                {configuredCount} ready
              </span>
            </button>
            <div className="pt-2 text-center text-[10px] text-[#52525B] tracking-tight">
              Developed &amp; Maintained by Mohammed Irfan
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
