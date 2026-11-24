"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, LogIn, Mic, MicOff, Send, Square, Wand2 } from "lucide-react";
import { useAppAuth } from "@/components/AuthProvider";

interface PromptComposerProps {
  value: string;
  isStreaming: boolean;
  isBoosting: boolean;
  selectedModelCount: number;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  onBoost: () => void;
}

export function PromptComposer({
  value,
  isStreaming,
  isBoosting,
  selectedModelCount,
  onChange,
  onSend,
  onStop,
  onBoost,
}: PromptComposerProps) {
  const { isSignedIn } = useAppAuth();
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || "en-US";

      recognition.onresult = (event: any) => {
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript;
          }
        }
        if (finalChunk.trim()) {
          const textToAdd = finalChunk.trim();
          onChange(value ? `${value} ${textToAdd}` : textToAdd);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && value.trim()) {
        if (isListening && recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            // ignore
          }
          setIsListening(false);
        }
        onSend();
      }
    }
  };

  if (!isSignedIn) {
    return (
      <div className="shrink-0 z-20 border-t border-white/[0.08] bg-[#0A0A0A] px-3 py-3 sm:px-6 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-4xl rounded-xl border border-white/[0.08] bg-[#181818] p-3 sm:p-4 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]">
                <Lock className="h-4 w-4" />
              </div>
              <div className="text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs font-medium text-[#F4F4F5]">Guest Preview Mode</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
                    Sample prompts active
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-0.5">
                  Sign in to broadcast custom prompts simultaneously across Gemini, Groq, and OpenRouter.
                </p>
              </div>
            </div>

            <Link
              href="/sign-in"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 z-20 border-t border-white/[0.08] bg-[#0A0A0A] px-3 py-3 sm:px-6 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-4xl rounded-2xl border border-white/[0.08] bg-[#181818] p-3 shadow-lg transition-colors duration-150 focus-within:border-white/[0.18]">
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Ask ${selectedModelCount} AI model${selectedModelCount === 1 ? "" : "s"} simultaneously...`}
          className="w-full resize-none bg-transparent px-2 py-1 text-xs sm:text-sm text-[#F4F4F5] placeholder-[#71717A] focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between border-t border-white/[0.04] pt-2 px-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBoost}
              disabled={isBoosting || isStreaming || !value.trim()}
              className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#A1A1AA] transition duration-150 hover:border-white/[0.16] hover:text-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-40"
              title="Expand & refine your prompt before broadcasting"
            >
              <Wand2 className={`h-3 w-3 ${isBoosting ? "animate-spin text-indigo-400" : "text-[#71717A]"}`} />
              <span>{isBoosting ? "Boosting..." : "Prompt Boost"}</span>
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={isStreaming}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition duration-150 ${
                isListening
                  ? "border-red-500/40 bg-red-500/10 text-red-300"
                  : "border-white/[0.08] bg-white/[0.04] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5]"
              } disabled:cursor-not-allowed disabled:opacity-40`}
              title={isListening ? "Listening... Click to stop" : "Speak prompt (Speech-to-Text)"}
            >
              {isListening ? (
                <MicOff className="h-3 w-3 text-red-400" />
              ) : (
                <Mic className="h-3 w-3 text-[#71717A]" />
              )}
              <span>{isListening ? "Listening..." : "Voice"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/20 px-3 py-1.5 text-xs font-medium text-red-200 transition duration-150 hover:bg-red-500/30"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSend}
                disabled={!value.trim() || selectedModelCount === 0}
                className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] transition duration-150 hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white shadow-sm"
              >
                <span>Send</span>
                <Send className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
