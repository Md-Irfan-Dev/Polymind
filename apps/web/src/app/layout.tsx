import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://polymind.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PolyMind — Multi-AI Comparison & Grounded RAG Workspace",
    template: "%s | PolyMind",
  },
  description:
    "Compare Google Gemini, Groq, OpenRouter, and local Ollama models side-by-side in real-time with hybrid RAG citations, auto-failover, and one-click Prompt Boost.",
  keywords: [
    "PolyMind",
    "multi-AI comparison",
    "compare LLMs side by side",
    "AI workspace",
    "grounded RAG",
    "Google Gemini",
    "Groq",
    "OpenRouter",
    "Ollama",
    "Prompt Boost",
    "BYOK AI chat",
  ],
  authors: [{ name: "Mohammed Irfan" }],
  creator: "Mohammed Irfan",
  publisher: "PolyMind",
  applicationName: "PolyMind",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "-rjXw9Q48nGzdeqcTXWTDD0VEeLmR5sIWHLsTwywJPU",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "PolyMind",
    title: "PolyMind — Multi-AI Comparison & Grounded RAG Workspace",
    description:
      "Benchmark frontier AI models side-by-side in real-time with grounded RAG citations, auto-failover, and BYOK support.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PolyMind — Multi-AI Comparison & Grounded RAG Workspace",
    description:
      "Benchmark Google Gemini, Groq, OpenRouter, and Ollama side-by-side in real-time with grounded RAG citations.",
  },
  icons: {
    icon: "/logo-icon.png",
    shortcut: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PolyMind",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Multi-AI comparison and grounded RAG workspace for benchmarking Google Gemini, Groq, OpenRouter, and Ollama models side-by-side in real-time.",
  author: {
    "@type": "Person",
    name: "Mohammed Irfan",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${inter.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-canvas text-[#F4F4F5] font-sans antialiased selection:bg-indigo-500/25 selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
