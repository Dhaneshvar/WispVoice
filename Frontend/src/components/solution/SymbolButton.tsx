import { motion } from "framer-motion";
import type { Symbol } from "@/types/aac";

interface SymbolButtonProps {
  symbol: Symbol;
  onClick: () => void;
}

/*
  Light mode: pastel tile  — readable on white bg
  Dark mode:  muted neon tile — clearly visible on hsl(222 28% 14%) cards
  Lightness in dark must be ≥ 20% so tiles are distinguishable from card bg.
*/
const TILE: Record<string, { base: string }> = {
  noun: {
    base: [
      /* light */ "bg-sky-100 border-sky-200 hover:border-sky-500",
      /* dark  */ "dark:bg-[hsl(185_38%_22%)] dark:border-[rgba(0,210,235,.35)] dark:hover:border-[#22d3ee] dark:hover:shadow-[0_0_12px_rgba(0,210,235,.35)]",
    ].join(" "),
  },
  verb: {
    base: [
      "bg-emerald-100 border-emerald-200 hover:border-emerald-500",
      "dark:bg-[hsl(142_32%_22%)] dark:border-[rgba(74,222,128,.35)] dark:hover:border-[#4ade80] dark:hover:shadow-[0_0_12px_rgba(74,222,128,.4)]",
    ].join(" "),
  },
  adjective: {
    base: [
      "bg-purple-100 border-purple-200 hover:border-purple-500",
      "dark:bg-[hsl(288_28%_26%)] dark:border-[rgba(192,38,211,.35)] dark:hover:border-[#d946ef] dark:hover:shadow-[0_0_12px_rgba(192,38,211,.4)]",
    ].join(" "),
  },
  other: {
    base: [
      "bg-orange-100 border-orange-200 hover:border-orange-500",
      "dark:bg-[hsl(32_38%_24%)] dark:border-[rgba(251,146,60,.35)] dark:hover:border-[#fb923c] dark:hover:shadow-[0_0_10px_rgba(251,146,60,.35)]",
    ].join(" "),
  },
  folder: {
    base: [
      "bg-violet-100 border-violet-200 hover:border-violet-500",
      "dark:bg-[hsl(258_30%_26%)] dark:border-[rgba(167,139,250,.35)] dark:hover:border-[#a78bfa] dark:hover:shadow-[0_0_12px_rgba(167,139,250,.4)]",
    ].join(" "),
  },
};

const LETTER_BADGE: Record<string, string> = {
  noun:
    "bg-sky-200 text-sky-800 dark:bg-[rgba(0,210,235,.18)] dark:text-[#67e8f9]",
  verb:
    "bg-emerald-200 text-emerald-800 dark:bg-[rgba(74,222,128,.18)] dark:text-[#86efac]",
  adjective:
    "bg-purple-200 text-purple-800 dark:bg-[rgba(192,38,211,.18)] dark:text-[#e879f9]",
  other:
    "bg-orange-200 text-orange-800 dark:bg-[rgba(251,146,60,.18)] dark:text-[#fdba74]",
  folder:
    "bg-violet-200 text-violet-800 dark:bg-[rgba(167,139,250,.18)] dark:text-[#c4b5fd]",
};

export default function SymbolButton({ symbol, onClick }: SymbolButtonProps) {
  const type = symbol.type ?? "other";
  const tile = TILE[type] ?? TILE.other;
  const badge = LETTER_BADGE[type] ?? LETTER_BADGE.other;

  return (
    <motion.button
      onClick={onClick}
      className={`
        relative flex flex-col items-center justify-center p-2.5 rounded-xl
        border-2 transition-all duration-200 min-h-[70px] shadow-sm
        hover:shadow-md overflow-hidden
        ${tile.base}
      `}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.94 }}
    >
      {/* Top-edge shimmer stripe — depth cue */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

      {symbol.imageUrl ? (
        <img
          src={symbol.imageUrl}
          alt={symbol.label}
          className="w-9 h-9 object-contain mb-1 shrink-0 relative z-10"
        />
      ) : (
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center mb-1 text-base font-bold shrink-0 relative z-10 ${badge}`}
        >
          {symbol.label.charAt(0).toUpperCase()}
        </div>
      )}

      <span className="text-xs font-semibold text-foreground text-center leading-tight line-clamp-2 w-full break-words relative z-10">
        {symbol.label}
      </span>
    </motion.button>
  );
}
