import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PolyMind — Multi-AI Comparison Workspace",
    short_name: "PolyMind",
    description:
      "Compare Google Gemini, Groq, OpenRouter, and Ollama models side-by-side in real-time with grounded RAG citations.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    icons: [
      {
        src: "/logo-icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
