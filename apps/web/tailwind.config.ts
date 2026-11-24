import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0A0A0A",
        surface: {
          950: "#0A0A0A", // Base canvas
          900: "#121212", // Sidebar, cards, & navigation
          850: "#151515",
          800: "#181818", // Floating inputs & dropdowns
          700: "#222222",
          600: "#2C2C2C",
        },
        border: {
          subtle: "rgba(255, 255, 255, 0.08)",
          hover: "rgba(255, 255, 255, 0.16)",
        },
        brand: {
          accent: "#6366F1",
          hover: "#4F46E5",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
