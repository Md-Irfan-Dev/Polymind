"use client";

import { CheckCircle2, X } from "lucide-react";
import { useState } from "react";
import { ModelIcon } from "@/components/ModelIcon";
import type { ProviderStatus } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  providers: ProviderStatus[];
  onClose: () => void;
  onSaveKey: (provider: string, apiKey: string, baseUrl?: string) => Promise<void>;
}

export function SettingsModal({ open, providers, onClose, onSaveKey }: SettingsModalProps) {
  const [draftKeys, setDraftKeys] = useState<Record<string, string>>({});
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  if (!open) return null;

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
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-white/[0.08] bg-[#121212] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F4F4F5]">Bring Your Own API Keys (BYOK)</h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Stored locally in your database. Start free with Google Gemini, Groq, OpenRouter, or Ollama.
            </p>
          </div>
          <button onClick={onClose} className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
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
                      placeholder={p.is_configured ? "Enter new key to replace or leave blank to clear" : `Paste ${p.label} API key`}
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
        </div>
      </div>
    </div>
  );
}
