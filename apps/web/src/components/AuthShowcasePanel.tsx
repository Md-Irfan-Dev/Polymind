"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Zap } from "lucide-react";
import { ModelIcon } from "@/components/ModelIcon";
import { SHOWCASE_MODELS } from "@/lib/models";

interface AuthShowcasePanelProps {
  badgeText: string;
  headline: string;
  subtitle: string;
  streamTitle: string;
  streamTag: string;
}

const MODEL_HOVER_CLASSES: Record<string, string> = {
  indigo:
    "hover:border-indigo-500/45 hover:bg-indigo-500/[0.06] hover:shadow-[0_0_24px_-6px_rgba(99,102,241,0.45)]",
  emerald:
    "hover:border-emerald-500/45 hover:bg-emerald-500/[0.06] hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]",
  cyan:
    "hover:border-cyan-500/45 hover:bg-cyan-500/[0.06] hover:shadow-[0_0_24px_-6px_rgba(6,182,212,0.45)]",
};

export function AuthShowcasePanel({
  badgeText,
  headline,
  subtitle,
  streamTitle,
  streamTag,
}: AuthShowcasePanelProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={panelRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 xl:p-16 border-r border-white/[0.08] bg-[#121212] overflow-hidden"
      style={
        {
          "--mx": "50%",
          "--my": "45%",
        } as React.CSSProperties
      }
    >
      {/* Render-style subtle grid revealed around cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0.25,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(380px circle at var(--mx) var(--my), black 10%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(380px circle at var(--mx) var(--my), black 10%, transparent 80%)",
        }}
      />

      {/* Render-style radial indigo/cyan spotlight following mouse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background:
            "radial-gradient(520px circle at var(--mx) var(--my), rgba(99, 102, 241, 0.14), rgba(56, 189, 248, 0.05) 42%, transparent 72%)",
        }}
      />

      {/* Top brand header */}
      <div className="relative z-10 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181818] p-1.5 transition duration-200 group-hover:border-indigo-500/40 group-hover:shadow-[0_0_16px_rgba(99,102,241,0.3)]">
            <Image
              src="/logo-icon.png"
              alt="PolyMind Logo"
              width={24}
              height={24}
              priority
            />
          </div>
          <span className="text-lg font-semibold tracking-tight text-[#F4F4F5] transition-colors group-hover:text-white">
            PolyMind
          </span>
        </Link>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A1AA] transition duration-200 hover:border-indigo-500/30 hover:text-[#F4F4F5]">
          Multi-LLM Intelligence
        </span>
      </div>

      {/* Middle Showcase */}
      <div className="relative z-10 my-auto py-8 max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#A1A1AA] mb-6 transition duration-200 hover:border-emerald-500/30 hover:bg-emerald-500/[0.06] hover:text-[#F4F4F5]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {badgeText}
        </div>

        <h1 className="text-3xl xl:text-4xl font-semibold tracking-tight text-[#F4F4F5] leading-tight mb-4">
          {headline}
        </h1>

        <p className="text-sm xl:text-base text-[#A1A1AA] mb-8 leading-relaxed">
          {subtitle}
        </p>

        {/* Interactive Model Cards Visual */}
        <div className="group/panel rounded-xl border border-white/[0.08] bg-[#181818]/90 backdrop-blur-sm p-4 shadow-sm space-y-3 transition duration-300 hover:border-white/[0.16] hover:shadow-[0_12px_40px_-12px_rgba(99,102,241,0.22)]">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-medium text-[#F4F4F5]">{streamTitle}</span>
            </div>
            <span className="text-[10px] font-mono text-[#71717A] bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06] transition duration-200 group-hover/panel:border-indigo-500/30 group-hover/panel:text-[#A1A1AA]">
              {streamTag}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {SHOWCASE_MODELS.map((model) => {
              const colorClass =
                MODEL_HOVER_CLASSES[model.color] || MODEL_HOVER_CLASSES.indigo;
              return (
                <div
                  key={model.id}
                  className={`group/card rounded-lg border border-white/[0.08] bg-[#121212] p-2.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 cursor-default ${colorClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#F4F4F5] mb-1">
                      <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        <ModelIcon
                          modelId={model.id}
                          className="h-3 w-3 shrink-0 rounded-sm transition-transform duration-200 group-hover/card:scale-110"
                        />
                        <span className="truncate">{model.shortName}</span>
                      </div>
                      <span className="text-[9px] text-[#71717A] bg-white/[0.04] px-1 rounded font-mono shrink-0 transition-colors duration-200 group-hover/card:text-[#F4F4F5] group-hover/card:bg-white/[0.08]">
                        {model.metricLabel}
                      </span>
                    </div>
                    <div className="space-y-1 py-1">
                      <div className="h-1.5 w-full rounded-full bg-white/[0.08] transition-colors duration-200 group-hover/card:bg-white/[0.18]" />
                      <div className="h-1.5 w-4/5 rounded-full bg-white/[0.06] transition-all duration-300 group-hover/card:w-11/12 group-hover/card:bg-white/[0.14]" />
                      <div className="h-1.5 w-3/4 rounded-full bg-white/[0.04] transition-all duration-300 group-hover/card:w-5/6 group-hover/card:bg-white/[0.1]" />
                    </div>
                  </div>
                  <span className="text-[9px] text-[#71717A] mt-2 font-mono flex items-center gap-1 truncate transition-colors duration-200 group-hover/card:text-[#A1A1AA]">
                    <span className="truncate">{model.featureNote}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Value Props Row */}
        <div className="grid grid-cols-2 gap-4 mt-6 pt-2">
          <div className="group/prop flex items-center gap-2.5 text-xs text-[#A1A1AA] transition-colors duration-200 hover:text-[#F4F4F5] cursor-default">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA] transition duration-200 group-hover/prop:border-indigo-500/40 group-hover/prop:bg-indigo-500/10 group-hover/prop:text-indigo-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span>Private multi-tenant database isolation</span>
          </div>
          <div className="group/prop flex items-center gap-2.5 text-xs text-[#A1A1AA] transition-colors duration-200 hover:text-[#F4F4F5] cursor-default">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA] transition duration-200 group-hover/prop:border-cyan-500/40 group-hover/prop:bg-cyan-500/10 group-hover/prop:text-cyan-400">
              <Zap className="h-4 w-4" />
            </div>
            <span>Intelligent auto-failover fallback</span>
          </div>
        </div>
      </div>

      {/* Bottom footer notice */}
      <div className="relative z-10 flex items-center justify-between text-xs text-[#71717A] pt-6 border-t border-white/[0.06]">
        <span>&copy; PolyMind Workspace</span>
        <span>Encrypted Session</span>
      </div>
    </div>
  );
}
