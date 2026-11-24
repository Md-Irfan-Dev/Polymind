"use client";

import React from "react";
import Link from "next/link";
import { LogIn, LogOut, User } from "lucide-react";
import { UserButton, useClerk, useUser } from "@clerk/nextjs";

export function UserAccountNav() {
  const isClerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!isClerkEnabled) {
    return <GuestAccountNav />;
  }

  return <ClerkAccountNav />;
}

function GuestAccountNav() {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2 text-xs text-[#A1A1AA]">
      <span className="flex items-center gap-2">
        <User className="h-3.5 w-3.5 text-[#71717A]" />
        <span>Guest Mode</span>
      </span>
      <Link
        href="/sign-in"
        className="text-[11px] font-medium text-[#F4F4F5] hover:underline"
      >
        Sign In
      </Link>
    </div>
  );
}

function ClerkAccountNav() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return (
      <div className="flex h-10 w-full animate-pulse items-center rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2" />
    );
  }

  if (isSignedIn) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-6 w-6 ring-1 ring-white/10",
              },
            }}
          />
          <div className="flex flex-col truncate max-w-[110px]">
            <span className="truncate text-xs font-medium text-[#F4F4F5]">
              {user?.fullName || user?.firstName || "Account"}
            </span>
            <span className="truncate text-[10px] text-[#71717A]">
              {user?.primaryEmailAddress?.emailAddress || "Online"}
            </span>
          </div>
        </div>

        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          title="Log out of PolyMind"
          className="flex items-center gap-1 rounded px-1.5 py-1 text-[#71717A] transition duration-150 hover:bg-white/[0.06] hover:text-[#F4F4F5]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="text-[11px]">Log out</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2">
      <div className="flex w-full items-center justify-between">
        <span className="text-xs text-[#71717A]">Not signed in</span>
        <Link
          href="/sign-in"
          className="flex items-center gap-1 rounded-md bg-white/[0.08] px-2.5 py-1 text-xs font-medium text-[#F4F4F5] transition duration-150 hover:bg-white/[0.14]"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>Sign In</span>
        </Link>
      </div>
    </div>
  );
}
