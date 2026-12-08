import { useState, useEffect, useMemo } from "react";
import { Modal } from "./modal";
import {
  type ExportPayload,
  generateCanvasImage,
  downloadFile,
  exportJson,
  formatPlainText,
  copyToClipboard,
} from "@/lib/export/client-export";
import { DATASET_VERSION } from "@/lib/attribution/versioning";
import { Download, FileText, Check, Copy, ShieldCheck, Image as ImageIcon } from "lucide-react";

export interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  payload: ExportPayload;
  filenamePrefix?: string;
}

export function ExportModal({
  open,
  onClose,
  payload,
  filenamePrefix = "walkthruism-export",
}: ExportModalProps) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // Generate canvas image once opened
  useEffect(() => {
    if (open) {
      const url = generateCanvasImage(payload);
      setDataUrl(url);
    } else {
      setDataUrl("");
      setCopied(false);
    }
  }, [open, payload]);

  const plainText = useMemo(() => {
    return formatPlainText(payload);
  }, [payload]);

  const defaultFilename = useMemo(() => {
    let name = filenamePrefix;
    if (payload.kind === "game") name = `game-${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (payload.kind === "character") name = `character-${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (payload.kind === "build") name = `build-${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (payload.kind === "calculator") name = `calculator-${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (payload.kind === "comparison") name = `compare-${payload.titleA.toLowerCase()}-vs-${payload.titleB.toLowerCase()}`.replace(/[^a-z0-9]+/g, "-");
    return name;
  }, [payload, filenamePrefix]);

  const handleDownloadPng = () => {
    if (!dataUrl) return;
    downloadFile(dataUrl, `${defaultFilename}.png`);
  };

  const handleDownloadJson = () => {
    exportJson(payload, `${defaultFilename}.json`);
  };

  const handleCopyText = async () => {
    const ok = await copyToClipboard(plainText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Export Data & Card"
      description="Generated directly in your browser with no server uploads."
      size="xl"
    >
      <div className="space-y-5">
        {/* Client-side guarantee banner */}
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2.5 text-xs text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Client-side only: image rendering and file export run strictly in browser memory with zero tracking or external uploads.
          </span>
        </div>

        {/* Canvas Image Preview */}
        <div className="rounded-2xl border border-border/80 bg-background/50 p-2 overflow-hidden shadow-inner">
          {dataUrl ? (
            <div className="relative group">
              <img
                src={dataUrl}
                alt="Export Summary Preview"
                className="w-full h-auto rounded-xl object-contain max-h-[360px] mx-auto border border-border/40"
              />
              <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-xs text-[10px] font-mono text-white/90 px-2.5 py-1 rounded-md border border-white/10">
                1200 × 750 PNG • Dataset v{DATASET_VERSION}
              </div>
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center text-xs text-muted-foreground">
              Rendering client canvas…
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          {/* 1. Download PNG */}
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!dataUrl}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-95 active:scale-98 transition-all disabled:opacity-50"
          >
            <ImageIcon className="h-4 w-4" />
            Download PNG
          </button>

          {/* 2. Download JSON */}
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary active:scale-98 transition-all"
          >
            <Download className="h-4 w-4" />
            Download JSON
          </button>

          {/* 3. Copy Text */}
          <button
            type="button"
            onClick={handleCopyText}
            className="flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary active:scale-98 transition-all"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Text Summary
              </>
            )}
          </button>
        </div>

        {/* Text preview collapsible or snippet */}
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Text Summary Preview
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              v{DATASET_VERSION}
            </span>
          </div>
          <pre className="max-h-28 overflow-y-auto rounded-xl border border-border/60 bg-muted/40 p-3 text-[11px] font-mono text-muted-foreground leading-relaxed whitespace-pre-wrap select-all">
            {plainText}
          </pre>
        </div>
      </div>
    </Modal>
  );
}
