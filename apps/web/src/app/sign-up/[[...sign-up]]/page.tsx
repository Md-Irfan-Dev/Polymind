import type { Metadata } from "next";
import React, { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { AuthShowcasePanel } from "@/components/AuthShowcasePanel";
import { SHOWCASE_MODELS } from "@/lib/models";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a PolyMind workspace to benchmark frontier LLMs side-by-side.",
  robots: { index: false, follow: true },
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-[#F4F4F5] flex flex-col lg:grid lg:grid-cols-12 overflow-x-hidden">
      <AuthShowcasePanel
        badgeText="Create Your PolyMind Workspace"
        headline="Unleash multi-model AI without vendor lock-in."
        subtitle="Connect your own API keys or use built-in free tier models. Compare answers, upload knowledge base documents, and export high-fidelity research reports."
        streamTitle="Simultaneous Orchestration"
        streamTag={`Active Cluster (${SHOWCASE_MODELS.length} LLMs)`}
      />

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
        <div className="my-auto mx-auto w-full max-w-[420px] py-8">
          <div className="mb-6 text-center lg:text-left">
            <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">Create an account</h2>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Start comparing multiple AI models in a unified, high-performance workspace.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-96 w-full animate-pulse rounded-xl bg-[#121212] border border-white/[0.08] flex items-center justify-center text-xs text-[#71717A]">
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
                  cardBox:
                    "w-full max-w-full rounded-xl border border-white/[0.08] bg-[#121212] shadow-xl overflow-hidden",
                  card: "w-full bg-transparent shadow-none border-0 px-6 py-6",
                  headerTitle: "text-base font-semibold text-[#F4F4F5]",
                  headerSubtitle: "text-xs text-[#A1A1AA]",
                  formButtonPrimary:
                    "bg-[#6366F1] hover:bg-[#4F46E5] text-white text-xs font-semibold py-2.5 transition duration-150 rounded-lg shadow-none",
                  formFieldInput:
                    "bg-[#181818] border-white/[0.08] text-[#F4F4F5] text-xs focus:ring-1 focus:ring-[#6366F1]/50 focus:border-[#6366F1] rounded-lg",
                  formFieldLabel: "text-xs font-medium text-[#A1A1AA]",
                  footer: "bg-[#121212] border-t border-white/[0.06]",
                  footerActionLink: "text-[#818CF8] hover:text-[#6366F1] hover:underline font-medium text-xs",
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

        {/* Minimalist footer */}
        <div className="text-center text-[11px] text-[#71717A] pt-4">
          End-to-end encrypted
        </div>
      </div>
    </div>
  );
}
