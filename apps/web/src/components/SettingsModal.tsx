"use client";

import { CheckCircle2, KeyRound, Monitor, Moon, Palette, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ModelIcon } from "@/components/ModelIcon";
import { type AppTheme, useAppTheme } from "@/components/ThemeProvider";
import type { ProviderStatus } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  initialTab?: "appearance" | "api_keys";
  providers: ProviderStatus[];
  onClose: () => void;
  onSaveKey: (provider: string, apiKey: string, baseUrl?: string) => Promise<void>;
}

const THEME_OPTIONS: {
  id: AppTheme;
  label: string;
  description: string;
  swatchBg: string;
  swatchCard: string;
  swatchText: string;
  icon: typeof Monitor;
}[] = [
  {
    id: "default",
    label: "Default",
    description: "Pure OLED black (#0A0A0A) workspace",
    swatchBg: "bg-[#0A0A0A]",
    swatchCard: "bg-[#141416]",
    swatchText: "bg-[#F4F4F5]",
    icon: Monitor,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Soft charcoal slate (#111318) contrast",
    swatchBg: "bg-[#111318]",
    swatchCard: "bg-[#181B22]",
    swatchText: "bg-[#E4E4E7]",
    icon: Moon,
  },
  {
    id: "light",
    label: "Light",
    description: "Crisp daylight (#F8FAFC) surface",
    swatchBg: "bg-[#F8FAFC]",
    swatchCard: "bg-[#FFFFFF]",
    swatchText: "bg-[#0F172A]",
    icon: Sun,
  },
];

export function SettingsModal({ open, initialTab = "appearance", providers, onClose, onSaveKey }: SettingsModalProps) {
  const { theme, setTheme } = useAppTheme();
  const [activeTab, setActiveTab] = useState<"appearance" | "api_keys">(initialTab);
  const [draftKeys, setDraftKeys] = useState<Record<string, string>>({});
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const configuredCount = providers.filter((p) => p.is_configured).length;

  const handleSave = async (provider: string) => {
    setSaving(provider);
    try {
      await onSaveKey(provider, draftKeys[provider] ?? "", draftUrls[provider]);
      setDraftKeys((prev) => ({ ...prev, [provider]: "" }));
    } finally {
      setSaving(null);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-white/[0.08] bg-[#121212] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F4F4F5]">Settings</h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Customize workspace appearance and manage your LLM provider API keys.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-white/[0.08] px-5 py-2 bg-[#101010]">
          <button
            type="button"
            onClick={() => setActiveTab("appearance")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === "appearance"
                ? "bg-white/[0.1] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]"
            }`}
          >
            <Palette className="h-3.5 w-3.5 text-[#818CF8]" />
            <span>Theme &amp; Appearance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("api_keys")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === "api_keys"
                ? "bg-white/[0.1] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F4F4F5]"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
            <span>API Keys &amp; Providers</span>
            <span className="ml-1 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-[#A1A1AA]">
              {configuredCount}
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {activeTab === "appearance" ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-[#F4F4F5]">Workspace Theme</h3>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Choose between Default, Dark, or Light mode. Saved automatically to your browser.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      className={`flex flex-col rounded-xl border p-3 text-left transition duration-150 ${
                        active
                          ? "border-[#6366F1] bg-[#6366F1]/10"
                          : "border-white/[0.08] bg-[#181818] hover:border-white/[0.16]"
                      }`}
                    >
                      {/* Mini UI Preview */}
                      <div
                        className={`mb-3 h-16 w-full rounded-lg border border-white/[0.08] p-2 flex flex-col justify-between ${opt.swatchBg}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
                          <span className={`h-1.5 w-10 rounded-full opacity-70 ${opt.swatchText}`} />
                        </div>
                        <div className={`h-6 w-full rounded border border-white/[0.08] p-1.5 ${opt.swatchCard}`}>
                          <div className={`h-1 w-2/3 rounded-full opacity-50 ${opt.swatchText}`} />
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F4F4F5]">
                          <Icon className="h-3.5 w-3.5 text-[#818CF8]" />
                          {opt.label}
                        </span>
                        {active && <CheckCircle2 className="h-3.5 w-3.5 text-[#6366F1]" />}
                      </div>
                      <p className="mt-1 text-[11px] text-[#71717A] leading-snug">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div className="mb-1">
                <h3 className="text-xs font-semibold text-[#F4F4F5]">Bring Your Own API Keys (BYOK)</h3>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Stored locally in your database. Start free with Google Gemini, Groq, OpenRouter, or Ollama.
                </p>
              </div>
              {providers.map((p) => {
                const isOllama = p.provider === "ollama";
                return (
                  <div key={p.provider} className="rounded-xl border border-white/[0.08] bg-[#181818] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ModelIcon provider={p.provider} className="h-4 w-4 shrink-0 rounded-sm" />
                        <span className="text-xs font-semibold text-[#F4F4F5]">{p.label}</span>
                        {p.has_free_tier && (
                          <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                            Free Tier Available
                          </span>
                        )}
                        {p.is_configured && (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
                            <CheckCircle2 className="h-3 w-3" />
                            Configured {p.masked_key ? `(${p.masked_key})` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[#71717A]">{p.signup_hint}</p>

                    <div className="mt-3 flex gap-2">
                      {isOllama ? (
                        <input
                          type="text"
                          value={draftUrls[p.provider] ?? p.base_url ?? "http://localhost:11434"}
                          onChange={(e) => setDraftUrls((prev) => ({ ...prev, [p.provider]: e.target.value }))}
                          placeholder="http://localhost:11434"
                          className="flex-1 rounded-lg border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.2] focus:outline-none"
                        />
                      ) : (
                        <input
                          type="password"
                          value={draftKeys[p.provider] ?? ""}
                          onChange={(e) => setDraftKeys((prev) => ({ ...prev, [p.provider]: e.target.value }))}
                          placeholder={
                            p.is_configured
                              ? "Enter new key to replace or leave blank to clear"
                              : `Paste ${p.label} API key`
                          }
                          className="flex-1 rounded-lg border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.2] focus:outline-none"
                        />
                      )}
                      <button
                        onClick={() => handleSave(p.provider)}
                        disabled={saving === p.provider}
                        className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#E4E4E7] transition duration-150 disabled:opacity-40"
                      >
                        {saving === p.provider ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
