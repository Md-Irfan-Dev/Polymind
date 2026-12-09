import type { Metadata } from "next";
import React, { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { AuthShowcasePanel } from "@/components/AuthShowcasePanel";
import { AuthFormShell, CLERK_AUTH_APPEARANCE } from "@/components/AuthFormShell";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your PolyMind multi-AI comparison workspace.",
  robots: { index: false, follow: true },
};

export default function SignInPage() {
  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-[#F4F4F5] flex flex-col lg:grid lg:grid-cols-12 overflow-x-hidden">
      <AuthShowcasePanel
        badgeText="Parallel Model Execution & Grounded Citations"
        headline="Benchmark frontier AI models side-by-side in real-time."
        subtitle="Eliminate model bias. Simultaneously broadcast prompts across Google Gemini, Groq, and OpenRouter with auto-failover and private RAG embeddings."
        streamTitle="Consensus Stream"
        streamTag="Side-by-side comparison"
      />

      <AuthFormShell
        title="Welcome back"
        subtitle="Sign in to access your projects, saved API keys, and multi-model workspaces."
      >
        <Suspense
          fallback={
            <div className="h-96 w-full animate-pulse rounded-2xl bg-[#121212] border border-white/[0.08] flex items-center justify-center text-xs text-[#71717A]">
              Loading sign-in...
            </div>
          }
        >
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/"
            appearance={CLERK_AUTH_APPEARANCE}
          />
        </Suspense>
      </AuthFormShell>
    </div>
  );
}
