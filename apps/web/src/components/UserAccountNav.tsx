"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  LogIn,
  LogOut,
  Palette,
  Settings,
  User,
  UserCog,
} from "lucide-react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useAppTheme } from "@/components/ThemeProvider";

export type SettingsTab = "appearance" | "api_keys";

interface UserAccountNavProps {
  configuredCount: number;
  onOpenSettings: (tab?: SettingsTab) => void;
}

export function UserAccountNav({ configuredCount, onOpenSettings }: UserAccountNavProps) {
  const isClerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!isClerkEnabled) {
    return (
      <GuestAccountNav
        configuredCount={configuredCount}
        onOpenSettings={onOpenSettings}
      />
    );
  }

  return (
    <ClerkAccountNav
      configuredCount={configuredCount}
      onOpenSettings={onOpenSettings}
    />
  );
}

function GuestAccountNav({ configuredCount, onOpenSettings }: UserAccountNavProps) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#181818] px-3 py-2 text-xs text-[#A1A1AA]">
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[#A1A1AA]">
          <User className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#F4F4F5]">Guest Mode</p>
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1 text-[10px] font-medium text-[#818CF8] hover:underline"
          >
            <LogIn className="h-2.5 w-2.5" />
            Sign In
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenSettings("appearance")}
        title={`Settings (${configuredCount} providers ready)`}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
      >
        <Settings className="h-4 w-4" />
      </button>
    </div>
  );
}

function ClerkAccountNav({ configuredCount, onOpenSettings }: UserAccountNavProps) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const { theme } = useAppTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex h-11 w-full animate-pulse items-center rounded-xl border border-white/[0.08] bg-[#181818] px-3 py-2" />
    );
  }

  if (!isSignedIn) {
    return (
      <GuestAccountNav
        configuredCount={configuredCount}
        onOpenSettings={onOpenSettings}
      />
    );
  }

  const displayName = user?.fullName || user?.firstName || "Account";
  const email = user?.primaryEmailAddress?.emailAddress || "";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      {/* Upward Popover Menu */}
      {menuOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 rounded-2xl border border-white/[0.1] bg-[#141416] p-1.5 shadow-2xl z-50">
          {/* User Identity Header */}
          <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-white/[0.08]">
            {user?.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={displayName}
                className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-white/10"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6366F1] text-xs font-semibold text-white">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#F4F4F5]">{displayName}</p>
              {email && (
                <p className="truncate text-[11px] text-[#71717A]" title={email}>
                  {email}
                </p>
              )}
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-1 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings("appearance");
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] transition hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-2.5">
                <Palette className="h-3.5 w-3.5 text-[#818CF8]" />
                <span>Themes</span>
              </span>
              <span className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] capitalize text-[#A1A1AA]">
                {theme}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings("api_keys");
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] transition hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-2.5">
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                <span>API Keys &amp; Providers</span>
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

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings("appearance");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] transition hover:bg-white/[0.06]"
            >
              <Settings className="h-3.5 w-3.5 text-[#A1A1AA]" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openUserProfile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-[#F4F4F5] transition hover:bg-white/[0.06]"
            >
              <UserCog className="h-3.5 w-3.5 text-[#A1A1AA]" />
              <span>Profile &amp; Account</span>
            </button>
          </div>

          {/* Logout */}
          <div className="border-t border-white/[0.08] pt-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void signOut({ redirectUrl: "/" });
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      )}

      {/* Unified User Row with Settings Icon on the Right */}
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#181818] px-2.5 py-2 text-left transition duration-150 hover:border-white/[0.16] hover:bg-[#1E1E22]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={displayName}
              className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/10"
            />
          ) : (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6366F1] text-[11px] font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="truncate text-xs font-medium text-[#F4F4F5]">
              {displayName}
            </span>
            <span className="truncate text-[10px] text-[#71717A]">
              {email || `${configuredCount} providers ready`}
            </span>
          </div>
        </div>

        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
          title="Account, Themes & API Settings"
        >
          <Settings className="h-4 w-4" />
        </span>
      </button>
    </div>
  );
}
