import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { Word } from "@/types/aac";

interface WordPillProps {
  word: Word;
  onRemove: () => void;
}

export default function WordPill({ word, onRemove }: WordPillProps) {
  const getTypeClass = () => {
    switch (word.type) {
      case 'noun':
        return 'bg-word-noun border-primary/30';
      case 'verb':
        return 'bg-word-verb border-secondary/30';
      case 'adjective':
        return 'bg-word-adjective border-accent/30';
      default:
        return 'bg-word-other border-muted-foreground/30';
    }
  };

  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-sm font-medium max-w-full ${getTypeClass()}`}
      layout
    >
      <span className="truncate">{word.text}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="w-4 h-4 rounded-full bg-foreground/10 hover:bg-foreground/20 flex items-center justify-center transition-colors shrink-0"
        aria-label={`Remove ${word.text}`}
      >
        <X className="w-3 h-3" />
      </button>
    </motion.span>
  );
}
