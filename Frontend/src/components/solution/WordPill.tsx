import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { Word } from "@/types/aac";

interface WordPillProps {
  word: Word;
  onRemove: () => void;
}

/*
  Dark: backgrounds ~20-24% lightness, borders neon, text bright.
  Light: soft pastels.
*/
const TYPE_PILL: Record<string, string> = {
  noun: [
    "bg-sky-100 border-sky-300 text-sky-900",
    "dark:bg-[hsl(185_35%_22%)] dark:border-[rgba(0,210,235,.55)] dark:text-[#a5f3fc]",
    "dark:shadow-[0_0_8px_rgba(0,210,235,.18)]",
  ].join(" "),
  verb: [
    "bg-emerald-100 border-emerald-300 text-emerald-900",
    "dark:bg-[hsl(142_30%_22%)] dark:border-[rgba(74,222,128,.55)] dark:text-[#bbf7d0]",
    "dark:shadow-[0_0_8px_rgba(74,222,128,.2)]",
  ].join(" "),
  adjective: [
    "bg-purple-100 border-purple-300 text-purple-900",
    "dark:bg-[hsl(288_28%_26%)] dark:border-[rgba(192,38,211,.55)] dark:text-[#f5d0fe]",
    "dark:shadow-[0_0_8px_rgba(192,38,211,.2)]",
  ].join(" "),
  other: [
    "bg-orange-100 border-orange-300 text-orange-900",
    "dark:bg-[hsl(32_35%_24%)] dark:border-[rgba(251,146,60,.55)] dark:text-[#fed7aa]",
    "dark:shadow-[0_0_8px_rgba(251,146,60,.18)]",
  ].join(" "),
};

export default function WordPill({ word, onRemove }: WordPillProps) {
  const type = word.type ?? "other";
  const pill = TYPE_PILL[type] ?? TYPE_PILL.other;

  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-sm font-semibold max-w-full transition-all ${pill}`}
      layout
    >
      <span className="truncate">{word.text}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="w-4 h-4 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
        aria-label={`Remove ${word.text}`}
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </motion.span>
  );
}
