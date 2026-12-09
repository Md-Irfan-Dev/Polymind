import type { Metadata } from "next";
import React, { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { AuthShowcasePanel } from "@/components/AuthShowcasePanel";
import { AuthFormShell, CLERK_AUTH_APPEARANCE } from "@/components/AuthFormShell";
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

      <AuthFormShell
        title="Create an account"
        subtitle="Start comparing multiple AI models in a unified, high-performance workspace."
      >
        <Suspense
          fallback={
            <div className="h-96 w-full animate-pulse rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-center text-xs text-[#71717A]">
              Loading registration...
            </div>
          }
        >
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/"
            appearance={CLERK_AUTH_APPEARANCE}
          />
        </Suspense>
      </AuthFormShell>
    </div>
  );
}
