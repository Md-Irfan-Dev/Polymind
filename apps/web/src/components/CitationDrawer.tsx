"use client";

import { FileText, Sparkles, X } from "lucide-react";
import type { Citation } from "@/lib/types";

interface CitationDrawerProps {
  open: boolean;
  citations: Citation[];
  activeCitationId?: number | null;
  onClose: () => void;
  onSelectCitation: (id: number) => void;
}

export function CitationDrawer({
  open,
  citations,
  activeCitationId,
  onClose,
  onSelectCitation,
}: CitationDrawerProps) {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 right-0 z-50 flex h-full h-[100dvh] w-full max-w-md flex-col border-l border-white/[0.08] bg-[#121212] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#A1A1AA]" />
            <h3 className="text-sm font-semibold text-[#F4F4F5]">Grounded Sources ({citations.length})</h3>
          </div>
          <button onClick={onClose} className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150">
            <X className="h-4 w-4" />
          </button>
        </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {citations.length === 0 ? (
          <p className="p-4 text-center text-xs text-[#71717A]">No citations attached to this response.</p>
        ) : (
          citations.map((c) => {
            const isHighlight = activeCitationId === c.citation_id;
            return (
              <div
                key={c.chunk_id || c.citation_id}
                onClick={() => onSelectCitation(c.citation_id)}
                className={`cursor-pointer rounded-xl border p-4 transition duration-150 ${
                  isHighlight
                    ? "border-white/[0.24] bg-white/[0.06]"
                    : "border-white/[0.08] bg-[#181818] hover:border-white/[0.16]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded border border-white/[0.1] bg-white/[0.06] text-[11px] font-mono text-[#F4F4F5]">
                      {c.citation_id}
                    </span>
                    <span className="truncate text-xs font-medium text-[#F4F4F5]">{c.filename}</span>
                  </div>
                  {c.score > 0 && (
                    <span className="flex items-center gap-1 rounded border border-white/[0.06] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#A1A1AA] font-mono">
                      {(c.score * 100).toFixed(1)}% match
                    </span>
                  )}
                </div>

                <div className="mt-2.5 rounded-lg border border-white/[0.06] bg-[#101010] p-3 text-xs leading-relaxed text-[#A1A1AA]">
                  <p className="whitespace-pre-wrap">{c.snippet}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  </>
);
}
