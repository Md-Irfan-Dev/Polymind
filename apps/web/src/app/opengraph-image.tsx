import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "PolyMind — Multi-AI Comparison & Grounded RAG Workspace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0A0A0A 0%, #12131A 60%, #0A0A0A 100%)",
          color: "#F4F4F5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #4F46E5, #38BDF8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            P
          </div>
          <div style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            PolyMind
          </div>
          <div
            style={{
              marginLeft: "12px",
              padding: "6px 14px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(99,102,241,0.14)",
              color: "#A5B4FC",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            Multi-AI Workspace
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            Benchmark frontier AI models side-by-side in real-time.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#A1A1AA",
            }}
          >
            Simultaneous streaming across Gemini, Groq, OpenRouter &amp; Ollama with hybrid RAG citations and Prompt Boost.
          </div>
        </div>

        {/* Bottom Provider Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {["Google Gemini", "Groq LPU", "OpenRouter", "Ollama Local", "Hybrid RAG"].map((item) => (
            <div
              key={item}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.04)",
                color: "#E4E4E7",
                fontSize: "18px",
                fontWeight: 500,
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
