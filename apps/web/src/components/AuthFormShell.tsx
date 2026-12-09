"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const CLERK_AUTH_APPEARANCE = {
  elements: {
    rootBox: "w-full",
    cardBox:
      "w-full max-w-full rounded-xl border border-white/[0.08] bg-[#121212] shadow-2xl shadow-black/40 transition-all duration-300 group-hover/auth:border-white/[0.15] overflow-hidden",
    card: "w-full bg-transparent shadow-none border-0 px-6 py-7 sm:px-7",
    headerTitle: "text-[17px] font-semibold tracking-tight text-[#F4F4F5]",
    headerSubtitle: "text-xs text-[#A1A1AA] mt-0.5",
    socialButtonsBlockButton:
      "h-10 border border-white/[0.08] bg-[#181818] hover:bg-[#1F1F23] hover:border-white/[0.18] hover:shadow-[0_0_20px_-6px_rgba(255,255,255,0.12)] text-[#F4F4F5] text-xs font-medium transition-all duration-200 rounded-lg",
    socialButtonsBlockButtonText: "text-[#F4F4F5] font-medium text-xs",
    dividerLine: "bg-white/[0.08]",
    dividerText: "text-[10px] font-medium tracking-wider text-[#71717A] uppercase px-2",
    formFieldLabel: "text-xs font-medium text-[#A1A1AA] mb-1",
    formFieldInput:
      "h-10 bg-[#181818] border border-white/[0.08] hover:border-white/[0.15] text-[#F4F4F5] text-xs px-3.5 focus:ring-1 focus:ring-[#6366F1]/50 focus:border-[#6366F1] rounded-lg transition-all duration-200",
    formButtonPrimary:
      "h-10 bg-[#6366F1] hover:bg-[#5558EE] text-white text-xs font-semibold transition-all duration-200 rounded-lg shadow-[0_0_20px_-6px_rgba(99,102,241,0.5)] hover:shadow-[0_0_26px_-4px_rgba(99,102,241,0.7)]",
    footer: "bg-[#121212] border-t border-white/[0.06] px-6 py-4",
    footerActionText: "text-xs text-[#A1A1AA]",
    footerActionLink:
      "text-[#818CF8] hover:text-[#6366F1] hover:underline font-medium text-xs ml-1 transition-colors duration-150",
  },
} as const;

export function AuthFormShell({ title, subtitle, children }: AuthFormShellProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex-1 lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 xl:p-12 relative bg-[#0A0A0A] overflow-hidden"
      style={
        {
          "--mx": "50%",
          "--my": "45%",
        } as React.CSSProperties
      }
    >
      {/* Minimalistic cursor-following monochrome/indigo glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0.35,
          background:
            "radial-gradient(480px circle at var(--mx) var(--my), rgba(99, 102, 241, 0.08), transparent 70%)",
        }}
      />

      {/* Top navigation link */}
      <div className="relative z-10 flex items-center justify-between w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 -ml-2.5 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04] transition-all duration-150 group"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          Back to PolyMind
        </Link>

        {/* Mobile only logo */}
        <div className="flex items-center gap-2 lg:hidden">
          <Image
            src="/logo-icon.png"
            alt="PolyMind"
            width={20}
            height={20}
            style={{ height: "auto" }}
            priority
          />
          <span className="text-sm font-semibold text-[#F4F4F5]">PolyMind</span>
        </div>
      </div>

      {/* Central Auth Container */}
      <div className="relative z-10 my-auto mx-auto w-full max-w-[420px] py-8">
        <div className="mb-6 text-center lg:text-left">
          <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
            {title}
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Minimalistic hover-glow card wrapper */}
        <div className="group/auth relative rounded-xl transition-all duration-300 hover:shadow-[0_0_45px_-14px_rgba(99,102,241,0.28)]">
          {children}
        </div>
      </div>

      {/* Minimalist footer */}
      <div className="relative z-10 text-center text-[11px] text-[#71717A] pt-4">
        End-to-end encrypted
      </div>
    </div>
  );
}
