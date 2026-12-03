import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Share2,
  X,
  Download,
  Printer,
  Link as LinkIcon,
  FileText,
  Check
} from "lucide-react";
import type { Sentence } from "@/types/aac";

interface SharePanelProps {
  isOpen: boolean;
  onClose: () => void;
  sentences?: Sentence[];
  boardName?: string;
}

export default function SharePanel({ isOpen, onClose, sentences = [], boardName }: SharePanelProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const exportSentences = () => {
    if (sentences.length === 0) {
      toast.error("No sentences to export");
      return;
    }

    const content = sentences
      .map((s) => `${s.timestamp.toLocaleString()}: ${s.text}`)
      .join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wispvoice-sentences-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(t("share.exportSentences"));
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t("share.linkCopied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const printBoard = () => {
    window.print();
    toast.success("Printing...");
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Share2 className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display font-semibold">Share & Export</h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="p-4 space-y-3">
          <button
            onClick={copyShareLink}
            className="w-full p-4 rounded-xl border border-border hover:border-primary/50 flex items-center gap-4 transition-colors"
          >
            {copied ? (
              <Check className="w-6 h-6 text-secondary" />
            ) : (
              <LinkIcon className="w-6 h-6 text-primary" />
            )}
            <div className="text-left">
              <p className="font-medium">{t("share.copyLink")}</p>
              <p className="text-sm text-muted-foreground">Share this app with others</p>
            </div>
          </button>

          <button
            onClick={exportSentences}
            className="w-full p-4 rounded-xl border border-border hover:border-primary/50 flex items-center gap-4 transition-colors"
          >
            <Download className="w-6 h-6 text-primary" />
            <div className="text-left">
              <p className="font-medium">{t("share.exportSentences")}</p>
              <p className="text-sm text-muted-foreground">Download history as text file</p>
            </div>
          </button>

          <button
            onClick={printBoard}
            className="w-full p-4 rounded-xl border border-border hover:border-primary/50 flex items-center gap-4 transition-colors"
          >
            <Printer className="w-6 h-6 text-primary" />
            <div className="text-left">
              <p className="font-medium">{t("share.print")}</p>
              <p className="text-sm text-muted-foreground">Print current board</p>
            </div>
          </button>

          {boardName && (
            <button
              className="w-full p-4 rounded-xl border border-border hover:border-primary/50 flex items-center gap-4 transition-colors"
            >
              <FileText className="w-6 h-6 text-primary" />
              <div className="text-left">
                <p className="font-medium">{t("share.shareBoard")}</p>
                <p className="text-sm text-muted-foreground">{boardName}</p>
              </div>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <Button variant="outline" className="w-full" onClick={onClose}>
            {t("common.cancel")}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
