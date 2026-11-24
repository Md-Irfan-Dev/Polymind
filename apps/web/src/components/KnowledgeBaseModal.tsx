"use client";

import { Check, Database, FolderPlus, Loader2, Trash2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import type { KnowledgeBaseDetail } from "@/lib/types";

interface KnowledgeBaseModalProps {
  open: boolean;
  knowledgeBases: KnowledgeBaseDetail[];
  activeKbIds: string[];
  onClose: () => void;
  onToggleKb: (id: string) => void;
  onCreateKb: (name: string, description: string) => Promise<void>;
  onDeleteKb: (id: string) => Promise<void>;
  onUploadFile: (kbId: string, file: File) => Promise<void>;
  onDeleteDoc: (docId: string) => Promise<void>;
}

export function KnowledgeBaseModal({
  open,
  knowledgeBases,
  activeKbIds,
  onClose,
  onToggleKb,
  onCreateKb,
  onDeleteKb,
  onUploadFile,
  onDeleteDoc,
}: KnowledgeBaseModalProps) {
  const [newKbName, setNewKbName] = useState("");
  const [newKbDesc, setNewKbDesc] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [uploadingKbId, setUploadingKbId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetKbId, setTargetKbId] = useState<string | null>(null);

  if (!open) return null;

  const handleCreate = async () => {
    if (!newKbName.trim()) return;
    setIsCreating(true);
    try {
      await onCreateKb(newKbName.trim(), newKbDesc.trim());
      setNewKbName("");
      setNewKbDesc("");
    } finally {
      setIsCreating(false);
    }
  };

  const handleTriggerUpload = (kbId: string) => {
    setTargetKbId(kbId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetKbId) return;
    setUploadingKbId(targetKbId);
    try {
      await onUploadFile(targetKbId, file);
    } finally {
      setUploadingKbId(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md,.markdown,.csv,.json"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl border border-white/[0.08] bg-[#121212] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-[#A1A1AA]" />
            <div>
              <h2 className="text-sm font-semibold text-[#F4F4F5]">Knowledge Bases &amp; Grounded RAG</h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Upload documents to retrieve citations automatically across all selected LLMs.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#F4F4F5] transition duration-150">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Create new KB form */}
          <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              <FolderPlus className="h-3.5 w-3.5" />
              Create Knowledge Base
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <input
                value={newKbName}
                onChange={(e) => setNewKbName(e.target.value)}
                placeholder="Collection name (e.g. Product Specs, HR Handbook)"
                className="flex-1 rounded-lg border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.2] focus:outline-none"
              />
              <input
                value={newKbDesc}
                onChange={(e) => setNewKbDesc(e.target.value)}
                placeholder="Optional description"
                className="flex-1 rounded-lg border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder-[#71717A] focus:border-white/[0.2] focus:outline-none"
              />
              <button
                onClick={handleCreate}
                disabled={isCreating || !newKbName.trim()}
                className="rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#E4E4E7] transition duration-150 disabled:opacity-40"
              >
                {isCreating ? "Creating..." : "Add Collection"}
              </button>
            </div>
          </div>

          {/* List KBs */}
          <div className="space-y-3">
            {knowledgeBases.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#71717A]">
                No Knowledge Bases created yet. Add one above to start uploading documents.
              </p>
            ) : (
              knowledgeBases.map((kb) => {
                const isAttached = activeKbIds.includes(kb.id);
                const isUploading = uploadingKbId === kb.id;

                return (
                  <div
                    key={kb.id}
                    className={`rounded-xl border p-4 transition duration-150 ${
                      isAttached ? "border-white/[0.24] bg-white/[0.04]" : "border-white/[0.08] bg-[#181818]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => onToggleKb(kb.id)}
                          className={`flex h-4 w-4 items-center justify-center rounded border transition duration-150 ${
                            isAttached
                              ? "border-white bg-white text-black"
                              : "border-white/[0.16] bg-[#101010] hover:border-white/[0.3]"
                          }`}
                          title={isAttached ? "Attached to current chat" : "Attach to current chat"}
                        >
                          {isAttached && <Check className="h-3 w-3 stroke-[3]" />}
                        </button>
                        <div>
                          <span className="text-xs font-semibold text-[#F4F4F5]">{kb.name}</span>
                          {kb.description && <p className="text-xs text-[#71717A]">{kb.description}</p>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTriggerUpload(kb.id)}
                          disabled={isUploading}
                          className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5] transition duration-150 disabled:opacity-50"
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Parsing...
                            </>
                          ) : (
                            <>
                              <Upload className="h-3 w-3" />
                              Upload File
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => onDeleteKb(kb.id)}
                          className="rounded p-1 text-[#71717A] hover:bg-red-500/10 hover:text-red-400 transition duration-150"
                          title="Delete collection"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Uploaded Documents List */}
                    {kb.documents.length > 0 && (
                      <div className="mt-3 divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-[#101010]">
                        {kb.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between px-3 py-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#F4F4F5]">{doc.filename}</span>
                              <span className="rounded border border-white/[0.06] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#71717A] font-mono">
                                {doc.total_chunks} chunks
                              </span>
                              <span className="text-[11px] text-[#71717A] font-mono">
                                {(doc.file_size_bytes / 1024).toFixed(1)} KB
                              </span>
                            </div>
                            <button
                              onClick={() => onDeleteDoc(doc.id)}
                              className="text-[#71717A] hover:text-red-400 transition duration-150"
                              title="Delete file"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
