"use client";

import React from "react";
import Image from "next/image";

interface ModelIconProps {
  modelId?: string | null;
  provider?: string | null;
  className?: string;
}

export function getProviderFromModel(modelId?: string | null, providerHint?: string | null): string {
  const m = (modelId || "").toLowerCase();
  const p = (providerHint || "").toLowerCase();
  const combined = `${m} ${p}`;

  // 1. Specific Model families (maps directly to official uploaded logos)
  if (
    combined.includes("zhipu") ||
    combined.includes("glm") ||
    combined.includes("chatglm") ||
    combined.includes("liquid")
  ) {
    return "zhipu";
  }

  if (
    combined.includes("nemotron") ||
    combined.includes("nemo") ||
    (m.includes("nvidia") && !combined.includes("groq"))
  ) {
    return "nemotron";
  }

  if (
    combined.includes("qwen") ||
    combined.includes("tongyi") ||
    combined.includes("alibaba")
  ) {
    return "qwen";
  }

  if (
    combined.includes("gemma") ||
    combined.includes("deepmind") ||
    combined.includes("blueprint")
  ) {
    return "gemini-blueprint";
  }

  if (combined.includes("gemini")) {
    return "gemini";
  }

  if (
    combined.includes("openai") ||
    combined.includes("gpt") ||
    combined.includes("chatgpt")
  ) {
    return "openai";
  }

  if (combined.includes("anthropic") || combined.includes("claude")) {
    return "anthropic";
  }

  if (combined.includes("meta") || combined.includes("llama")) {
    return "meta";
  }

  if (combined.includes("deepseek")) {
    return "deepseek";
  }

  if (combined.includes("mistral")) {
    return "mistral";
  }

  if (combined.includes("amazon") || combined.includes("ergo")) {
    return "amazon";
  }

  // 2. Provider-level fallbacks (e.g. BYOK settings or provider badges)
  if (p === "gemini" || combined.includes("google")) {
    return "gemini";
  }

  if (p === "groq" || combined.includes("groq")) {
    return "groq";
  }

  if (p === "ollama" || combined.includes("ollama")) {
    return "ollama";
  }

  if (p === "openrouter" || combined.includes("openrouter")) {
    return "openrouter";
  }

  if (combined.includes("nvidia")) {
    return "nemotron";
  }

  return "generic";
}

export function ModelIcon({ modelId, provider, className = "h-4 w-4" }: ModelIconProps) {
  const p = getProviderFromModel(modelId, provider);

  switch (p) {
    // 1. Google Gemini (Official 4-color gradient spark star)
    case "gemini":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/gemini.png"
            alt="Google Gemini"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // 2. Google Gemma / DeepMind (Blueprint construction sparkle star)
    case "gemini-blueprint":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/gemini-blueprint.png"
            alt="Google Gemma / DeepMind"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // 3. NVIDIA Nemotron (Vibrant green 'n' logo)
    case "nemotron":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/nemotron.png"
            alt="NVIDIA Nemotron"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // 4. Alibaba Qwen (Purple 3D hexagonal interlocking prism)
    case "qwen":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/qwen.png"
            alt="Alibaba Qwen"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // 5. OpenAI / ChatGPT / GPT-OSS (Rosette spiral vortex emblem)
    case "openai":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/openai.png"
            alt="OpenAI"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // 6. Zhipu AI / GLM / ChatGLM (Blue twisting stylized 'Z' emblem)
    case "zhipu":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/zhipu.png"
            alt="Zhipu AI"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    // Groq Provider Logo (Crisp orange mark)
    case "groq":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Groq"
        >
          <rect width="24" height="24" rx="5" fill="#F55036" />
          <path
            d="M17 12a5 5 0 1 1-5-5c1.8 0 3.4.9 4.3 2.3l-1.9 1.1A2.8 2.8 0 1 0 12 14.8c1.3 0 2.4-.9 2.7-2H12v-2.2h5V12z"
            fill="#FFFFFF"
          />
        </svg>
      );

    // Anthropic Claude
    case "anthropic":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Anthropic Claude"
        >
          <rect width="24" height="24" rx="5" fill="#D97757" />
          <path
            d="M13.4 4.5h-2.8l1.3 6-5.2-3.1-1.4 2.4 5.2 3.1-5.2 3.1 1.4 2.4 5.2-3.1-1.3 6h2.8l-1.3-6 5.2 3.1 1.4-2.4-5.2-3.1 5.2-3.1-1.4-2.4-5.2 3.1 1.3-6z"
            fill="#FFFFFF"
          />
        </svg>
      );

    // Amazon Ergo
    case "amazon":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Amazon Ergo"
        >
          <rect width="24" height="24" rx="5" fill="#FF9900" />
          <path
            d="M7 14.5c3.2 2.2 6.8 2.2 10 0m-1.3-1.1l1.7 1-.6 1.8"
            stroke="#111827"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.5L8.2 12.2h2.4l1.4-2.3 1.4 2.3h2.4L12 6.5z"
            fill="#111827"
          />
        </svg>
      );

    // Meta Llama
    case "meta":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Meta Llama"
        >
          <rect width="24" height="24" rx="5" fill="#0081FB" />
          <path
            d="M17.1 8.2c-1.4 0-2.6.8-3.4 1.9-.9-1.2-2.1-1.9-3.4-1.9C7.8 8.2 6 10 6 12.2s1.8 4 4.3 4c1.4 0 2.6-.8 3.4-2 .8 1.2 2 2 3.4 2 2.5 0 4.3-1.8 4.3-4s-1.8-4-4.3-4zm-6.8 6.3c-1.5 0-2.6-1-2.6-2.3s1.1-2.3 2.6-2.3c1.3 0 2.2.9 2.5 2.1-.3 1.4-1.2 2.5-2.5 2.5zm6.8 0c-1.3 0-2.2-1.1-2.5-2.5.3-1.2 1.2-2.1 2.5-2.1 1.5 0 2.6 1 2.6 2.3s-1.1 2.3-2.6 2.3z"
            fill="#FFFFFF"
          />
        </svg>
      );

    // DeepSeek
    case "deepseek":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="DeepSeek"
        >
          <rect width="24" height="24" rx="5" fill="#1D63ED" />
          <path
            d="M17.5 12.5c-1.8-1.2-4.2-2-6.5-1.8-2.5.2-4.5 1.5-5 3.3 2-.8 4.2-.8 6.2-.2 1.8.5 3.5 1.5 4.8 2.8.5-.7.8-1.5.8-2.3 0-.6-.1-1.2-.3-1.8zM12 7c-2 0-3.8.8-5 2.1 1.5-.5 3.2-.6 4.8-.2 2 .5 3.8 1.6 5.2 3.1.2-.5.3-1 .3-1.6 0-1.9-2.4-3.4-5.3-3.4z"
            fill="#FFFFFF"
          />
        </svg>
      );

    // Mistral AI
    case "mistral":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Mistral AI"
        >
          <rect width="24" height="24" rx="5" fill="#FA520F" />
          <rect x="6.5" y="6.5" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="14.3" y="6.5" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="6.5" y="10.4" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="10.4" y="10.4" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="14.3" y="10.4" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="6.5" y="14.3" width="3.2" height="3.2" fill="#FFFFFF" />
          <rect x="14.3" y="14.3" width="3.2" height="3.2" fill="#FFFFFF" />
        </svg>
      );

    // Ollama
    case "ollama":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Ollama"
        >
          <rect width="24" height="24" rx="5" fill="#222222" />
          <path
            d="M10 5.5v3.2m4-3.2v3.2M8.5 8.7h7a1.5 1.5 0 0 1 1.5 1.5v6.1a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5v-6.1a1.5 1.5 0 0 1 1.5-1.5z"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="10" cy="12.5" r="1" fill="#FFFFFF" />
          <circle cx="14" cy="12.5" r="1" fill="#FFFFFF" />
          <path d="M11 15h2" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    // OpenRouter
    case "openrouter":
      return (
        <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
          <Image
            src="/models/openrouter.png"
            alt="OpenRouter"
            width={32}
            height={32}
            unoptimized
            className="h-full w-full object-contain"
          />
        </span>
      );

    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="AI Model"
        >
          <rect width="24" height="24" rx="5" fill="#181818" />
          <path
            d="M12 6v12M6 12h12M8 8l8 8M8 16l8-8"
            stroke="#A1A1AA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2" fill="#FFFFFF" />
        </svg>
      );
  }
}
