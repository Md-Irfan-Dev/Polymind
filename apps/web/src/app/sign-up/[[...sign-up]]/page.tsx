import React, { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Cpu, ShieldCheck, Zap, Layers } from "lucide-react";
import { ModelIcon } from "@/components/ModelIcon";
import { SHOWCASE_MODELS } from "@/lib/models";

export default function SignUpPage() {
  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-[#F4F4F5] flex flex-col lg:grid lg:grid-cols-12 overflow-x-hidden">
      {/* LEFT COLUMN: Clean Branding & Model Summary */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 xl:p-16 border-r border-white/[0.08] bg-[#121212] overflow-hidden">
        {/* Top brand header */}
        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181818] p-1.5 transition duration-150 group-hover:border-white/[0.16]">
              <Image
                src="/logo-icon.png"
                alt="PolyMind Logo"
                width={24}
                height={24}
                priority
              />
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#F4F4F5]">PolyMind</span>
          </Link>
          <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
            Multi-LLM Intelligence
          </span>
        </div>

        {/* Middle Showcase */}
        <div className="relative z-10 my-auto py-8 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#A1A1AA] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Create Your PolyMind Workspace
          </div>

          <h1 className="text-3xl xl:text-4xl font-semibold tracking-tight text-[#F4F4F5] leading-tight mb-4">
            Unleash multi-model AI without vendor lock-in.
          </h1>

          <p className="text-sm xl:text-base text-[#A1A1AA] mb-8 leading-relaxed">
            Connect your own API keys or use built-in free tier models. Compare answers, 
            upload knowledge base documents, and export high-fidelity research reports.
          </p>

          {/* Minimal Model Cards Visual */}
          <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-[#F4F4F5]">Simultaneous Orchestration</span>
              </div>
              <span className="text-[10px] font-mono text-[#71717A] bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                Active Cluster ({SHOWCASE_MODELS.length} LLMs)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {SHOWCASE_MODELS.map((model) => (
                <div
                  key={model.id}
                  className="rounded-lg border border-white/[0.08] bg-[#121212] p-2.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#F4F4F5] mb-1">
                      <div className="flex items-center gap-1.5 min-w-0 pr-1">
                        <ModelIcon modelId={model.id} className="h-3 w-3 shrink-0 rounded-sm" />
                        <span className="truncate">{model.shortName}</span>
                      </div>
                      <span className="text-[9px] text-[#71717A] bg-white/[0.04] px-1 rounded font-mono shrink-0">
                        {model.metricLabel}
                      </span>
                    </div>
                    <div className="space-y-1 py-1">
                      <div className="h-1.5 w-full rounded-full bg-white/[0.08]" />
                      <div className="h-1.5 w-4/5 rounded-full bg-white/[0.06]" />
                      <div className="h-1.5 w-3/4 rounded-full bg-white/[0.04]" />
                    </div>
                  </div>
                  <span className="text-[9px] text-[#71717A] mt-2 font-mono flex items-center gap-1 truncate">
                    <span className="truncate">{model.featureNote}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Value Props Row */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-2">
            <div className="flex items-center gap-2.5 text-xs text-[#A1A1AA]">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span>Private multi-tenant database isolation</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#A1A1AA]">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]">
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

      {/* RIGHT COLUMN: Ultra-Clean Authentication Form */}
      <div className="flex-1 lg:col-span-5 flex flex-col justify-between p-6 sm:p-12 relative bg-[#0A0A0A]">
        {/* Top navigation link */}
        <div className="flex items-center justify-between w-full">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition duration-150 group"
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
        <div className="my-auto mx-auto w-full max-w-[400px] py-8">
          <div className="mb-6 text-center lg:text-left">
            <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">Create an account</h2>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Start comparing multiple AI models in a unified, high-performance workspace.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#121212] p-2 sm:p-4 shadow-xl">
            <Suspense
              fallback={
                <div className="h-96 w-full animate-pulse rounded-lg bg-[#181818] border border-white/[0.08] flex items-center justify-center text-xs text-[#71717A]">
                  Loading registration...
                </div>
              }
            >
              <SignUp
                routing="path"
                path="/sign-up"
                signInUrl="/sign-in"
                fallbackRedirectUrl="/"
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "bg-transparent shadow-none border-0 p-2 sm:p-4",
                    headerTitle: "text-base font-semibold text-[#F4F4F5]",
                    headerSubtitle: "text-xs text-[#A1A1AA]",
                    formButtonPrimary:
                      "bg-white hover:bg-[#E4E4E7] text-[#0A0A0A] text-xs font-semibold py-2.5 transition duration-150 rounded-lg",
                    formFieldInput:
                      "bg-[#181818] border-white/[0.08] text-[#F4F4F5] text-xs focus:ring-1 focus:ring-white/20 focus:border-white/20 rounded-lg",
                    formFieldLabel: "text-xs font-medium text-[#A1A1AA]",
                    footerActionLink: "text-[#F4F4F5] hover:underline font-medium text-xs",
                    dividerLine: "bg-white/[0.08]",
                    dividerText: "text-[11px] text-[#71717A] uppercase",
                    socialButtonsBlockButton:
                      "border-white/[0.08] bg-[#181818] hover:bg-[#222222] text-[#F4F4F5] text-xs transition duration-150 rounded-lg",
                    socialButtonsBlockButtonText: "text-[#F4F4F5] font-medium text-xs",
                  },
                }}
              />
            </Suspense>
          </div>
        </div>

        {/* Minimalist footer */}
        <div className="text-center text-[11px] text-[#71717A] pt-4">
          End-to-end encrypted
        </div>
      </div>
    </div>
  );
}
